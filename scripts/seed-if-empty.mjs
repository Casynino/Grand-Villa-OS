// Runs in the build, after `prisma migrate deploy`. A fresh database gets the hotel's starting data (settings, roles, rooms, menu) and the
// first Owner account (SEED_OWNER_EMAIL / SEED_OWNER_PASSWORD / SEED_OWNER_NAME, set in Vercel). Once anyone can sign in it does nothing.
import { execSync } from "node:child_process";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) process.exit(0);
const client = new pg.Client({ connectionString: url });
let users = 1;
try {
  await client.connect();
  const { rows } = await client.query(`SELECT count(*)::int AS n FROM "users" WHERE "isActive"`);
  users = rows[0]?.n ?? 1;
} catch (e) {
  console.warn("seed-if-empty: skipped —", e instanceof Error ? e.message : e);
} finally {
  await client.end().catch(() => {});
}
if (users > 0) process.exit(0);
console.log("Fresh database: adding the hotel's starting data…");
if (!(process.env.SEED_OWNER_EMAIL && process.env.SEED_OWNER_PASSWORD)) console.warn("No SEED_OWNER_EMAIL / SEED_OWNER_PASSWORD set yet — nobody will be able to sign in until the Owner account is created.");
execSync("npx prisma db seed", { stdio: "inherit" });
