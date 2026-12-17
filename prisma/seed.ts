import { randomBytes } from "node:crypto";
/**
 * Idempotent configuration seed. Loads ONLY reference/configuration data
 * (settings, roles, inventory, lookup lists) and the first owner account.
 * It never creates reservations, revenue, expenses or other business data.
 *
 *   SEED_OWNER_EMAIL / SEED_OWNER_PASSWORD  → first Owner account (required once)
 *   SEED_DEV_STAFF=1                        → also create dev manager/receptionist
 *                                              accounts (never set in production)
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "../src/generated/prisma/client";
import { DEFAULT_ROLES, DEVELOPER_ROLE_CODE, PERMISSIONS } from "../src/lib/permissions";
import { EXPENSE_CATALOG } from "../src/lib/expense-catalog";
import { MENU_CATALOG } from "../src/lib/menu-catalog";
import { MENU_PHOTOS, SUPPLIED_MENU_PHOTOS } from "../src/lib/menu-photos";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const ARGON_OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

// The hotel's 22 guest rooms (client, 2026-12-17): the 4 Standard rooms are the outside block 107–110; the 18 Premium rooms
// are in the main building: ground floor 101–106, 1st floor 201–206, 2nd floor 301–306. Floor 0 is the ground floor.
type SeedRoom = { number: string; floor: number; notes?: string };
const floorRooms = (first: number, floor: number): SeedRoom[] => Array.from({ length: 6 }, (_, i) => ({ number: String(first + i), floor }));
const outsideRooms: SeedRoom[] = ["107", "108", "109", "110"].map((number) => ({ number, floor: 0, notes: "Outside" }));
const ROOM_TYPES = [
  {
    code: "STANDARD", name: "Standard Room", slug: "standard-room", baseRate: 60_000, maxAdults: 2, maxChildren: 0, sortOrder: 1,
    rooms: outsideRooms,
    shortDescription: "Quiet, simple and comfortable — everything you need for a good night in Makumbusho.",
  },
  {
    code: "PREMIUM", name: "Premium Room", slug: "premium-room", baseRate: 70_000, maxAdults: 2, maxChildren: 0, sortOrder: 2,
    rooms: [...floorRooms(101, 0), ...floorRooms(201, 1), ...floorRooms(301, 2)],
    shortDescription: "Our most popular room, with a little more comfort for longer stays.",
  },
];

/** Drawings in the hotel's own style, used until the hotel's photos are uploaded (Staff → Website → Photos). Never passed off as photos. */
const ROOM_TYPE_IMAGES: Record<string, string[]> = {
  STANDARD: ["amber-bed", "amber-window", "amber-desk", "shower"].map((n) => `/images/hotel/${n}.webp`),
  PREMIUM: ["blue-bed", "blue-pillows", "blue-desk", "bathroom"].map((n) => `/images/hotel/${n}.webp`),
};

/** The list to tick from in Staff → Rooms → Types. Nothing is ticked for a room type until the hotel confirms it. */
const AMENITIES = [
  { code: "WIFI", name: "Free Wi-Fi", icon: "Wifi" },
  { code: "BREAKFAST", name: "Free breakfast", icon: "Coffee" },
  { code: "AC", name: "Air conditioning", icon: "AirVent" },
  { code: "BATHROOM", name: "Private bathroom", icon: "ShowerHead" },
  { code: "TV", name: "Flat-screen TV", icon: "Tv" },
  { code: "DESK", name: "Work desk", icon: "Laptop" },
  { code: "TEA_COFFEE", name: "Tea & coffee maker", icon: "CupSoda" },
];

const BOOKING_SOURCES = [
  ["WEBSITE", "Website", true], ["HOTEL_QR", "Hotel QR", true], ["BOOKING_COM", "Booking.com", false], ["EXPEDIA", "Expedia", false],
  ["INSTAGRAM", "Instagram", false], ["PHONE", "Phone", false], ["WALK_IN", "Walk-in", true],
  ["CORPORATE", "Corporate", false], ["DIRECT", "Direct", false], ["WHATSAPP", "WhatsApp", false], ["OTHER", "Other", false],
] as const;

const PAYMENT_METHODS = [
  ["CASH", "Cash"], ["BANK", "Bank transfer"], ["MOBILE_MONEY", "Mobile money"], ["CARD", "Card"], ["OTHER", "Other"],
] as const;

