import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The stay code: four digits reception gives the guest at check-in. The QR card in a room is permanent and anyone can
 * photograph it, so the card alone only shows the menu; the code opens what belongs to the guest (orders to the room,
 * the bill, Wi-Fi, requests, Spin to Win). It is worked out from the stay itself — nothing to store, a new one for
 * every stay — and only ever checked against the stay that is in the room now, so it dies at check-out.
 */
const DEV_SECRET = "grand-villa-local-only";
function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be set (16+ characters) — stay codes depend on it.");
  return DEV_SECRET;
}
const mac = (use: string, id: string) => createHmac("sha256", secret()).update(`${use}:${id}`).digest();
const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** "0427" — the code of this stay. */
export const stayCode = (reservationId: string) => String(mac("stay-code", reservationId).readUInt32BE(0) % 10_000).padStart(4, "0");
export const isStayCode = (reservationId: string, typed: string) => same(stayCode(reservationId), typed.replace(/\D/g, ""));

/** What the guest's phone keeps after the right code: the stay and its signature (no one can write one for another stay). */
export const stayPass = (reservationId: string) => `${reservationId}.${mac("stay-pass", reservationId).toString("base64url")}`;
export const isStayPass = (reservationId: string, pass: string | null | undefined) => !!pass && same(stayPass(reservationId), pass);
