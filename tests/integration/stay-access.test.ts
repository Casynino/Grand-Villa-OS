import { beforeEach, afterAll, describe, expect, it, vi } from "vitest";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (k: string) => (jar.has(k) ? { name: k, value: jar.get(k)! } : undefined), set: (k: string, v: string) => void jar.set(k, v), delete: (k: string) => void jar.delete(k) }),
  headers: async () => new Headers(),
}));

import { db } from "@/server/db";
import { assertRoomOpen, openStay, roomAccess } from "@/server/stay-access";
import { isStayCode, isStayPass, stayCode, stayPass } from "@/server/stay-code";
import { checkIn, createReservation } from "@/server/services/reservations";
import { roomQrCodes } from "@/server/services/room-qr";
import { openStayAction, placeRoomQrOrderAction, askFromRoomQrAction, payRoomBillOnlineAction } from "@/app/r/[token]/actions";
import { spinAction } from "@/app/spin/[token]/actions";
import { spinQrCodes } from "@/server/services/spin";
import { addDays, businessDateOf, zonedInstant } from "@/lib/time/business-date";
import { managerActor, resetBusinessData, roomType } from "../support/helpers";

const TZ = "Africa/Dar_es_Salaam";
/** A guest checked in to the n-th room, and the token on that room's card. */
async function stayIn(n: number, name: string) {
  const type = await roomType("DOUBLE_DELUXE");
  const room = type.rooms[n];
  await db.room.update({ where: { id: room.id }, data: { status: "READY" } });
  const t = businessDateOf(new Date());
  const r = await createReservation({
    sourceCode: "PHONE", guest: { fullName: name, phone: `071500044${n}` }, stay: { kind: "overnight", arrivalDate: addDays(t, -1), departureDate: addDays(t, 1) },
    rooms: [{ roomTypeId: type.id, roomId: room.id, adults: 1, children: 0, discountPerNight: 0 }],
  }, await managerActor(), zonedInstant(addDays(t, -1), 12 * 60, TZ));
  await checkIn(r.id, await managerActor(), null, zonedInstant(addDays(t, -1), 15 * 60, TZ));
  await roomQrCodes();
  return { id: r.id, token: (await db.roomQrCode.findUniqueOrThrow({ where: { roomId: room.id } })).token };
}
/** The room's Spin to Win card has a code of its own. */
async function spinCard(reservationId: string) {
  await spinQrCodes();
  const { roomId } = await db.reservationRoom.findFirstOrThrow({ where: { reservationId } });
  return (await db.spinQrCode.findUniqueOrThrow({ where: { roomId: roomId! } })).token;
}
const wrong = (id: string) => String((Number(stayCode(id)) + 1) % 10_000).padStart(4, "0");
const key = "a".repeat(32);

/** THE STAY CODE — the card in a room is permanent; only the guest staying there now can order to it or see its bill. */
describe("stay codes", () => {
  beforeEach(async () => { jar.clear(); await resetBusinessData(); await db.rateLimitBucket.deleteMany({ where: { key: { startsWith: "stay-code" } } }); });
  afterAll(() => db.$disconnect());

  it("is 4 digits, the same every time, and its pass cannot be used for another stay", () => {
    expect(stayCode("abc")).toMatch(/^\d{4}$/);
    expect(stayCode("abc")).toBe(stayCode("abc"));
    expect(isStayCode("abc", stayCode("abc"))).toBe(true);
    expect(isStayPass("abc", stayPass("abc"))).toBe(true);
    expect(isStayPass("xyz", stayPass("abc"))).toBe(false);
    expect(isStayPass("xyz", stayPass("abc").replace("abc", "xyz"))).toBe(false);
    expect(isStayPass("abc", null)).toBe(false);
  });

  it("a card without the code opens nothing: no order, no request, no payment, no spin", async () => {
    const a = await stayIn(0, "Asha Juma");
    expect((await roomAccess(a.token)).locked).toBe(true);
    const item = await db.menuItem.findFirstOrThrow({ where: { isActive: true, isAvailable: true } });
    const tries = [
      await placeRoomQrOrderAction({ token: a.token, items: [{ menuItemId: item.id, quantity: 1 }], clientKey: key }),
      await askFromRoomQrAction({ token: a.token, type: "TOWELS", clientKey: key }),
      await payRoomBillOnlineAction(a.token, { phone: "0754111222", clientKey: key }),
      await spinAction({ token: await spinCard(a.id), clientKey: key }),
    ];
    for (const r of tries) expect(r).toMatchObject({ ok: false, error: expect.stringContaining("stay code") });
    expect(await db.restaurantOrder.count()).toBe(0);
    expect(await db.serviceRequest.count({ where: { reservationId: a.id } })).toBe(0);
  });

  it("the right code opens this room only; the order goes to that room's stay", async () => {
    const a = await stayIn(0, "Asha Juma"), b = await stayIn(1, "Brian Otieno");
    expect((await openStayAction({ token: a.token, code: wrong(a.id) })).ok).toBe(false);
    expect((await roomAccess(a.token)).locked).toBe(true);
    expect((await openStayAction({ token: a.token, code: stayCode(a.id) })).ok).toBe(true);
    await expect(assertRoomOpen(a.token)).resolves.toBeUndefined();
    await expect(assertRoomOpen(b.token)).rejects.toThrow("stay code"); // another room's card stays shut
    await expect(assertRoomOpen(await spinCard(a.id), "spin")).resolves.toBeUndefined(); // the same stay on its spin card
    await expect(assertRoomOpen(await spinCard(b.id), "spin")).rejects.toThrow("stay code");
    const item = await db.menuItem.findFirstOrThrow({ where: { isActive: true, isAvailable: true } });
    const o = await placeRoomQrOrderAction({ token: a.token, items: [{ menuItemId: item.id, quantity: 1 }], clientKey: key });
    expect(o.ok).toBe(true);
    expect((await db.restaurantOrder.findFirstOrThrow()).reservationId).toBe(a.id);
  });

  it("stops at check-out: the next guest in the same room has a new code, and the old phone is locked out", async () => {
    const a = await stayIn(0, "Asha Juma");
    await openStay(a.token, stayCode(a.id), "1.1.1.1");
    await db.reservation.update({ where: { id: a.id }, data: { status: "CHECKED_OUT" } });
    await db.reservationRoom.updateMany({ where: { reservationId: a.id }, data: { status: "CHECKED_OUT" } });
    expect((await roomAccess(a.token)).stay).toBeNull();
    await expect(openStay(a.token, stayCode(a.id), "1.1.1.1")).rejects.toThrow("does not match");
    expect(isStayPass("next-stay", jar.get("gvh_stay"))).toBe(false);
  });

  it("guessing is stopped after a few tries, even with the right code next", async () => {
    const a = await stayIn(0, "Asha Juma");
    for (let i = 0; i < 8; i++) await expect(openStay(a.token, wrong(a.id), "2.2.2.2")).rejects.toThrow("does not match");
    await expect(openStay(a.token, stayCode(a.id), "2.2.2.2")).rejects.toThrow("Too many attempts");
  });
});
