"use server";

import { randomBytes } from "node:crypto";
import { del, put } from "@vercel/blob";
import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { Resend } from "resend";
import {
  adminEmails,
  createLoginToken,
  endSession,
  getAdmin,
  isAdminEmail,
  loginLinkMinutes,
  redeemLoginToken,
  startSession,
} from "@/lib/auth";
import { CONTENT_TAG, readSection, writeSection } from "@/lib/content";
import { isBlobPhoto, validateFields, type Field, type FieldErrors } from "@/lib/content/fields";
import { isSectionKey, sections, type SectionKey, type Sections } from "@/lib/content/sections";
import { getDb } from "@/lib/db";
import { deleteEnquiry, setEnquiryNote, setEnquiryStatus } from "@/lib/enquiries";
import { firm, siteUrl } from "@/lib/site";

// Every action checks the session itself: Server Actions can be called
// directly, not only from the admin pages.

const signedOutMessage =
  "Your sign-in has expired. Open the admin in a new tab and sign in again, then come back here and try again.";

/* ---------- Signing in and out ---------- */

export type LoginState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; error: string; email: string };

// Where sign-in links point. In production that's always the live site, so a
// request with a forged Host header can't make the email link somewhere else.
async function adminOrigin() {
  if (process.env.NODE_ENV === "development") {
    const host = (await headers()).get("host");
    if (host) return `http://${host}`;
  }
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return siteUrl;
}

export async function requestLoginLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", error: "Enter your email address.", email };
  }
  if (!getDb() || adminEmails().length === 0) {
    console.error("Admin sign-in: DATABASE_URL or ADMIN_EMAILS is not set.");
    return { status: "error", error: "Sign-in isn't set up yet. Please contact your web developer.", email };
  }

  // The reply is the same whether or not the address may sign in, so the form
  // can't be used to find out who the admins are.
  const sent: LoginState = { status: "sent", email };
  if (!isAdminEmail(email)) return sent;
  const token = await createLoginToken(email);
  if (!token) return sent;

  const link = `${await adminOrigin()}/admin/login/verify?token=${token}`;
  if (process.env.NODE_ENV === "development") console.info(`Admin sign-in link for ${email}: ${link}`);

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "development") return sent;
    console.error("Admin sign-in: RESEND_API_KEY or CONTACT_FROM_EMAIL is not set.");
    return { status: "error", error: "The sign-in email couldn't be sent. Please contact your web developer.", email };
  }
  const fromAddress = from.match(/<([^>]+)>/)?.[1] ?? from;
  const { error } = await new Resend(apiKey).emails
    .send({
      from: `${firm.shortName} website <${fromAddress}>`,
      to: email,
      subject: "Your link to sign in to the website admin",
      text: [
        `Here is your link to sign in to the ${firm.shortName} website admin:`,
        "",
        link,
        "",
        `It works once, within the next ${loginLinkMinutes} minutes.`,
        "",
        "If you didn't ask for it, you can ignore this email. Nobody can sign in without the link.",
      ].join("\n"),
    })
    .catch((error: unknown) => ({ error }));
  if (error) {
    console.error("Admin sign-in: Resend could not send the sign-in email.", error);
    return { status: "error", error: "The sign-in email couldn't be sent. Please try again in a few minutes.", email };
  }
  return sent;
}

