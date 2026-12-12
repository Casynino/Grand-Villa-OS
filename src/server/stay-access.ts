import "server-only";
import { cookies } from "next/headers";
import { msg } from "@/i18n/msg";
import { can, getCurrentUser } from "./auth";
import { AppError } from "./errors";
import { rateLimit } from "./rate-limit";
import { activeStayInRoom, roomForQr } from "./services/room-qr";
import { stayBehindSpinQr } from "./services/spin";
import { isStayCode, isStayPass, stayPass } from "./stay-code";

const COOKIE = "gvh_stay";

/** May this phone open the stay? The right code was typed on it — or a member of staff who sees rooms anyway is looking. */
export async function canOpenStay(reservationId: string) {
  if (isStayPass(reservationId, (await cookies()).get(COOKIE)?.value)) return true;
  const user = await getCurrentUser();
  return !!user && can(user, "rooms.view");
}

/** Which card was scanned: the room's QR, or its Spin to Win card — each has its own code. */
type Card = "room" | "spin";

/**
 * The stay behind a scanned card and whether this phone may open it.
 * `locked`: someone is staying there and this phone has not given the code.
 */
export async function roomAccess(token: string, card: Card = "room") {
  let stay: string | null;
  if (card === "spin") stay = await stayBehindSpinQr(token);
  else {
    const room = await roomForQr(token);
    stay = room?.active ? await activeStayInRoom(room.roomId) : null;
  }
  return { stay, locked: !!stay && !(await canOpenStay(stay)) };
}

/** Every order, request, payment and spin made from a card passes here first. (An unknown card or a free room is refused by the service itself.) */
export async function assertRoomOpen(token: string, card: Card = "room") {
  if ((await roomAccess(token, card)).locked) throw new AppError("Please enter your 4-digit stay code first.", "FORBIDDEN");
}

/**
 * The guest types the code. Guessing is slow on purpose: a few tries per phone, and a ceiling per card per day
 * (a guest who is stopped by it still has the private link from their welcome message).
 */
export async function openStay(token: string, typed: string, ip: string | null, card: Card = "room") {
  await rateLimit(`stay-code:${token}:${ip ?? "unknown"}`, 8, 900);
  await rateLimit(`stay-code-day:${token}`, 40, 86_400);
  const { stay } = await roomAccess(token, card);
  if (!stay || !isStayCode(stay, typed)) throw new AppError(msg("That code does not match this room. Check your welcome message or ask reception."), "VALIDATION");
  (await cookies()).set(COOKIE, stayPass(stay), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 86_400 });
}
