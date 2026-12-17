import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  Actions, Heading, InfoList, Lede, LinkButton, MediaFrame, TextLink, containers, focusRing,
  rhythm, typeScale,
} from "@/components/public/kit";
import { lineLink } from "@/components/public/kit/button";
import { BookingSheet, HeroBookingBar } from "@/components/public/cinema/booking-bar";
import { FilmHero, type FilmPlace } from "@/components/public/cinema/film-hero";
import { Mosaic } from "@/components/public/home/mosaic";
import { Drift, StepLine } from "@/components/public/home/drift";
import { MovingRow } from "@/components/public/home/moving-row";
import { ScrollWords } from "@/components/public/home/scroll-words";
import { Reveal } from "@/components/public/reveal";
import { buildMenuSections, popularDishes } from "@/components/public/dining/menu-data";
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

// The opening is a night picture, so the browser's own bars are night too (HeaderShell changes them once the page moves on).
export const viewport: Viewport = { themeColor: "#050d22", viewportFit: "cover" };

/** The name of a block, with its "see all" link on the same line. */
function BlockHead({ id, title, href, link, className }: { id: string; title: string; href?: string; link?: string; className?: string }) {
  return (
    <div className={cn("flex items-end justify-between gap-6", className)}>
      <Heading id={id} className="max-w-[20ch]">{title}</Heading>
      {href && link && <TextLink href={href} className="shrink-0 -mb-2.5">{link}</TextLink>}
    </div>
  );
}

/** One picture for each step of a stay. */
const STEP_PHOTOS = ["blue-bed", "reception-hall", "plate", "amber-desk"];
const FRAME = "overflow-hidden rounded-[14px]";

