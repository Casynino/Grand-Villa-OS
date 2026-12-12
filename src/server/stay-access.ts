import "server-only";
import { cookies } from "next/headers";
import { msg } from "@/i18n/msg";
import { can, getCurrentUser } from "./auth";
import { AppError } from "./errors";
import { rateLimit } from "./rate-limit";
import { activeStayInRoom, roomForQr } from "./services/room-qr";
import { isStayCode, isStayPass, stayPass } from "./stay-code";

const COOKIE = "gvh_stay";

/** May this phone open the stay? The right code was typed on it — or a member of staff who sees rooms anyway is looking. */
export async function canOpenStay(reservationId: string) {
  if (isStayPass(reservationId, (await cookies()).get(COOKIE)?.value)) return true;
  const user = await getCurrentUser();
  return !!user && can(user, "rooms.view");
}

/**
 * The room behind a scanned card and whether this phone may open the stay in it.
 * `locked`: someone is staying there and this phone has not given the code.
 */
export async function roomAccess(token: string) {
  const room = await roomForQr(token);
  const stay = room?.active ? await activeStayInRoom(room.roomId) : null;
  return { room, stay, locked: !!stay && !(await canOpenStay(stay)) };
}

/** Every order, request, payment and spin made from a room card passes here first. (A free room says so itself, later.) */
export async function assertRoomOpen(token: string) {
  if ((await roomAccess(token)).locked) throw new AppError("Please enter your 4-digit stay code first.", "FORBIDDEN");
}

/**
 * The guest types the code. Guessing is slow on purpose: a few tries per phone, and a ceiling per card per day
 * (a guest who is stopped by it still has the private link from their welcome message).
 */
export async function openStay(token: string, typed: string, ip: string | null) {
  await rateLimit(`stay-code:${token}:${ip ?? "unknown"}`, 8, 900);
  await rateLimit(`stay-code-day:${token}`, 40, 86_400);
  const { room, stay } = await roomAccess(token);
  if (!room?.active) throw new AppError("This QR code is not active — please contact reception.", "VALIDATION");
  if (!stay || !isStayCode(stay, typed)) throw new AppError(msg("That code does not match this room. Check your welcome message or ask reception."), "VALIDATION");
  (await cookies()).set(COOKIE, stayPass(stay), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 86_400 });
}
