import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { buildContent, readSections, type SiteContent } from "./build";
import type { SectionKey, Sections } from "./sections";

export type { SiteContent } from "./build";

/** Saving in the admin clears everything cached under this tag. */
export const CONTENT_TAG = "content";

async function loadSaved(): Promise<Partial<Record<SectionKey, unknown>>> {
  const db = getDb();
  if (!db) return {};
  try {
    const rows = await db<{ section: SectionKey; data: unknown }[]>`select section, data from content`;
    return Object.fromEntries(rows.map((r) => [r.section, r.data]));
  } catch (error) {
    // 42P01: the table doesn't exist yet, because `pnpm db:setup` hasn't been
    // run. Nothing has been saved, so the original content is right.
    if ((error as { code?: string }).code === "42P01") {
      console.warn("The content table doesn't exist yet. Run `pnpm db:setup`.");
      return {};
    }
    throw error;
  }
}

/**
 * The website's content, for the public pages. It's cached and built into the
 * static pages, so the database is only read again after the owner saves a
 * change (or once a month). If the database can't be reached, this throws
 * rather than falling back to the original content, so an outage can't
 * quietly put the old wording back on the site.
 */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  if (!process.env.DATABASE_URL) {
    console.warn("DATABASE_URL is not set, so the site shows its original content.");
  }
  return buildContent(await loadSaved());
}

/** One section as it is now, uncached, for the admin editor. */
export async function readSection<K extends SectionKey>(key: K): Promise<Sections[K]> {
  const db = getDb();
  if (!db) return readSections({})[key];
  const [row] = await db<{ data: unknown }[]>`select data from content where section = ${key}`;
  return readSections({ [key]: row?.data })[key];
}

export async function writeSection<K extends SectionKey>(key: K, data: Sections[K], email: string) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not set.");
  await db`
    insert into content (section, data, updated_by)
    values (${key}, ${db.json(data as Parameters<typeof db.json>[0])}, ${email})
    on conflict (section) do update
      set data = excluded.data, updated_at = now(), updated_by = excluded.updated_by
  `;
}

/** When each section was last saved, for the admin dashboard. */
export async function lastSaved(): Promise<Partial<Record<SectionKey, { at: Date; by: string }>>> {
  const db = getDb();
  if (!db) return {};
  const rows = await db<{ section: SectionKey; updated_at: Date; updated_by: string }[]>`
    select section, updated_at, updated_by from content
  `;
  return Object.fromEntries(rows.map((r) => [r.section, { at: r.updated_at, by: r.updated_by }]));
}