/**
 * Where money is kept. The hotel takes cash, its two Lipa numbers and nTZS (client, 2026-12-17, from the Lipa stands at
 * reception). It has no bank account or card machine for guests yet, so those two are kept but do not take payments;
 * the administrator switches them on in Staff → Finance → Accounts when the hotel has them.
 */
const MONEY_ACCOUNTS: { code: string; name: string; kind: "CASH" | "BANK" | "MOBILE_MONEY" | "CARD" | "PETTY_CASH" | "OTHER"; number?: string; holder?: string; payments?: boolean; expenses?: boolean }[] = [
  { code: "CASH_DRAWER", name: "Cash", kind: "CASH" },
  { code: "MOBILE_MONEY", name: "Lipa Tigo Pesa", kind: "MOBILE_MONEY", number: "16725745", holder: "GRAND VILLA MAKUMBUSHO" },
  { code: "LIPA_MPESA", name: "Lipa M-Pesa", kind: "MOBILE_MONEY", number: "54938000", holder: "GRAND VILLA HOTEL MAKUMBUSHO" },
  { code: "BANK", name: "Bank account", kind: "BANK", payments: false },
  { code: "CARD", name: "Card terminal", kind: "CARD", payments: false, expenses: false },
  { code: "PETTY_CASH", name: "Petty cash", kind: "PETTY_CASH", payments: false },
  { code: "OTHER", name: "Other", kind: "OTHER" },
];
const METHOD_ACCOUNT: Record<string, string> = { CASH: "CASH_DRAWER", BANK: "BANK", MOBILE_MONEY: "MOBILE_MONEY", CARD: "CARD", OTHER: "OTHER" };


const REVENUE_CATEGORIES = [
  ["RESTAURANT", "Restaurant", "RESTAURANT"], ["BAR", "Bar", "BAR"],
  ["LAUNDRY", "Laundry", "OTHER"], ["AIRPORT_SHUTTLE", "Airport shuttle", "OTHER"], ["OTHER", "Other", "OTHER"],
  ["ROOM_SERVICE", "Room service fee", "ROOM_SERVICE"],
] as const;


