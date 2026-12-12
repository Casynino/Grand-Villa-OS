import type { Metadata } from "next";
import Link from "next/link";
import { shareCard } from "@/lib/share-card";
import { getSettings } from "@/server/settings";
import { bookingWindow, listPublicRoomTypes, parseImages, publicStats, tonightAvailability, websitePricer } from "@/server/services/public-booking";
import { publicMeetingRoom } from "@/server/services/booking-requests";
import { mediaUrl } from "@/server/services/media";
import { publicMenu } from "@/server/services/restaurant";
import { getSiteContent } from "@/server/services/site-content";
import { formatTZS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { contentVars, telHref, whatsappHref } from "@/components/public/contact";
import { fill, ILLUSTRATIVE, photo } from "@/components/public/content";
import { HotelJsonLd } from "@/components/public/hotel-jsonld";
import { MAP_LINK_URL } from "@/components/public/site-config";
import {
  Actions, Display, Heading, InfoList, Lede, LinkButton, MediaFrame, TextLink, containers, focusRing,
  measure, rhythm, typeScale,
} from "@/components/public/kit";
import { BookingSheet, HeroBookingBar } from "@/components/public/cinema/booking-bar";
import { FilmHero, type FilmPlace } from "@/components/public/cinema/film-hero";
import { Mosaic } from "@/components/public/home/mosaic";
import { Cutout } from "@/components/public/home/stage";
import { ClosingBand } from "@/components/public/closing-band";
import { buildMenuSections, kitchenDishes } from "@/components/public/dining/menu-data";
import { RoomStages, type HomeRoom } from "@/components/public/home/room-rows";
import { altZh } from "@/components/public/content.zh-CN";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  await pageLocale(params);
  const [c, t] = await Promise.all([getSiteContent(), getT()]);
  return {
    title: { absolute: c.seo.homeTitle },
    description: c.seo.homeDescription,
    alternates: { canonical: "/" },
    ...shareCard("hotel", t("The Grand Villa Hotel — Book your stay"), c.seo.homeDescription),
  };
}

/** The small numbered name above each block of the home page. */
function Marker({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[13px] font-medium text-pub-eyebrow">
      <span className="tabular-nums text-pub-muted">{n}</span>
      <span aria-hidden="true" className="h-px w-8 bg-pub-eyebrow/60" />
      {children}
    </p>
  );
}

