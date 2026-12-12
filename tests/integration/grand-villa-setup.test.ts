import { execFileSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/** The hotel's REAL first set-up (migrations + seed on an empty database) — what the client gets on day one. */
const base = new URL(process.env.DATABASE_URL!);
const NAME = "grand_villa_setup_test";
const url = Object.assign(new URL(base), { pathname: `/${NAME}` }).toString();
let db: PrismaClient, admin: PrismaClient;

beforeAll(async () => {
  if (!["localhost", "127.0.0.1"].includes(base.hostname)) throw new Error("This test only runs on a local database.");
  admin = new PrismaClient({ adapter: new PrismaPg({ connectionString: base.toString() }) });
  await admin.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${NAME}"`);
  await admin.$executeRawUnsafe(`CREATE DATABASE "${NAME}"`);
  const env = { ...process.env, DATABASE_URL: url, DIRECT_URL: "" };
  execFileSync("npx", ["prisma", "migrate", "deploy"], { env, stdio: "pipe" });
  // Twice: seeding again must never duplicate a room or a QR.
  for (let i = 0; i < 2; i++) execFileSync("npx", ["tsx", "prisma/seed.ts"], { env, stdio: "pipe" });
  db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}, 120_000);
afterAll(async () => { await db?.$disconnect(); await admin.$executeRawUnsafe(`DROP DATABASE IF EXISTS "${NAME}"`); await admin.$disconnect(); });

describe("The Grand Villa Hotel, first set-up", () => {
  it("has 22 guest rooms: 4 Standard at 60,000 and 18 Premium at 70,000", async () => {
    const types = await db.roomType.findMany({ where: { category: { not: "MEETING_ROOM" } }, include: { rooms: { where: { isActive: true } } }, orderBy: { baseRate: "asc" } });
    expect(types.map((t) => [t.name, t.baseRate, t.rooms.length])).toEqual([["Standard Room", 60_000, 4], ["Premium Room", 70_000, 18]]);
    const numbers = types.flatMap((t) => t.rooms.map((r) => r.number));
    expect(new Set(numbers).size).toBe(22);
  });

  it("gives every room its own QR code", async () => {
    const rooms = await db.room.findMany({ where: { isActive: true, roomType: { category: { not: "MEETING_ROOM" } } }, include: { qrCode: true } });
    const tokens = rooms.map((r) => r.qrCode?.token).filter(Boolean);
    expect(tokens).toHaveLength(22);
    expect(new Set(tokens).size).toBe(22);
  });

  it("starts with no guest, booking, payment, order or automatic discount", async () => {
    const counts = await Promise.all([db.guest.count(), db.reservation.count(), db.payment.count(), db.restaurantOrder.count(), db.invoice.count(), db.promotion.count({ where: { isActive: true } })]);
    expect(counts).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it("has the client's menu and the TZS 3,000 room-service fee", async () => {
    expect((await db.hotelSettings.findFirstOrThrow()).roomServiceFee).toBe(3_000);
    expect(await db.menuItem.count({ where: { isActive: true } })).toBeGreaterThan(150);
  });

  it("carries nothing of any other hotel", async () => {
    const tables = await db.$queryRaw<{ table_name: string }[]>`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`;
    for (const { table_name } of tables) {
      const [{ n }] = await db.$queryRawUnsafe<{ n: number }[]>(`SELECT count(*)::int AS n FROM "${table_name}" x WHERE x::text ILIKE '%vegas%'`);
      expect(n, table_name).toBe(0);
    }
  });
});