// The link in the email opens a page with a "Sign in" button that calls this.
// It doesn't sign in on opening the link, because email security scanners open
// links before people do, and that would use the link up.
export async function signInWithLink(formData: FormData) {
  const email = await redeemLoginToken(String(formData.get("token") ?? ""));
  if (!email) redirect("/admin/login?link=expired");
  await startSession(email);
  redirect("/admin");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- Editing content ---------- */

export type SaveResult<V = unknown> =
  | { ok: true; value: V }
  | { ok: false; error: string; fieldErrors?: FieldErrors };

/** Every photo address in a section, to find the ones a save stopped using. */
function photosIn(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(photosIn);
  if (typeof value !== "object" || value === null) return [];
  const record = value as Record<string, unknown>;
  const own = typeof record.src === "string" ? [record.src] : [];
  return [...own, ...Object.values(record).flatMap(photosIn)];
}

export async function saveSection(key: SectionKey, input: unknown): Promise<SaveResult> {
  const admin = await getAdmin();
  if (!admin) return { ok: false, error: signedOutMessage };
  if (!isSectionKey(key)) return { ok: false, error: "That section doesn't exist." };

  const def = sections[key] as unknown as {
    fields: Field[];
    prepare?: (value: Sections[SectionKey]) => Sections[SectionKey];
    check?: (value: Sections[SectionKey]) => FieldErrors;
  };
  const fieldErrors: FieldErrors = {};
  let value = validateFields(def.fields, input, fieldErrors) as Sections[SectionKey];
  if (Object.keys(fieldErrors).length === 0) {
    if (def.prepare) value = def.prepare(value);
    Object.assign(fieldErrors, def.check?.(value));
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Some fields need changing before you can save. They're marked below.", fieldErrors };
  }

  const before = await readSection(key);
  await writeSection(key, value, admin.email);
  // The public pages are rebuilt with the new content on their next visit.
  updateTag(CONTENT_TAG);

  const kept = new Set(photosIn(value));
  const unused = photosIn(before).filter((src) => isBlobPhoto(src) && !kept.has(src));
  if (unused.length > 0) {
    after(() => del(unused).catch((error: unknown) => console.error("Admin: could not delete old photos.", error)));
  }
  return { ok: true, value };
}

/* ---------- Photos ---------- */

export type UploadResult = { ok: true; src: string } | { ok: false; error: string };

// The editor shrinks photos in the browser first, so they're well under this.
// Keep it below serverActions.bodySizeLimit in next.config.ts.
const MAX_PHOTO_BYTES = 2.5 * 1024 * 1024;

// Checks the file's first bytes, rather than trusting the type the browser reports.
function photoType(bytes: Uint8Array): "jpg" | "png" | "webp" | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  return null;
}

export async function uploadPhoto(formData: FormData): Promise<UploadResult> {
  if (!(await getAdmin())) return { ok: false, error: signedOutMessage };
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("Admin: BLOB_READ_WRITE_TOKEN is not set, so photos can't be uploaded.");
    return { ok: false, error: "Photo uploads aren't set up yet. Please contact your web developer." };
  }
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a photo first." };
  if (file.size > MAX_PHOTO_BYTES) return { ok: false, error: "That photo is too large. Try a smaller one." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = photoType(bytes);
  if (!type) return { ok: false, error: "Choose a JPG, PNG or WebP photo." };

  try {
    const { url } = await put(`photos/${randomBytes(4).toString("hex")}.${type}`, bytes, {
      access: "public",
      addRandomSuffix: true,
      contentType: type === "jpg" ? "image/jpeg" : `image/${type}`,
    });
    return { ok: true, src: url };
  } catch (error) {
    console.error("Admin: the photo could not be uploaded to Vercel Blob.", error);
    return { ok: false, error: "The photo couldn't be uploaded. Please try again." };
  }
}

/* ---------- Enquiries ---------- */

async function requireAdminForAction() {
  if (!(await getAdmin())) redirect("/admin/login");
}

function enquiryId(formData: FormData) {
  const id = Number(formData.get("id"));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function markEnquiry(formData: FormData) {
  await requireAdminForAction();
  const id = enquiryId(formData);
  const status = formData.get("status");
  if (id && (status === "new" || status === "handled")) await setEnquiryStatus(id, status);
  refresh();
}

export async function saveEnquiryNote(formData: FormData) {
  await requireAdminForAction();
  const id = enquiryId(formData);
  const note = String(formData.get("note") ?? "")
    .trim()
    .slice(0, 2000);
  if (id) await setEnquiryNote(id, note);
  refresh();
}

export async function removeEnquiry(formData: FormData) {
  await requireAdminForAction();
  const id = enquiryId(formData);
  if (id) await deleteEnquiry(id);
  refresh();
}
