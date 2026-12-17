import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { bookingWindow, listPublicRoomTypes, websitePricer } from "@/server/services/public-booking";
import { getSiteContent } from "@/server/services/site-content";
import { formatTZS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { contentVars } from "@/components/public/contact";
import { fill, photo } from "@/components/public/content";
import { altZh } from "@/components/public/content.zh-CN";
import { HeroBookingBar } from "@/components/public/cinema/booking-bar";
import { NamedIcon } from "@/components/public/icon";
import { LinkButton, TextLink, containers, typeScale } from "@/components/public/kit";
import { PageEnd, PageTop } from "@/components/public/page-top";
import { RoomChapter } from "@/components/public/room-chapter";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/rooms">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Rooms"),
    description: t(
      "Standard and Premium rooms at The Grand Villa Hotel in Makumbusho, Dar es Salaam. See the photos and prices, and book direct online.",
    ),
    alternates: { canonical: "/rooms" },
  };
}

/** Rooms: dates first, then each kind of room in its own photographs with its price, then what every room has. Room types only, never room numbers. */
export default async function RoomsPage({ params }: PageProps<"/[lang]/rooms">) {
  await pageLocale(params);
  const t = await getT();
  const [settings, types, c] = await Promise.all([getSettings(), listPublicRoomTypes(), getSiteContent()]);
  const price = await websitePricer(settings);
  const stay = bookingWindow(settings);
  const p = c.pages.rooms;
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm }));
  const rooms = types.map((type) => {
    const p = price(type);
    const photos = type.images.map((src) => ({ src, alt: t.locale === "zh-CN" ? altZh(photo(src).alt) : photo(src).alt }));
    return { ...type, photos, image: type.images[0], net: p.net, baseRate: p.baseRate, promo: p.promoLabel };
  });
  const discount = rooms[0] ? rooms[0].baseRate - rooms[0].net : 0;
  // Amenities every public room type shares.
  const shared = rooms[0]?.amenities.filter((a) => rooms.every((r) => r.amenities.some((b) => b.code === a.code))) ?? [];

  return (
    <div data-tone="paper">
      <PageTop id="rooms-title" title={p.title}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>
          {f(p.intro)}
          {discount > 0 && <> {t("Online prices include our standard {amount} per night discount.", { amount: formatTZS(discount) })}</>}
        </p>
        <LinkButton href={stay.enabled ? "/book" : "/contact?subject=booking"} className={cn("mt-5", stay.enabled && "lg:hidden")}>{stay.enabled ? t("Check availability") : t("Contact us to book")}</LinkButton>
      </PageTop>
      {stay.enabled && (
        <div className={cn(containers.page, "hidden pb-10 lg:block")}>
          <HeroBookingBar minDate={stay.today} maxDate={stay.maxArrival} maxNights={stay.maxNights} defaultCheckIn={stay.today} roomTypes={types.map((x) => ({ slug: x.slug, name: t(x.name) }))} />
        </div>
      )}

      <div id="room-types" className="scroll-mt-header" />
      {rooms.length === 0 && (
        <div className={cn(containers.page, "pb-16 text-pub-fg")}>
          <p className={typeScale.lede}>{t("Room information is being updated — please contact us to book.")}</p>
          <TextLink href="/contact?subject=booking">{t("Contact the front desk")}</TextLink>
        </div>
      )}
      {rooms.length > 0 && (
        <div className={cn(containers.page, "grid gap-x-6 gap-y-12 pb-14 text-pub-fg md:grid-cols-2 lg:gap-x-10 lg:pb-20", rooms.length > 2 && "lg:grid-cols-3")}>
          {rooms.map((r) => <RoomChapter key={r.slug} room={r} />)}
        </div>
      )}

      {shared.length > 0 && (
        <section aria-labelledby="included-title" className={cn(containers.page, "text-pub-fg")}>
          <div className="grid gap-7 border-t border-pub-line pt-9 lg:grid-cols-12 lg:gap-12 lg:pt-12">
            <div className="lg:col-span-4">
              <h2 id="included-title" className={typeScale.heading}>{t("In every room")}</h2>
              <p className={cn(typeScale.body, "mt-3 text-pub-muted")}>{f(p.includedNote)}</p>
            </div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:col-span-8 lg:gap-y-6 lg:pt-2">
              {shared.map((a) => (
                <li key={a.code} className="flex items-center gap-3 text-[15px] leading-snug">
                  <NamedIcon name={a.icon} className="size-[18px] shrink-0 text-pub-eyebrow" />{t(a.name)}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <PageEnd id="rooms-cta" title={p.helpTitle} body={p.helpBody}>
        <LinkButton href="/contact?subject=booking">{t("Ask the front desk")}</LinkButton>
      </PageEnd>
    </div>
  );
}