async function main() {
  await db.hotelSettings.upsert({ where: { id: 1 }, update: {}, create: {
    id: 1, spinEnabled: true, receptionHours: null,
    // Reception's two lines (client, 2026-12-17): both take WhatsApp; the first is shown for calls, the second for WhatsApp.
    // The manager's line (0677808005) is for staff only and is not put on the website.
    phone: "+255 677 808 002", whatsapp: "+255 656 167 740",
    email: "info@thegrandvillahotels.co.tz",
  } });

  const known = new Set((await db.permission.findMany({ select: { code: true } })).map((p) => p.code));
  const newPermissionCodes = new Set(Object.keys(PERMISSIONS).filter((c) => !known.has(c)));
  for (const [permCode, description] of Object.entries(PERMISSIONS)) {
    await db.permission.upsert({ where: { code: permCode }, update: { description }, create: { code: permCode, description } });
  }
  const perms = await db.permission.findMany();
  const permId = new Map(perms.map((p) => [p.code, p.id]));

  for (const [roleCode, def] of Object.entries(DEFAULT_ROLES)) {
    const role = await db.role.upsert({
      where: { code: roleCode },
      update: {},
      create: { code: roleCode, name: def.name, description: def.description, isSystem: true },
    });
    // Grant defaults to a new role; for existing roles only add permissions that did not exist
    // before this seed run (new features), so admin removals survive re-seeding.
    const existing = await db.rolePermission.count({ where: { roleId: role.id } });
    if (existing > 0 && roleCode !== "OWNER") {
      const fresh = def.permissions.filter((p) => newPermissionCodes.has(p));
      if (fresh.length) await db.rolePermission.createMany({ data: fresh.map((p) => ({ roleId: role.id, permissionId: permId.get(p)! })), skipDuplicates: true });
    }
    if (existing === 0 || roleCode === "OWNER" || roleCode === "ADMIN") {
      await db.rolePermission.createMany({
        data: def.permissions.map((p) => ({ roleId: role.id, permissionId: permId.get(p)! })),
        skipDuplicates: true,
      });
    }
    // The Developer role is exactly its allow-list (DEVELOPER_ALLOWED + the developer-only right): whatever else it holds — a hand
    // edit in the database, an older and wider list (it once held "users.manage") — is taken away here. It never holds a right that writes or decides about money, or that manages accounts.
    if (roleCode === DEVELOPER_ROLE_CODE) {
      const allowed = def.permissions.map((p) => permId.get(p)!);
      await db.rolePermission.deleteMany({ where: { roleId: role.id, permissionId: { notIn: allowed } } });
      await db.rolePermission.createMany({ data: allowed.map((permissionId) => ({ roleId: role.id, permissionId })), skipDuplicates: true });
    }
  }

  for (const [i, a] of AMENITIES.entries()) {
    await db.amenity.upsert({ where: { code: a.code }, update: {}, create: { ...a, sortOrder: i } });
  }

  for (const t of ROOM_TYPES) {
    const { rooms, ...data } = t;
    const type = await db.roomType.upsert({
      where: { code: t.code },
      update: {},
      create: { ...data, images: ROOM_TYPE_IMAGES[t.code] ?? [] },
    });
    if (Array.isArray(type.images) && type.images.length === 0 && ROOM_TYPE_IMAGES[t.code]) {
      await db.roomType.update({ where: { id: type.id }, data: { images: ROOM_TYPE_IMAGES[t.code] } });
    }
    for (const r of rooms) {
      await db.room.upsert({
        where: { number: r.number },
        update: {},
        create: { number: r.number, floor: r.floor, notes: r.notes ?? null, roomTypeId: type.id },
      });
    }
  }
  // The meeting room is booked through the same reservations as the rooms. It is loaded switched off: its price and size are not
  // known yet, and a room without a price must never be bookable. Staff → Rooms → Types: set the price, then switch it on.
  const meetingType = await db.roomType.upsert({
    where: { code: "MEETING_ROOM" }, update: {},
    create: {
      code: "MEETING_ROOM", name: "Meeting Room", slug: "meeting-room", category: "MEETING_ROOM", baseRate: 0, maxAdults: 10, maxChildren: 0, sortOrder: 6, isActive: false, isPublic: false,
      shortDescription: "A private room for meetings, workshops and interviews — booked by the hour block.",
    },
  });
  await db.room.upsert({ where: { number: "Meeting" }, update: {}, create: { number: "Meeting", roomTypeId: meetingType.id, isActive: false } });

  for (const [i, [c, name, isSystem]] of BOOKING_SOURCES.entries()) {
    await db.bookingSource.upsert({ where: { code: c }, update: {}, create: { code: c, name, isSystem, sortOrder: i } });
  }
  // Money accounts, and which payment method pays into which account.
  for (const [i, a] of MONEY_ACCOUNTS.entries()) {
    await db.moneyAccount.upsert({
      where: { code: a.code }, update: {},
      create: { code: a.code, name: a.name, kind: a.kind, accountNumber: a.number ?? null, holderName: a.holder ?? null, acceptsPayments: a.payments ?? true, acceptsExpenses: a.expenses ?? true, sortOrder: i + 1 },
    });
  }
  const accountId = new Map((await db.moneyAccount.findMany({ select: { id: true, code: true } })).map((a) => [a.code, a.id]));
  for (const [i, [c, name]] of PAYMENT_METHODS.entries()) {
    const acct = accountId.get(METHOD_ACCOUNT[c]) ?? null;
    const m = await db.paymentMethod.upsert({ where: { code: c }, update: {}, create: { code: c, name, sortOrder: i, accountId: acct, isActive: c !== "BANK" && c !== "CARD" } });
    if (!m.accountId && acct) await db.paymentMethod.update({ where: { id: m.id }, data: { accountId: acct } });
  }
  // The restaurant's 3 tables (client, 2026-12-17), each with its own QR code. Only when there are none yet: tables added,
  // renamed or switched off later in Staff → Restaurant → Tables are never touched.
  if ((await db.restaurantLocation.count({ where: { kind: "TABLE" } })) === 0) {
    for (const n of [1, 2, 3]) {
      await db.restaurantLocation.create({ data: { kind: "TABLE", area: "INSIDE", number: n, name: `Table ${n} — Inside`, qrToken: randomBytes(12).toString("hex"), sortOrder: 1 + n } });
    }
  }
  // Restaurant & bar menu (create only — prices and items are edited in the app afterwards).
  for (const [i, c] of MENU_CATALOG.entries()) {
    await db.menuCategory.upsert({ where: { slug: c.slug }, update: {}, create: { id: c.id, name: c.name, slug: c.slug, type: c.type, revenueKind: c.revenueKind, isActive: c.isActive ?? true, description: c.description, sortOrder: i + 1 } });
    for (const [j, it] of c.items.entries()) {
      await db.menuItem.upsert({ where: { id: it.id }, update: {}, create: { id: it.id, categoryId: c.id, name: it.name, description: it.description, price: it.price, type: c.type, subcategory: it.subcategory, sortOrder: j + 1 } });
    }
  }
  // Expense groups and types (the hotel's own list + common hotel costs). Never overwrites edits made in the app.
  for (const [i, g] of EXPENSE_CATALOG.entries()) {
    const cat = await db.expenseCategory.upsert({ where: { code: g.code }, update: {}, create: { id: `expcat_${g.code.toLowerCase()}`, code: g.code, name: g.name, icon: g.icon, sortOrder: i } });
    for (const [j, it] of g.items.entries()) {
      await db.expenseItem.upsert({
        where: { id: `exi_${it.key}` }, update: {},
        create: { id: `exi_${it.key}`, categoryId: cat.id, name: it.name, frequency: it.frequency, defaultPayee: it.payee ?? null, sortOrder: j },
      });
    }
  }
  for (const [i, [c, name, kind]] of REVENUE_CATEGORIES.entries()) {
    await db.revenueCategory.upsert({ where: { code: c }, update: {}, create: { code: c, name, kind, sortOrder: i } });
  }

  await seedServices();
  await seedTransport();
  await seedMedia();
  await seedMenuPhotos();
  await seedUsers();

  // One permanent QR code per guest room, from the first day (the same kind of code Staff → Rooms → Room QR codes makes).
  for (const r of await db.room.findMany({ where: { qrCode: null, roomType: { category: "GUEST_ROOM" } }, select: { id: true } })) {
    await db.roomQrCode.create({ data: { roomId: r.id, token: randomBytes(9).toString("base64url") } });
  }

  const roomCount = await db.room.count({ where: { isActive: true, roomType: { category: "GUEST_ROOM" } } });
  console.log(`Seed complete: ${roomCount} guest rooms configured.`);
}

