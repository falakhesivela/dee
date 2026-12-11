// Creates the admin's database tables. Run it with `pnpm db:setup`, which reads
// DATABASE_URL from .env.local. To set up the live database, put the live
// DATABASE_URL in .env.local and run it once (see the README).
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  await sql.unsafe(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  console.log("Database tables are ready.");
} finally {
  await sql.end();
}
