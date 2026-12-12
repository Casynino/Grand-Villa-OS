import { execFileSync, execSync } from "node:child_process";
import path from "node:path";

/**
 * Apply migrations to the dedicated test database, then load the practice hotel (fixture.sql: invented rooms, menu, accounts
 * and staff) fresh for the run. The fixture is for tests only — the real hotel's starting data is prisma/seed.ts, which
 * grand-villa-setup.test.ts checks in a database of its own.
 */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgresql://nino@localhost:5432/grand_villa_test";
  if (!new URL(url).pathname.includes("test")) throw new Error("Refusing to reset a non-test database");
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(new URL(url).hostname)) throw new Error("Tests only run against a database on this computer");
  // DIRECT_URL is blanked on purpose: prisma.config.ts prefers it, and a .env that carries one must never make a test run migrate or reset another database.
  const env = { ...process.env, DATABASE_URL: url, DIRECT_URL: "" };
  execSync("npx prisma migrate deploy", { env, stdio: "pipe" });
  const wipe = `DO $$ DECLARE t text; BEGIN
    SELECT string_agg(format('%I.%I', schemaname, tablename), ', ') INTO t FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations';
    EXECUTE 'TRUNCATE ' || t || ' CASCADE'; END $$;`;
  execFileSync("psql", [url, "-q", "-v", "ON_ERROR_STOP=1", "-c", wipe, "-f", path.resolve(import.meta.dirname, "fixture.sql")], { stdio: "pipe" });
}