// On = said by the hotel (its brief and its printed menu). The rest are loaded switched off — the website only promises what the
// hotel has confirmed. Switch them on in Staff → Website → Services.
const SERVICES: [code: string, name: string, category: "DINING" | "CONVENIENCE" | "TRANSPORT" | "BUSINESS", icon: string, description: string, chargeable: boolean, on: boolean][] = [
  ["RESTAURANT", "Restaurant", "DINING", "UtensilsCrossed", "Swahili, Indian and international dishes, from breakfast to dinner.", false, true],
  ["BAR", "Bar", "DINING", "Wine", "Unwind with a drink at the hotel bar.", false, true],
  ["ROOM_SERVICE", "Room service", "DINING", "ConciergeBell", "Meals and drinks delivered to your room.", false, true],
  ["HOUSEKEEPING", "Housekeeping", "CONVENIENCE", "BrushCleaning", "Scan the card in your room to ask for cleaning or fresh towels.", false, true],
  ["WIFI", "Free Wi-Fi", "CONVENIENCE", "Wifi", "Complimentary Wi-Fi for guests.", false, false],
  ["BREAKFAST", "Breakfast included", "DINING", "Coffee", "Breakfast is included with every room booking.", false, true], // confirmed by the client, 2026-12-17
  ["RECEPTION_24H", "24-hour reception", "CONVENIENCE", "Clock", "Our front desk is open around the clock.", false, false],
  ["PARKING", "Free on-site parking", "CONVENIENCE", "CircleParking", "Parking for guests at no charge.", false, true], // confirmed by the client, 2026-12-17
  ["AIRPORT_TRANSFER", "Airport transfer", "TRANSPORT", "Plane", "Pickup and drop-off at Julius Nyerere International Airport.", true, false],
  ["HOTEL_TRANSPORT", "Hotel transport", "TRANSPORT", "Car", "Transfers around Dar es Salaam with our drivers, on request.", true, false],
  ["MEETING_ROOM", "Meeting room", "BUSINESS", "Presentation", "A private meeting room for workshops, board meetings and small conferences.", true, false], // this hotel has no meeting room (client, 2026-12-17)
];

