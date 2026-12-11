import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "./db";

// Sign-in for the website admin. There are no passwords: the owner types their
// email address, and if it's listed in ADMIN_EMAILS they're emailed a link
// that signs them in. Tokens and session ids are random, and the database only
// keeps a hash of each, so a leaked database can't be used to sign in.

export const SESSION_COOKIE = "admin_session";
const SESSION_DAYS = 30;
const LINK_MINUTES = 20;
const LINKS_PER_HOUR = 5;

/** The addresses allowed to sign in, from the comma-separated ADMIN_EMAILS variable. */
export function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string) {
  return adminEmails().includes(email.trim().toLowerCase());
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");

/**
 * The signed-in admin, or null. Checked against the database on every request,
 * so signing out, or removing an address from ADMIN_EMAILS, takes effect at once.
 */
export const getAdmin = cache(async (): Promise<{ email: string } | null> => {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  const db = getDb();
  if (!id || !db) return null;
  const [row] = await db<{ email: string }[]>`
    select email from sessions where id_hash = ${sha256(id)} and expires_at > now()
  `;
  return row && isAdminEmail(row.email) ? { email: row.email } : null;
});

/** For admin pages: sends anyone who isn't signed in to the sign-in page. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/**
 * Makes the token for a sign-in link. Returns null when this address has asked
 * for too many links in the last hour, so the form can't be used to flood the
 * owner's inbox.
 */
export async function createLoginToken(email: string): Promise<string | null> {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not set.");
  await db`delete from login_tokens where created_at < now() - interval '1 day'`;
  const [{ recent }] = await db<{ recent: number }[]>`
    select count(*)::int as recent from login_tokens
    where email = ${email} and created_at > now() - interval '1 hour'
  `;
  if (recent >= LINKS_PER_HOUR) return null;
  const token = newToken();
  await db`
    insert into login_tokens (token_hash, email, expires_at)
    values (${sha256(token)}, ${email}, ${new Date(Date.now() + LINK_MINUTES * 60_000)})
  `;
  return token;
}

export const loginLinkMinutes = LINK_MINUTES;

/** Uses up a sign-in link. Returns the address it was sent to, or null if it's unknown, used or expired. */
export async function redeemLoginToken(token: string): Promise<string | null> {
  const db = getDb();
  if (!db || !token) return null;
  const [row] = await db<{ email: string }[]>`
    delete from login_tokens where token_hash = ${sha256(token)} and expires_at > now() returning email
  `;
  return row && isAdminEmail(row.email) ? row.email : null;
}

/** Signs this browser in. Only for Server Actions, which can set cookies. */
export async function startSession(email: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not set.");
  const id = newToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60_000);
  await db`delete from sessions where expires_at < now()`;
  await db`insert into sessions (id_hash, email, expires_at) values (${sha256(id)}, ${email}, ${expires})`;
  (await cookies()).set(SESSION_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    // Only sent to the admin pages, never with visits to the public site.
    path: "/admin",
    expires,
  });
}

/** Signs this browser out. Only for Server Actions. */
export async function endSession() {
  const store = await cookies();
  const id = store.get(SESSION_COOKIE)?.value;
  const db = getDb();
  if (id && db) await db`delete from sessions where id_hash = ${sha256(id)}`;
  // Same path as when it was set, or the browser keeps it.
  store.set(SESSION_COOKIE, "", { path: "/admin", maxAge: 0 });
}