/**
 * Home: the film of the house with its places to step into, the two kinds of room as stages, the kitchen, how a stay works, where the
 * hotel is, and an invitation to book. Everything that looks live is live: prices, rooms free tonight, dishes.
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  await pageLocale(params);
  const t = await getT();
  const alt = (a: string) => (t.locale === "zh-CN" ? altZh(a) : a);
  const [settings, roomTypes, stats, c, meeting, cats] = await Promise.all([
    getSettings(),
    listPublicRoomTypes(),
    publicStats(),
    getSiteContent(),
    publicMeetingRoom(),
    publicMenu(),
  ]);
  const price = await websitePricer(settings);
  // tonightAvailability() refreshes booking holds first — it stays here, in the server render.
  const tonight = await tonightAvailability(settings);
  const h = c.home;
  const bw = bookingWindow(settings);
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm, rooms: stats.rooms, roomTypes: stats.roomTypes }));
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const freeTonight = new Map(tonight.types.map((x) => [x.slug, x.free]));
  const rooms: HomeRoom[] = roomTypes.map((type) => {
    const p = price(type);
    const about = type.shortDescription ?? type.description;
    return {
      slug: type.slug,
      name: t(type.name),
      shortDescription: about != null ? t(about) : null,
      image: type.images[0],
      photos: type.images.slice(0, 4).map((src) => ({ src, alt: (t.locale === "zh-CN" ? altZh(photo(src).alt) : photo(src).alt) })),
      maxAdults: type.maxAdults,
      maxChildren: type.maxChildren,
      bedType: type.bedType != null ? t(type.bedType) : type.bedType,
      sizeSqm: type.sizeSqm,
      baseRate: p.baseRate,
      net: p.net,
      promo: p.promoLabel,
      amenities: type.amenities,
      tonightFree: bw.enabled ? (freeTonight.get(type.slug) ?? 0) : null,
    };
  });
  const search = {
    minDate: bw.today,
    maxDate: bw.maxArrival,
    maxNights: bw.maxNights,
    defaultCheckIn: bw.today,
    roomTypes: roomTypes.map((type) => ({ slug: type.slug, name: t(type.name) })),
  };

  const sections = buildMenuSections(cats, mediaUrl);
  const dishes = kitchenDishes(cats, sections, 5);
  const dishCount = sections.filter((x) => x.kind === "FOOD").reduce((n, x) => n + x.entries.length, 0);

  // The hotel's own photographs, once staff have uploaded some (the drawings never pose as a gallery here).
  // One of each part of the house in turn, so the wall is never eight beds in a row.
  const shown = c.gallery.filter((g) => !g.src.startsWith("/images/villa/"));
  const parts = [...new Set(shown.map((g) => g.category))].map((k) => shown.filter((g) => g.category === k));
  const photos = Array.from({ length: shown.length }, (_, i) => parts.flatMap((l) => l[i] ?? [])).flat().slice(0, 8).map((g) => ({ src: g.src, alt: g.alt, width: g.width ?? 1920, height: g.height ?? 1280 }));
  const meetingPhoto = (meeting ? parseImages(meeting.images)[0] : undefined) ?? ILLUSTRATIVE.meetingRoom.src;

  // Where the film can fly to: the kinds of room that are on sale, then the restaurant and the front desk.
  const shots = (srcs: string[]) => srcs.map((src) => ({ src, alt: alt(photo(src).alt) }));
  const places: FilmPlace[] = [
    ...(["standard", "premium"] as const).flatMap((key): FilmPlace[] => {
      const type = roomTypes.find((x) => x.slug === `${key}-room`);
      const r = rooms.find((x) => x.slug === `${key}-room`);
      if (!type || !r) return [];
      return [{
        key, name: r.name, line: r.shortDescription ?? "",
        price: t("{price} a night", { price: formatTZS(r.net) }),
        views: shots(type.images.length ? type.images.slice(0, 4) : ["/images/hotel/blue-bed.webp"]),
        action: bw.enabled ? { label: t("Book this room"), href: `/book?type=${r.slug}` } : { label: t("Room details"), href: `/rooms/${r.slug}` },
        more: bw.enabled ? { label: t("Room details"), href: `/rooms/${r.slug}` } : undefined,
      }];
    }),
    {
      key: "restaurant", name: t("Restaurant"), line: f(h.restaurant.body),
      views: shots(["restaurant-buffet", "restaurant", "table-set", "plate"].map((n) => `/images/hotel/${n}.webp`)),
      action: { label: t("Explore the menu"), href: "/menu" }, more: h.restaurant.cta,
    },
    {
      key: "reception", name: t("Reception"), line: h.experience.features[1] ? f(h.experience.features[1].body) : "",
      views: shots(["reception-hall", "reception", "entrance"].map((n) => `/images/hotel/${n}.webp`)),
      action: { label: t("Contact the hotel"), href: "/contact" },
    },
  ];

  const band = "relative py-16 sm:py-20 lg:py-24";

  const paused = (
    <div id="availability" className="mt-8 max-w-md scroll-mt-header">
      <p className="text-[15px] leading-relaxed text-pub-muted">{t("Online requests are paused — our front desk will book your room directly.")}</p>
      <Actions className="mt-5">
        {settings.phone && <LinkButton href={telHref(settings.phone)}>{t("Call to book")}</LinkButton>}
        {settings.whatsapp && (
          <LinkButton href={whatsappHref(settings.whatsapp, "Hello, I would like to book a room.")} variant={settings.phone ? "text" : "primary"} target="_blank" rel="noopener noreferrer">
            WhatsApp<span className="sr-only"> {t("(opens in a new tab)")}</span>
          </LinkButton>
        )}
        {!settings.phone && !settings.whatsapp && <LinkButton href="/contact?subject=booking">{t("Contact the hotel")}</LinkButton>}
      </Actions>
    </div>
  );

  return (
    <>
      <HotelJsonLd settings={settings} baseUrl={baseUrl} content={c} />

      <FilmHero
        labelledBy="hero-title"
        places={places}
        footer={bw.enabled ? <div id="availability" className="scroll-mt-header"><HeroBookingBar {...search} /></div> : undefined}
      >
        <Display id="hero-title" className="lg:text-[clamp(3rem,5.1vw,6rem)]">
          {f(h.hero.title)} {f(h.hero.titleAccent)}
        </Display>
        <p className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-white/85 max-sm:hidden sm:mt-6 sm:text-lg">{f(h.hero.intro)}</p>
        {bw.enabled ? <BookingSheet label={h.hero.primaryCta.label || t("Check availability")} className="mt-5 lg:hidden" {...search} /> : paused}
      </FilmHero>

      <div data-tone="paper" className="text-pub-fg">
        <section aria-labelledby="house-title" className={band}>
          <div className={cn(containers.page, "grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16")}>
            <div className="lg:col-span-5">
              <Marker n="01">{t("The hotel")}</Marker>
              <Heading id="house-title" className="mt-5">{f(h.intro.title)} {f(h.intro.titleAccent)}</Heading>
              <div className="mt-6 space-y-4">
                {h.intro.paragraphs.map((p) => <p key={p} className={cn(typeScale.body, "text-pub-muted")}>{f(p)}</p>)}
              </div>
              <dl className="mt-8 grid grid-cols-3 border-y border-pub-line">
                {[
                  { k: t("Rooms"), v: String(stats.rooms) },
                  { k: t("Check-in"), v: t("From {time}", { time: bw.checkInTime }) },
                  { k: t("Check-out"), v: t("By {time}", { time: bw.checkoutTime }) },
                ].map((x, i) => (
                  <div key={x.k} className={cn("py-4", i > 0 && "border-l border-pub-line pl-4 sm:pl-5")}>
                    <dt className="text-[13px] text-pub-muted">{x.k}</dt>
                    <dd className="font-display mt-1 text-lg tracking-[-0.02em] sm:text-xl">{x.v}</dd>
                  </div>
                ))}
              </dl>
              <Actions className={rhythm.beforeActions}><TextLink href="/hotel">{t("About the hotel")}</TextLink></Actions>
            </div>
            <div className="relative lg:col-span-7">
              <div aria-hidden="true" className="absolute -top-3 right-0 h-20 w-20 translate-x-3 border-r border-t border-pub-eyebrow/70 max-sm:hidden" />
              <MediaFrame src={h.intro.insetImage.src} alt={h.intro.insetImage.alt} ratio="4/5" ratioSm="5/6" focal="50% 60%" sizes="(min-width: 1024px) 30rem, 76vw" className="ml-auto w-[76%] overflow-hidden rounded-[4px] sm:w-[70%]" />
              <MediaFrame src={h.intro.mainImage.src} alt={h.intro.mainImage.alt} ratio="4/3" focal="60% 50%" sizes="(min-width: 1024px) 20rem, 48vw" className="absolute! bottom-8 left-0 w-[48%] overflow-hidden rounded-[4px] outline outline-[6px] outline-[var(--pub-paper)] sm:bottom-12 sm:w-[44%]" />
            </div>
          </div>
        </section>

        <section id="rooms" aria-labelledby="rooms-title" className={cn(band, "scroll-mt-header")}>
          <div className={containers.page}>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-5 lg:mb-12">
              <div>
                <Marker n="02">{t("Rooms")}</Marker>
                <Heading id="rooms-title" className="mt-5 max-w-[18ch]">{h.rooms.title}</Heading>
              </div>
              <div className="max-w-sm">
                <p className={cn(typeScale.body, "text-pub-muted")}>{f(h.rooms.intro)}</p>
                <TextLink href="/rooms" className="mt-2">{t("Compare all rooms")}</TextLink>
              </div>
            </div>
            {rooms.length > 0 ? (
              <RoomStages rooms={rooms} />
            ) : (
              <>
                <Lede>{t("Room information is being updated — please contact us to book.")}</Lede>
                <Actions className="mt-5">
                  <TextLink href="/contact?subject=booking">{t("Contact the front desk")}</TextLink>
                </Actions>
              </>
            )}
          </div>
        </section>

        {/* The kitchen, a panel in the deep red of its own walls. */}
        <section id="dining" aria-labelledby="dining-title" className={cn(band, "scroll-mt-header")}>
          <div className={containers.page}>
            <div data-tone="night" className="relative isolate grid overflow-hidden rounded-[4px] bg-[#4a0f1e] text-pub-fg lg:grid-cols-12">
              <div className="relative z-10 p-6 sm:p-10 lg:col-span-6 lg:p-14">
                <Marker n="03">{t("Restaurant")}</Marker>
                <Heading id="dining-title" className="mt-5">{h.restaurant.title} {h.restaurant.titleAccent}</Heading>
                <p className={cn(typeScale.body, "mt-4 max-w-[28rem] text-white/85")}>{f(h.restaurant.body)}</p>
                <ul className="mt-7 border-t border-white/25">
                  {dishes.map((d) => (
                    <li key={d.key} className="border-b border-white/25">
                      <Link href={`/menu?item=${d.key}`} className={cn("flex min-h-12 items-baseline justify-between gap-5 py-3 transition-colors duration-200 hover:text-pub-eyebrow", focusRing)}>
                        <span className="font-display text-[1.0625rem] tracking-[-0.02em]">{t(d.name)}</span>
                        <span className="shrink-0 text-sm tabular-nums text-white/80">{d.from ? t("From {price}", { price: formatTZS(d.price) }) : formatTZS(d.price)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Actions className={rhythm.beforeActions}>
                  <LinkButton href="/menu">{dishCount > 0 ? t("See all {n} dishes", { n: dishCount }) : t("Explore the menu")}</LinkButton>
                  <TextLink href={h.bar.cta.href}>{h.bar.cta.label}</TextLink>
                </Actions>
              </div>
              <div className="relative lg:col-span-6">
                <Cutout src="/images/cut/plate.webp" width={1500} height={1242} sizes="(min-width: 1024px) 42rem, 100vw" from={0.97} to={1.03} drift={2} className="plate -mb-2 ml-auto w-[96%] lg:absolute lg:-right-[6%] lg:bottom-0 lg:mb-0 lg:w-[112%]" />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="stay-title" className={band}>
          <div className={containers.page}>
            <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
              <div>
                <Marker n="04">{t("Your stay")}</Marker>
                <Heading id="stay-title" className="mt-5 max-w-[18ch]">{h.experience.title}</Heading>
              </div>
              <p className={cn(typeScale.body, "max-w-sm text-pub-muted")}>{h.experience.intro}</p>
            </div>
            <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
              <MediaFrame src="/images/hotel/amber-view.webp" alt={alt(photo("/images/hotel/amber-view.webp").alt)} ratio="16/10" ratioLg="4/5" sizes="(min-width: 1024px) 24rem, 100vw" className="overflow-hidden rounded-[4px] lg:col-span-4" />
              <ol className="grid content-start border-t border-pub-line sm:grid-cols-2 lg:col-span-8">
                {h.experience.features.map((x, i) => (
                  <li key={x.title} className={cn("border-b border-pub-line py-7 sm:py-9", i % 2 === 0 ? "sm:pr-8" : "sm:border-l sm:pl-8")}>
                    <span aria-hidden="true" className="font-display text-[2rem] leading-none tabular-nums tracking-[-0.04em] text-pub-eyebrow">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className={cn(typeScale.item, "mt-5")}>{x.title}</h3>
                    <p className="mt-2 max-w-[26rem] text-[15px] leading-relaxed text-pub-muted">{f(x.body)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {meeting && (
          <section aria-labelledby="meeting-title" className={band}>
            <div className={cn(containers.page, "grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12")}>
              <MediaFrame src={meetingPhoto} alt={t("The Meeting Room at {hotel}", { hotel: settings.hotelName })} ratio="4/3" className="overflow-hidden rounded-[4px] lg:col-span-6" />
              <div className="lg:col-span-5 lg:col-start-8">
                <Heading id="meeting-title">{h.meeting.title}</Heading>
                <Lede className={rhythm.afterHeading}>{f(h.meeting.body)}</Lede>
                <InfoList
                  variant="rows"
                  className="mt-7"
                  items={[
                    { label: t("Capacity"), value: t("Up to {n} people", { n: meeting.maxAdults }) },
                    { label: t("Price"), value: t("{price} per booking", { price: formatTZS(meeting.baseRate) }) },
                  ]}
                />
                <Actions className={rhythm.beforeActions}>
                  <LinkButton href={h.meeting.primaryCta.href}>{t("Book the Meeting Room")}</LinkButton>
                </Actions>
              </div>
            </div>
          </section>
        )}

        {photos.length > 2 && (
          <section aria-labelledby="gallery-title" className={band}>
            <div className={containers.page}>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:mb-10">
                <div>
                  <Marker n="05">{t("Gallery")}</Marker>
                  <Heading id="gallery-title" className="mt-5">{h.gallery.title}</Heading>
                </div>
                <TextLink href="/gallery">{t("Open the gallery")}</TextLink>
              </div>
              <Mosaic images={photos} label={t("Photographs of the hotel")} />
            </div>
          </section>
        )}

        <section aria-labelledby="location-title" className={band}>
          <div className={cn(containers.page, "grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16")}>
            <div className="relative lg:col-span-6">
              <div aria-hidden="true" className="absolute -bottom-3 left-0 h-20 w-20 -translate-x-3 border-b border-l border-pub-eyebrow/70 max-sm:hidden" />
              <MediaFrame src={ILLUSTRATIVE.darCityAerial.src} alt={alt(ILLUSTRATIVE.darCityAerial.alt)} ratio="4/3" sizes="(min-width: 1024px) 36rem, 100vw" className="overflow-hidden rounded-[4px]" />
            </div>
            <div className="lg:col-span-6">
              <Marker n="06">{t("Find us")}</Marker>
              <Heading id="location-title" className="mt-5 max-w-[16ch]">{f(h.location.title)}</Heading>
              {h.location.points.map((p) => (
                <p key={p.title} className={cn(typeScale.body, measure.body, "mt-4 text-pub-muted")}>{f(p.body)}</p>
              ))}
              <div className="mt-8 max-w-[34rem] border-t border-pub-line pt-6">
                <h3 className={typeScale.item}>{h.arrival.title}</h3>
                <p className={cn(typeScale.body, "mt-2 text-pub-muted")}>{f(h.arrival.body)}</p>
              </div>
              <Actions className={rhythm.beforeActions}>
                <LinkButton href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer">
                  {t("Directions")}<span className="sr-only"> {t("(opens Google Maps in a new tab)")}</span>
                </LinkButton>
                <TextLink href={h.arrival.cta.href}>{h.arrival.cta.label}</TextLink>
              </Actions>
            </div>
          </div>
        </section>
      </div>

      <ClosingBand image={h.cta.image.src} labelledBy="cta-title">
        <Display as="h2" id="cta-title">
          {h.cta.title} {h.cta.titleAccent}
        </Display>
        <Lede className={rhythm.afterHeading}>{f(h.cta.body)}</Lede>
        <Actions className={rhythm.beforeActions}>
          <LinkButton href="/book">{t("Book your stay")}</LinkButton>
          <TextLink href="/contact">{t("Contact the hotel")}</TextLink>
        </Actions>
      </ClosingBand>
    </>
  );
}