async function seedServices() {
  for (const [i, [code, name, category, icon, description, chargeable, on]] of SERVICES.entries()) {
    await db.hotelService.upsert({
      where: { code },
      update: {},
      create: { code, name, category, icon, description, isActive: on, isChargeable: chargeable, priceNote: chargeable ? "on request" : null, sortOrder: i },
    });
  }
}

/** Trips the hotel can sell — loaded switched off, because the hotel has not given its prices. Staff → Transport: set the price, then switch it on. */
async function seedTransport() {
  const trips = [
    { id: "trsvc_airport_pickup", code: "AIRPORT_PICKUP", name: "Airport pickup", description: "From the airport to The Grand Villa Hotel — our driver meets you at arrivals.", type: "AIRPORT_PICKUP" },
    { id: "trsvc_airport_dropoff", code: "AIRPORT_DROPOFF", name: "Airport drop-off", description: "From the hotel to the airport, on time for your flight.", type: "AIRPORT_DROPOFF" },
    { id: "trsvc_meeting", code: "MEETING", name: "Meeting / business trip", description: "From the hotel to your meeting in the city.", type: "HOTEL_TRANSFER" },
    { id: "trsvc_custom", code: "CUSTOM", name: "Custom trip", description: "Anywhere you need to go — tell us where and when. The final price is agreed with you.", type: "GUEST_TRANSPORT" },
  ] as const;
  for (const [i, x] of trips.entries()) await db.transportService.upsert({ where: { code: x.code }, update: {}, create: { ...x, price: 0, isActive: false, isPublic: false, sortOrder: (i + 1) * 10 } });
}

/**
 * Menu photos (illustrative stock, credited): register each in the media library and give it to
 * its menu item — only where the item has no photo yet, so photos uploaded in the app are kept.
 */
async function seedMenuPhotos() {
  // The hotel's own product photos first — they win over a free stand-in photo.
  for (const [itemId, p] of Object.entries(SUPPLIED_MENU_PHOTOS)) {
    const item = await db.menuItem.findUnique({ where: { id: itemId }, include: { category: true } });
    if (!item) continue;
    const media = await db.mediaAsset.upsert({
      where: { id: p.mediaId }, update: {},
      create: { id: p.mediaId, url: p.file, title: item.name.replace(/\s+\d+\s*ML$/i, ""), altText: p.alt, category: item.category.revenueKind === "BAR" ? "BAR" : "RESTAURANT", isIllustrative: false, creditText: "Product photo · supplied by the hotel", width: 1200, height: 900 },
    });
    if (!item.imageId) await db.menuItem.update({ where: { id: item.id }, data: { imageId: media.id } });
  }
  for (const [itemId, p] of Object.entries(MENU_PHOTOS)) {
    const item = await db.menuItem.findUnique({ where: { id: itemId }, include: { category: true } });
    if (!item) continue;
    const media = (await db.mediaAsset.findFirst({ where: { url: p.file } })) ?? await db.mediaAsset.create({
      data: {
        id: `media_${itemId}`, url: p.file, title: item.name, altText: p.alt, category: item.category.revenueKind === "BAR" ? "BAR" : "RESTAURANT",
        isIllustrative: true, creditText: `Photo: ${p.creator} · ${p.license}`, description: p.sourcePage, width: 1200, height: 900,
      },
    });
    if (!item.imageId) await db.menuItem.update({ where: { id: item.id }, data: { imageId: media.id } });
  }
}

/** The hotel's drawings, in the media library as illustrations (idempotent by url) — replaced by uploading the hotel's photos. */
async function seedMedia() {
  const { GALLERY } = await import("../src/components/public/content");
  const typeId = new Map((await db.roomType.findMany()).map((x) => [x.code, x.id]));
  const owner = new Map(Object.entries(ROOM_TYPE_IMAGES).flatMap(([code, urls]) => urls.map((u) => [u, typeId.get(code) ?? null] as const)));
  const category = { exterior: "EXTERIOR", rooms: "ROOMS", bath: "BATHROOMS", lobby: "RECEPTION", amenity: "FACILITIES" } as const;
  for (const [i, g] of GALLERY.entries()) {
    if (await db.mediaAsset.findFirst({ where: { url: g.src } })) continue;
    await db.mediaAsset.create({
      data: { url: g.src, title: g.alt, altText: g.alt, category: category[g.category as keyof typeof category] ?? "FACILITIES", isIllustrative: false, sortOrder: i, width: g.width, height: g.height, roomTypeId: owner.get(g.src) ?? null, isFeatured: i === 0 },
    });
  }
}

