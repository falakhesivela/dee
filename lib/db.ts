import "server-only";
import postgres, { type Sql } from "postgres";

// One connection pool per server instance, kept on globalThis so that hot
// reloading in development doesn't open a new pool on every edit.
const store = globalThis as unknown as { adminDb?: Sql };

/** The database, or null when DATABASE_URL isn't set (the site then shows its original content). */
export function getDb(): Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  store.adminDb ??= postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    // Neon's pooled connection string goes through PgBouncer, which doesn't
    // keep prepared statements between queries.
    prepare: false,
  });
  return store.adminDb;
}
