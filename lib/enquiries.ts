import "server-only";
import { getDb } from "./db";

// Enquiries sent through the contact form, kept so the owner can see them all
// in the admin area and keep track of which have been dealt with.

export type EnquiryStatus = "new" | "handled";
export type EnquiryFilter = EnquiryStatus | "all";

export type Enquiry = {
  id: number;
  createdAt: Date;
  name: string;
  phone: string;
  email: string;
  area: string;
  message: string;
  status: EnquiryStatus;
  note: string;
  handledAt: Date | null;
};

export const ENQUIRIES_PER_PAGE = 25;

/** Saves an enquiry. Returns false (and logs why) if it couldn't be saved, so the email can still go out. */
export async function saveEnquiry(e: { name: string; phone: string; email: string; area: string; message: string }) {
  const db = getDb();
  if (!db) return false;
  try {
    await db`
      insert into enquiries (name, phone, email, area, message)
      values (${e.name}, ${e.phone}, ${e.email}, ${e.area}, ${e.message})
    `;
    return true;
  } catch (error) {
    console.error("Contact form: the enquiry could not be saved to the database.", error);
    return false;
  }
}

export async function listEnquiries(filter: EnquiryFilter, page: number) {
  const db = getDb();
  if (!db) return { items: [] as Enquiry[], hasMore: false };
  const offset = (page - 1) * ENQUIRIES_PER_PAGE;
  // One extra row tells us whether there's another page.
  const rows = await db<Enquiry[]>`
    select id, created_at as "createdAt", name, phone, email, area, message, status, note, handled_at as "handledAt"
    from enquiries
    ${filter === "all" ? db`` : db`where status = ${filter}`}
    order by created_at desc, id desc
    limit ${ENQUIRIES_PER_PAGE + 1} offset ${offset}
  `;
  return { items: rows.slice(0, ENQUIRIES_PER_PAGE), hasMore: rows.length > ENQUIRIES_PER_PAGE };
}

export async function countEnquiries(): Promise<Record<EnquiryStatus, number>> {
  const db = getDb();
  if (!db) return { new: 0, handled: 0 };
  const rows = await db<{ status: EnquiryStatus; count: number }[]>`
    select status, count(*)::int as count from enquiries group by status
  `;
  const counts = { new: 0, handled: 0 };
  for (const r of rows) counts[r.status] = r.count;
  return counts;
}

export async function setEnquiryStatus(id: number, status: EnquiryStatus) {
  const db = getDb();
  const handledAt = status === "handled" ? new Date() : null;
  if (db) await db`update enquiries set status = ${status}, handled_at = ${handledAt} where id = ${id}`;
}

export async function setEnquiryNote(id: number, note: string) {
  const db = getDb();
  if (db) await db`update enquiries set note = ${note} where id = ${id}`;
}

export async function deleteEnquiry(id: number) {
  const db = getDb();
  if (db) await db`delete from enquiries where id = ${id}`;
}