/** Dev waiters — only with SEED_DEV_STAFF=1, never in production. */
const DEV_WAITERS = ["Juma", "Baraka", "Zawadi", "Hamisi", "Upendo"];

async function upsertUser(email: string, fullName: string, roleCode: string, password: string, mustChange: boolean) {
  const role = await db.role.findUniqueOrThrow({ where: { code: roleCode } });
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return;
  await db.user.create({
    data: {
      email: email.toLowerCase(),
      fullName,
      roleId: role.id,
      passwordHash: await hash(password, ARGON_OPTS),
      mustChangePassword: mustChange,
    },
  });
  console.log(`Created ${roleCode} account: ${email}`);
}

async function seedUsers() {
  const ownerEmail = process.env.SEED_OWNER_EMAIL;
  const ownerPassword = process.env.SEED_OWNER_PASSWORD;
  if (ownerEmail && ownerPassword) {
    await upsertUser(ownerEmail, process.env.SEED_OWNER_NAME ?? "Hotel Owner", "OWNER", ownerPassword, true);
  } else if ((await db.user.count()) === 0) {
    console.warn("No users exist. Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD, and re-run the seed.");
  }

  if (process.env.SEED_DEV_STAFF === "1") {
    if (process.env.NODE_ENV === "production") throw new Error("SEED_DEV_STAFF is not allowed in production");
    await upsertUser("admin@grandvilla.test", "Dev Admin", "ADMIN", "Admin12345", false);
    await upsertUser("manager@grandvilla.test", "Dev Manager", "MANAGER", "Manager12345", false);
    for (const name of ["Asha", "Neema", "Rehema"]) {
      await upsertUser(`${name.toLowerCase()}@grandvilla.test`, `${name} (dev)`, "RECEPTIONIST", "Reception12345", false);
    }
    // To try the ordering system: the kitchen screen, and restaurant & bar staff (orders and the till).
    await upsertUser("chef@grandvilla.test", "Chef (dev)", "KITCHEN", "Kitchen12345", false);
    await upsertUser("waiter@grandvilla.test", "Waiter (dev)", "RESTAURANT", "Waiter12345", false);
    // The main Restaurant Counter (the one shared account): records the restaurant's payments — online ones automatically.
    await upsertUser("counter@grandvilla.test", "Restaurant Counter (dev)", "RESTAURANT_SCREEN", "Counter12345", false);
    // A team of waiters for the main Restaurant Counter (picked from the list there).
    for (const name of DEV_WAITERS) await upsertUser(`${name.toLowerCase()}@grandvilla.test`, `${name} (dev)`, "RESTAURANT", "Waiter12345", false);
    // Waiter numbers (WTR-001…), the same way the app gives them.
    await db.$executeRawUnsafe(`
      WITH waiter AS (
        SELECT u."id", ROW_NUMBER() OVER (ORDER BY u."createdAt", u."id") AS rn FROM "users" u
         WHERE u."staffCode" IS NULL
           AND EXISTS (SELECT 1 FROM "role_permissions" rp JOIN "permissions" p ON p."id" = rp."permissionId" WHERE rp."roleId" = u."roleId" AND p."code" = 'restaurant.shift')
           AND NOT EXISTS (SELECT 1 FROM "role_permissions" rp JOIN "permissions" p ON p."id" = rp."permissionId" WHERE rp."roleId" = u."roleId" AND p."code" IN ('restaurant.device', 'dashboard.manager', 'dashboard.owner', 'dashboard.admin'))
      ), base AS (SELECT COALESCE(MAX(CAST(SUBSTRING("staffCode" FROM 5) AS INTEGER)), 0) AS m FROM "users" WHERE "staffCode" ~ '^WTR-[0-9]+$')
      UPDATE "users" u SET "staffCode" = 'WTR-' || LPAD((base.m + waiter.rn)::text, 3, '0') FROM waiter, base WHERE u."id" = waiter."id"`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
