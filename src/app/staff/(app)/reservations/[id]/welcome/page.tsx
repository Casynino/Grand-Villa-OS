import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Coffee } from "lucide-react";
import QRCode from "qrcode";
import { requirePagePermission } from "@/server/auth";
import { db } from "@/server/db";
import { getSettings } from "@/server/settings";
import { formatMinutesLabel } from "@/lib/format";
import { fromDbDate } from "@/lib/time/business-date";
import { prettyPhone } from "@/lib/guest-messages";
import { breakfastDays, breakfastHours, breakfastSchedule, stayHasBreakfast } from "@/lib/breakfast";
import { buttonVariants } from "@/components/ui/button";
import { ensureGuestToken, guestMessage } from "@/server/services/guest-comms";
import { siteOrigin } from "@/server/site-origin";
import { GuestMessenger } from "@/components/staff/reception/guest-messenger";
import { messageDoneBy } from "@/server/services/guest-message-marks";
import { stayCode } from "@/server/stay-code";
import { WelcomeCardActions } from "./card-actions";
import { getT, getTFor } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import type { T } from "@/i18n/translate";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Welcome card") };
}

const day = (d: string, o: Intl.DateTimeFormatOptions, intl: string) => new Intl.DateTimeFormat(intl, { ...o, timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

/**
 * The guest's welcome card: their room, dates, Wi-Fi, the hotel's services and a
 * QR to the menu (order to the room). Print it, download it as an image (to send
 * on WhatsApp) or as a PDF, or send the welcome message.
 * The card is the guest's: it is written in the guest's language (Guest.preferredLanguage, like their WhatsApp
 * messages); the buttons around it are in the staff member's own language.
 */
export default async function WelcomeCardPage({ params }: PageProps<"/staff/reservations/[id]/welcome">) {
  await requirePagePermission("reservations.view");
  const { id } = await params;
  const [r, s, services] = await Promise.all([
    db.reservation.findUnique({ where: { id }, include: { guest: true, rooms: { where: { status: { in: ["CHECKED_IN", "CONFIRMED", "RESERVED"] } }, include: { room: true, roomType: true } } } }),
    getSettings(),
    db.hotelService.findMany({ where: { isActive: true, isPublic: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (!r) notFound();
  // t: the staff member's language (the page around the card) · gt: the guest's (the card itself).
  const [t, gt] = await Promise.all([getT(), getTFor(r.guest.preferredLanguage)]);
  const has = (code: string) => services.some((x) => x.code === code);
  // The guest's own stay link (menu + order to the room): a QR on the card and the WhatsApp welcome.
  const origin = await siteOrigin();
  const link = `${origin}/stay/${await ensureGuestToken(db, r.id)}`;
  const [welcome, sent] = await Promise.all([
    r.status === "CHECKED_IN" ? guestMessage(r.id, "WELCOME", origin) : null,
    db.guestMessage.findMany({ where: { reservationId: r.id }, orderBy: { createdAt: "desc" }, take: 10, include: { sentBy: { select: { fullName: true } } } }),
  ]);
  // "Done by Developer": a message the Developer sent while working as someone says so, next to the sender (a failed lookup shows no tag).
  const sentDoneBy = await messageDoneBy(t, sent);
  const qr = await QRCode.toString(`${link}#menu`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#141c2f", light: "#00000000" } });

  const first = r.guest.fullName.trim().split(/\s+/)[0];
  const short = r.rooms.length > 0 && r.rooms.every((x) => x.isDayUse);
  // Breakfast comes with a night stay in a guest room, when the hotel includes it — the same answer the guest's page gives.
  const breakfast = stayHasBreakfast({ shortTime: short, meeting: r.kind === "MEETING" }, has("BREAKFAST"));
  const meal = breakfastSchedule(s);
  const arrival = fromDbDate(r.arrivalDate), departure = fromDbDate(r.departureDate);
  const nights = r.rooms.reduce((m, x) => Math.max(m, x.isDayUse ? 0 : x.nights), 0);
  const roomNumbers = r.rooms.map((x) => x.room.number);
  const phone = prettyPhone(s.phone);
  const whatsapp = prettyPhone(s.whatsapp);

  return (
    <div className="mx-auto max-w-[680px] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href={`/staff/reservations/${r.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}><ArrowLeft /> {t("Back to stay")}</Link>
        <WelcomeCardActions fileName={`Welcome-${first}-Room-${roomNumbers.join("-") || r.reference}`} />
      </div>

      {welcome && (
        <section className="rounded-lg border border-border/70 bg-card p-4 print:hidden">
          <p className="mb-2 text-sm font-semibold">{t("Send the welcome to {name}'s phone", { name: first })}</p>
          <GuestMessenger reservationId={r.id} guest={{ name: r.guest.fullName, phone: r.guest.phone, email: r.guest.email }} link={link} language={r.guest.preferredLanguage}
            options={[{ type: "WELCOME", label: msg("Welcome & menu"), text: welcome.text, subject: welcome.subject }]}
            sent={sent.map((m) => ({ type: m.type, channel: m.channel, at: m.createdAt.toISOString(), by: m.sentBy?.fullName ?? null, doneBy: sentDoneBy.get(m.id) ?? null }))} />
        </section>
      )}

      {/* What reception says at the desk — breakfast is part of the stay, never a charge. */}
      {breakfast && (
        <section className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] p-4 print:hidden">
          <Coffee className="mt-0.5 size-5 shrink-0 text-amber-600" />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">{t("Tell {name}: breakfast is included with the room", { name: first })}</p>
            <p className="mt-0.5 text-muted-foreground">
              {breakfastDays(meal, t)} · <span className="font-semibold text-foreground">{breakfastHours(meal, t.locale)}</span>
              {meal.location ? ` · ${t(meal.location)}` : ""}
            </p>
            <p className="mt-1 text-[13px] text-muted-foreground">{t("Complimentary — nothing is added to the bill. The hours are on the room QR page too.")}</p>
          </div>
        </section>
      )}

      {/* ── The card (what is printed and downloaded) — in the guest's language ── */}
      <WelcomeCard t={gt} r={r} s={s} has={has} short={short} breakfast={breakfast} arrival={arrival} departure={departure} nights={nights}
        roomNumbers={roomNumbers} first={first} phone={phone} whatsapp={whatsapp} qr={qr} code={r.status === "CHECKED_IN" ? stayCode(r.id) : null} />
    </div>
  );
}

type CardReservation = {
  reference: string; adults: number; children: number;
  rooms: { startAt: Date; endAt: Date; roomType: { name: string } }[];
};
type CardSettings = Awaited<ReturnType<typeof getSettings>>;

/** The card itself (what is printed and downloaded), written with `t` — the guest's language. */
function WelcomeCard({ t, r, s, has, short, breakfast, arrival, departure, nights, roomNumbers, first, phone, whatsapp, qr, code }: {
  t: T; r: CardReservation; s: CardSettings; has: (code: string) => boolean; short: boolean;
  /** This stay comes with breakfast (a night stay in a guest room, and the hotel includes it). */
  breakfast: boolean; arrival: string; departure: string;
  nights: number; roomNumbers: string[]; first: string; phone: string; whatsapp: string; qr: string;
  /** The stay code for the QR card in the room (only while they are staying). */
  code: string | null;
}) {
  const roomTypes = [...new Set(r.rooms.map((x) => x.roomType.name))].map((x) => t(x)).join(" · ");

  const serviceTiles = [
    ...(breakfast ? [{ label: t("Breakfast"), value: t("Included · {hours}", { hours: breakfastHours(breakfastSchedule(s), t.locale) }) }] : []),
    ...(has("RESTAURANT") ? [{ label: t("Restaurant"), value: s.restaurantHours ?? t("Open daily") }] : []),
    ...(has("BAR") ? [{ label: t("Bar & lounge"), value: s.barHours ?? t("Open daily") }] : []),
    { label: t("Room service"), value: s.roomServiceFee ? t("Order by QR · TZS {fee} delivery", { fee: s.roomServiceFee.toLocaleString("en-US") }) : t("Order by QR") },
    { label: t("Reception"), value: s.receptionHours ?? t("24 hours") },
    ...(has("AIRPORT_TRANSFER") ? [{ label: t("Airport transfer"), value: t("Book at reception") }] : []),
  ];

  const label = "text-[12px] font-semibold text-[#784b15]";

  return (
    <div className="overflow-x-auto pb-2 print:overflow-visible print:pb-0">
      <article id="welcome-card" lang={t.locale === "zh-CN" ? "zh-CN" : "en"}
        className="relative mx-auto w-[640px] bg-[#f8f6f3] text-[#141c2f] ring-1 ring-[#141c2f]/10 [print-color-adjust:exact] print:ring-0">
        <header className="flex items-center justify-between px-9 pb-6 pt-8">
          <div className="flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-192.png" alt="" className="size-14 rounded-full" />
            <div className="leading-tight">
              <p className="font-display text-[21px] font-semibold">{s.hotelName}</p>
              <p className="text-[13px] text-[#141c2f]/65">{[s.addressLine, s.city].filter(Boolean).join(", ")}</p>
            </div>
          </div>
          <p className="text-right text-[12px] leading-tight text-[#141c2f]/65">{t("Booking")}<br /><span className="font-mono text-[13px] font-semibold text-[#141c2f]">{r.reference}</span></p>
        </header>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hotel/entrance.webp" alt="" className="h-[190px] w-full object-cover object-[60%_60%]" />

        <div className="px-9 pb-8 pt-7">
          <h1 className="font-display text-[38px] font-semibold leading-none">{t("Karibu, {name}", { name: first })}</h1>
          <p className="mt-2 max-w-[440px] text-[13.5px] leading-relaxed text-[#141c2f]/75">{t("We are delighted to have you with us. Everything you need for a wonderful stay is right here.")}</p>

          {/* The stay: one ruled row, like the hotel's registration card */}
          <div className="mt-6 grid grid-cols-[1.1fr_1fr_1fr] divide-x divide-[#141c2f]/15 border-y border-[#141c2f]/25 py-4">
            <div className="pr-5">
              <p className={label}>{roomNumbers.length > 1 ? t("Rooms") : t("Your room")}</p>
              <p className={`mt-1 break-words font-display font-semibold leading-none lining-nums ${roomNumbers.join(" · ").length > 6 ? "text-[26px]" : "text-[42px]"}`}>{roomNumbers.join(" · ") || "—"}</p>
              <p className="mt-1.5 text-[13px] text-[#141c2f]/70">{roomTypes}</p>
            </div>
            <DateCell t={t} label={short ? t("From") : t("Check-in")} date={arrival}
              time={short ? t.time(r.rooms[0].startAt) : t("from {time}", { time: formatMinutesLabel(s.standardCheckInMinutes) })} />
            <DateCell t={t} label={short ? t("Until") : t("Check-out")} date={short ? arrival : departure}
              time={short ? t.time(r.rooms[0].endAt) : t("by {time}", { time: formatMinutesLabel(s.checkoutMinutes) })} />
          </div>
          <p className="mt-3 text-[13.5px] text-[#141c2f]/75">
            {[short ? t("Short stay") : t.plural(nights, "{n} night", "{n} nights"), t.plural(r.adults, "{n} adult", "{n} adults"),
              r.children ? t.plural(r.children, "{n} child", "{n} children") : null, breakfast ? t("Breakfast included") : null].filter(Boolean).join(" · ")}
          </p>

          {/* Order from the room: the guest's own QR, and the code for the card in the room */}
          <div className="mt-6 flex gap-6 bg-[#141c2f] p-6 text-white">
            <span className="block size-[124px] shrink-0 bg-white p-2.5 [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-[24px] font-semibold leading-tight">{t("Menu & room service")}</p>
              <p className="mt-1.5 text-[13.5px] leading-snug text-white/80">{t("See our dishes and drinks and order straight to Room {room} — it goes on your room bill. Your booking details are there too.", { room: roomNumbers.join(", ") })}</p>
              {code && (
                <p className="mt-3 flex items-center gap-3 border-t border-white/20 pt-3 text-[13.5px] leading-snug text-white/80">
                  <span className="font-mono text-[24px] font-semibold tracking-[0.16em] text-[#f3c37a]">{code}</span>
                  {t("Your stay code — type it when you scan the QR card in your room.")}
                </p>
              )}
            </div>
          </div>

          {has("WIFI") && (
            <p className="mt-6 flex items-baseline justify-between gap-4 border-b border-[#141c2f]/15 pb-3 text-[13px]">
              <span className={label}>{t("Wi-Fi")}</span>
              {s.wifiNetwork
                ? <span><strong className="font-semibold">{s.wifiNetwork}</strong> · <span className="font-mono">{s.wifiPassword || t("No password")}</span></span>
                : <span>{t("Ask reception for the network and password")}</span>}
            </p>
          )}

          <dl className="mt-5 grid grid-cols-2 gap-x-8">
            {serviceTiles.map((tile) => (
              <div key={tile.label} className="flex items-baseline justify-between gap-3 border-b border-[#141c2f]/15 py-2.5 text-[13px]">
                <dt className="font-semibold">{tile.label}</dt><dd className="text-right text-[13px] text-[#141c2f]/70">{tile.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-6 text-[13.5px] text-[#141c2f]/80">
            {phone ? `${t("Reception")}: ${phone}` : t("Need anything? Ask at reception.")}{whatsapp && whatsapp !== phone ? ` · WhatsApp: ${whatsapp}` : ""}
          </p>
        </div>
      </article>
    </div>
  );
}

function DateCell({ t, label, date, time }: { t: T; label: string; date: string; time: string }) {
  return (
    <div className="px-5">
      <p className="text-[12px] font-semibold text-[#784b15]">{label}</p>
      <p className="mt-1 font-display text-[22px] font-semibold leading-tight lining-nums">{day(date, { day: "numeric", month: "short" }, t.intl)}</p>
      <p className="text-[13px] text-[#141c2f]/70">{day(date, { weekday: "long" }, t.intl)}<br />{time}</p>
    </div>
  );
}