/**
 * Home: the film of the house with its windows to step into, a few words, the rooms as a pile of cards, the dishes people know in a row
 * that moves with the scroll, how a stay works, the photographs, where the hotel is, and an invitation to book. Everything that looks live is live: prices, rooms free tonight, dishes.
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
      photos: type.images.filter((x) => !/\/(bathroom|shower|safe|towels)\b/.test(x)).slice(0, 4).map((src) => ({ src, alt: (t.locale === "zh-CN" ? altZh(photo(src).alt) : photo(src).alt) })),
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
  const dishes = popularDishes(cats, sections, 8);
  const dishCount = sections.filter((x) => x.kind === "FOOD").reduce((n, x) => n + x.entries.length, 0);

  // The hotel's own photographs, once staff have uploaded some (the drawings never pose as a gallery here).
  // One of each part of the house in turn, so the wall is never eight beds in a row.
  const shown = c.gallery.filter((g) => !g.src.startsWith("/images/villa/") && !/\/(bathroom|shower|safe|towels)\b/.test(g.src) && g.src !== h.intro.insetImage.src && g.src !== h.intro.mainImage.src);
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

  const cheapest = rooms.length ? Math.min(...rooms.map((r) => r.net)) : 0;
  const fromPrice = cheapest ? formatTZS(cheapest) : null;

  const band = "relative py-12 sm:py-16 lg:py-24";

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

      <FilmHero labelledBy="hero-title" places={places}>
        <h1 id="hero-title" className="film-title text-[clamp(2.125rem,10.4vw,4rem)] lg:text-[clamp(3.25rem,5.6vw,6.25rem)]">
          <span className="block max-w-[9ch] text-balance">{f(h.hero.title)}</span>
          <span className="film-title-soft block">{f(h.hero.titleAccent)}</span>
        </h1>
        {fromPrice && <p className="mt-5 text-base font-semibold text-[#ffdca6] lg:mt-8 lg:text-xl">{t("From {price} a night", { price: fromPrice })}</p>}
        <p className="mt-1 text-[15px] text-white/85 lg:mt-1.5 lg:text-base">{t("Breakfast included, in {place}.", { place: settings.addressLine || settings.city })}</p>
        {bw.enabled ? (
          <>
            <BookingSheet label={h.hero.primaryCta.label || t("Check availability")} className="mt-3 lg:hidden" {...search} />
            <Link href="/book" className={cn(lineLink, "mt-6 max-lg:hidden")}><span className="inline-flex items-center gap-2.5">{t(h.hero.primaryCta.label || "Check availability")} <ArrowRight strokeWidth={1.6} aria-hidden="true" /></span></Link>
          </>
        ) : paused}
      </FilmHero>

      {bw.enabled && (
        <div data-tone="paper" className={cn(containers.page, "pt-12 text-pub-fg max-lg:hidden")}>
          <div id="availability" className="scroll-mt-header"><HeroBookingBar {...search} /></div>
        </div>
      )}

      <div data-tone="paper" className="text-pub-fg">
        <section aria-labelledby="house-title" className="relative pb-12 pt-16 sm:pb-16 sm:pt-24 lg:pb-24 lg:pt-32">
          <div className={containers.page}>
            <ScrollWords id="house-title" text={f(h.intro.title)} accent={f(h.intro.titleAccent)} className="max-w-[17ch] text-[clamp(1.75rem,7.6vw,3.75rem)] leading-[1.1] tracking-[-0.035em]" />
            <div className="mt-10 grid grid-cols-12 gap-3 sm:gap-5 lg:mt-16 lg:gap-8">
              <Drift by={26} className="col-span-7 lg:col-span-5">
                <MediaFrame src={h.intro.insetImage.src} alt={h.intro.insetImage.alt} ratio="4/5" focal="50% 60%" sizes="(min-width: 1024px) 30rem, 58vw" className={FRAME} />
              </Drift>
              <Drift by={-22} className="col-span-5 self-end lg:col-span-3">
                <MediaFrame src={h.intro.mainImage.src} alt={h.intro.mainImage.alt} ratio="3/4" focal="60% 50%" sizes="(min-width: 1024px) 18rem, 40vw" className={FRAME} />
              </Drift>
              <div className="col-span-12 mt-7 self-end lg:col-span-4 lg:mt-0 lg:pl-4">
                <p className={cn(typeScale.body, "text-pub-muted")}>{f(h.intro.paragraphs[1] ?? h.intro.paragraphs[0] ?? "")}</p>
                <dl className="mt-6 flex gap-8 sm:gap-12 lg:gap-8">
                  {[
                    { k: t("Rooms"), v: String(stats.rooms) },
                    { k: t("Check-in"), v: bw.checkInTime },
                    { k: t("Check-out"), v: bw.checkoutTime },
                  ].map((x) => (
                    <div key={x.k} className="flex flex-col-reverse">
                      <dt className="mt-1 text-[13px] text-pub-muted">{x.k}</dt>
                      <dd className="font-display text-[1.5rem] leading-none tabular-nums tracking-[-0.03em]">{x.v}</dd>
                    </div>
                  ))}
                </dl>
                <Actions className="mt-5"><TextLink href="/hotel">{t("About the hotel")}</TextLink></Actions>
              </div>
            </div>
          </div>
        </section>

        <section id="rooms" aria-labelledby="rooms-title" className={cn(band, "scroll-mt-header")}>
          <div className={containers.page}>
            <BlockHead id="rooms-title" title={t("Rooms")} href="/rooms" link={t("See all")} className="mb-5 lg:mb-8" />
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

        {/* Food sells itself with pictures: the row travels past while the page is scrolled. */}
        {dishes.length > 0 && (
          <section id="dining" aria-labelledby="dining-title" className={cn(band, "scroll-mt-header")}>
            <div className={containers.page}>
              <MovingRow label={t("Popular dishes")} intro={<BlockHead id="dining-title" title={t("Popular dishes")} href="/menu" link={t("Full menu")} />}>
                {dishes.map((d) => (
                  <li key={d.key} className="dish-card shrink-0">
                    <Link href={`/menu?item=${d.key}`} className={cn("group block rounded-[14px]", focusRing)}>
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-[14px] bg-pub-raised">
                        <Image src={d.image.src} alt={t(d.image.alt)} fill sizes="(min-width: 1024px) 20rem, 60vw" className="object-cover transition-transform duration-700 ease-pub group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                      </span>
                      <span className="mt-3 block font-display text-[1.0625rem] leading-tight tracking-[-0.02em]">{t(d.name)}</span>
                      <span className="mt-1 block text-sm tabular-nums text-pub-muted">{d.from ? t("From {price}", { price: formatTZS(d.price) }) : formatTZS(d.price)}</span>
                    </Link>
                  </li>
                ))}
                <li className="dish-card shrink-0">
                  <Link href="/menu" className={cn("group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-[14px] p-5 text-white", focusRing)}>
                    <Image src="/images/hotel/restaurant.webp" alt="" fill sizes="(min-width: 1024px) 20rem, 60vw" className="object-cover transition-transform duration-700 ease-pub group-hover:scale-[1.05] motion-reduce:transition-none" />
                    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(7_12_28/0.9),rgb(7_12_28/0.35))]" />
                    <span className="relative font-display text-[1.25rem] leading-tight tracking-[-0.025em]">{dishCount > 0 ? t("See all {n} dishes", { n: dishCount }) : t("Explore the menu")}</span>
                    <ArrowRight aria-hidden="true" className="relative mt-3 size-5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" strokeWidth={1.6} />
                  </Link>
                </li>
              </MovingRow>
            </div>
          </section>
        )}

        <section aria-labelledby="stay-title" className={band}>
          <div className={cn(containers.page, "lg:grid lg:grid-cols-12 lg:gap-16")}>
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-[calc(var(--pub-header-h)+3rem)]">
                <Heading id="stay-title" className="max-w-[16ch]">{h.experience.title}</Heading>
                <p className={cn(typeScale.body, "mt-3 max-w-sm text-pub-muted")}>{h.experience.intro}</p>
                <MediaFrame src="/images/hotel/amber-view.webp" alt={alt(photo("/images/hotel/amber-view.webp").alt)} ratio="4/3" sizes="28rem" className={cn(FRAME, "mt-8 max-lg:hidden")} />
              </div>
            </div>
            <StepLine className="mt-7 lg:col-span-7 lg:mt-0">
              {h.experience.features.map((x, i) => (
                <li key={x.title} className="relative pl-8 sm:pl-12">
                  <span aria-hidden="true" className="absolute left-0 top-1/2 size-[15px] -translate-y-1/2 rounded-full border-[4px] border-pub-eyebrow bg-[var(--pub-paper)]" />
                  <Reveal className="flex items-center gap-4 rounded-[14px] border border-pub-line bg-pub-raised p-3 sm:gap-6 sm:p-4">
                    <span className="relative block size-[5.25rem] shrink-0 overflow-hidden rounded-[10px] sm:size-32">
                      <Image src={`/images/hotel/${STEP_PHOTOS[i % STEP_PHOTOS.length]}.webp`} alt="" fill sizes="8rem" className="object-cover" />
                    </span>
                    <span className="min-w-0 pr-1">
                      <h3 className={typeScale.item}>{x.title}</h3>
                      <p className="mt-1 text-sm leading-snug text-pub-muted sm:mt-2 sm:text-[15px] sm:leading-relaxed">{f(x.body)}</p>
                    </span>
                  </Reveal>
                </li>
              ))}
            </StepLine>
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
              <BlockHead id="gallery-title" title={t("Gallery")} href="/gallery" link={t("See all")} className="mb-5 lg:mb-8" />
              <Mosaic images={photos} label={t("Photographs of the hotel")} />
            </div>
          </section>
        )}

        <section aria-labelledby="location-title" className={band}>
          <div className={containers.page}>
            <div data-tone="night" className={cn(FRAME, "relative isolate flex min-h-[27rem] flex-col justify-end text-pub-fg lg:min-h-[32rem]")}>
              <MediaFrame src={ILLUSTRATIVE.darCityAerial.src} alt={alt(ILLUSTRATIVE.darCityAerial.alt)} ratio="fill" parallax={6} sizes="(min-width: 1280px) 73rem, 100vw" />
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgb(7_12_28/0.94)_0%,rgb(7_12_28/0.66)_42%,rgb(7_12_28/0.05)_80%)]" />
              <div className="relative p-5 sm:p-10 lg:p-14">
                <Heading id="location-title" className="max-w-[16ch]">{f(h.location.title)}</Heading>
                <p className={cn(typeScale.body, "mt-3 max-w-[30rem] text-white/80")}>{f(h.arrival.body)}</p>
                <Actions className="mt-5">
                  <LinkButton href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer">
                    {t("Directions")}<span className="sr-only"> {t("(opens Google Maps in a new tab)")}</span>
                  </LinkButton>
                  <TextLink href={h.arrival.cta.href}>{h.arrival.cta.label}</TextLink>
                </Actions>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* The last word, on the sky itself. */}
      <section aria-labelledby="cta-title" data-tone="paper" className="px-5 pb-20 pt-10 text-center text-pub-fg sm:pb-28 sm:pt-16 lg:pb-36">
        <Reveal className="flex flex-col items-center">
          <Heading id="cta-title" className="text-[clamp(1.875rem,1.4rem+2.6vw,3.5rem)]">{h.cta.title} {h.cta.titleAccent}</Heading>
          <p className={cn(typeScale.body, "mt-3 max-w-[24rem] text-pub-muted")}>{f(h.cta.body)}</p>
          <LinkButton href="/book" size="lg" className="mt-6">{t("Book your stay")}</LinkButton>
        </Reveal>
      </section>
    </>
  );
}
