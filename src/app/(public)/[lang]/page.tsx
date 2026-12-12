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
  Accent, Actions, Display, Heading, InfoList, Lede, LinkButton, MediaFrame, Reveal, Section, SectionIntro, TextLink, containers, focusRing,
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
        <p className="mt-4 max-w-[30rem] text-[15px] leading-relaxed text-white/85 max-sm:line-clamp-3 sm:mt-6 sm:text-lg">{f(h.hero.intro)}</p>
        {bw.enabled ? <BookingSheet label={h.hero.primaryCta.label || t("Check availability")} className="mt-5 lg:hidden" {...search} /> : paused}
      </FilmHero>

      <Section tone="paper" width="bleed" space="none" labelledBy="house-title">
        <div className="grid lg:grid-cols-12 lg:items-end">
          <div className="px-4 pb-10 pt-16 sm:px-8 sm:pt-24 lg:col-span-7 lg:px-12 lg:pb-20 lg:pt-36 min-[100rem]:pl-[calc((100vw-100rem)/2+3rem)]">
            <Heading id="house-title" className="max-w-[18ch]">{f(h.intro.title)} {f(h.intro.titleAccent)}</Heading>
            <div className="mt-8 grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:mt-14">
              {h.intro.paragraphs.map((p) => <p key={p} className={cn(typeScale.body, "text-pub-muted")}>{f(p)}</p>)}
            </div>
            <Actions className={rhythm.beforeActions}><TextLink href="/hotel">{t("About the hotel")}</TextLink></Actions>
          </div>
          <MediaFrame src={h.intro.insetImage.src} alt={h.intro.insetImage.alt} ratio="4/5" ratioSm="16/10" ratioLg="4/5" focal="50% 70%" sizes="(min-width: 1024px) 42vw, 100vw" parallax={5} className="lg:col-span-5" />
        </div>
        <MediaFrame src={h.intro.mainImage.src} alt={h.intro.mainImage.alt} ratio="4/3" ratioSm="2/1" ratioLg="21/9" focal="50% 60%" sizes="100vw" parallax={5} />
      </Section>

      <section id="rooms" aria-labelledby="rooms-title" className="relative scroll-mt-0">
        <div data-tone="night" className="bg-night text-pub-fg">
          <div className={cn(containers.wide, "grid gap-5 py-14 lg:grid-cols-12 lg:items-end lg:py-24")}>
            <Heading id="rooms-title" className="lg:col-span-8">{h.rooms.title}</Heading>
            <div className="lg:col-span-4">
              <Lede>{f(h.rooms.intro)}</Lede>
              <TextLink href="/rooms" className="mt-2">{t("Compare all rooms")}</TextLink>
            </div>
          </div>
        </div>
        {rooms.length > 0 ? (
          <RoomStages rooms={rooms} />
        ) : (
          <div className={cn(containers.wide, "py-16")}>
            <Lede>{t("Room information is being updated — please contact us to book.")}</Lede>
            <Actions className="mt-5">
              <TextLink href="/contact?subject=booking">{t("Contact the front desk")}</TextLink>
            </Actions>
          </div>
        )}
      </section>

      {/* The kitchen, on the deep red of its own walls. */}
      <section id="dining" aria-labelledby="dining-title" data-tone="night" className="relative isolate overflow-hidden bg-[#4a0f1e] text-pub-fg">
        <div className={cn(containers.wide, "grid gap-10 py-16 sm:py-20 lg:min-h-svh lg:grid-cols-12 lg:content-center lg:gap-12 lg:py-28")}>
          <div className="relative z-10 min-w-0 lg:col-span-7">
            <h2 id="dining-title" className={typeScale.title}>{h.restaurant.title} {h.restaurant.titleAccent}</h2>
            <p className={cn(typeScale.lede, "mt-5 max-w-[30rem] text-white/85")}>{f(h.restaurant.body)}</p>
          </div>
          <Cutout src="/images/cut/plate.webp" width={1500} height={1242} sizes="(min-width: 1024px) 58vw, 110vw" drift={4} className="plate -mx-6 sm:-mr-24 lg:absolute lg:-right-6 lg:bottom-0 lg:mx-0 lg:w-[min(54vw,64rem)]" />
          <div className="relative z-10 min-w-0 lg:col-span-5 lg:col-start-1">
            <ul className="border-t border-white/25">
              {dishes.map((d) => (
                <li key={d.key} className="border-b border-white/25">
                  <Link href={`/menu?item=${d.key}`} className={cn("flex min-h-14 items-baseline justify-between gap-5 py-3.5 transition-colors duration-200 hover:text-pub-eyebrow", focusRing)}>
                    <span className={typeScale.item}>{t(d.name)}</span>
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
        </div>
      </section>

      <Section tone="deep" width="bleed" space="none" labelledBy="stay-title">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-[22rem] sm:min-h-[30rem] lg:col-span-5">
            <MediaFrame src="/images/hotel/amber-view.webp" alt={alt(photo("/images/hotel/amber-view.webp").alt)} ratio="fill" sizes="(min-width: 1024px) 42vw, 100vw" parallax={5} />
          </div>
          <div className="px-4 py-14 sm:px-8 sm:py-20 lg:col-span-7 lg:py-28 lg:pl-20 lg:pr-12">
            <Heading id="stay-title" className="max-w-[16ch]">{h.experience.title}</Heading>
            <p className={cn(typeScale.lede, "mt-4 text-pub-muted")}>{h.experience.intro}</p>
            <ol className="mt-10 lg:mt-16">
              {h.experience.features.map((x, i) => (
                <li key={x.title} className="grid grid-cols-[2.75rem_1fr] gap-x-2 border-t border-pub-line py-5 sm:grid-cols-[4rem_1fr_1.1fr] sm:gap-x-6 lg:py-7">
                  <span aria-hidden="true" className="font-display text-xl tabular-nums leading-tight text-pub-eyebrow">{i + 1}</span>
                  <h3 className={typeScale.subheading}>{x.title}</h3>
                  <p className="col-start-2 mt-1.5 text-[15px] leading-relaxed text-pub-muted sm:col-start-3 sm:mt-0">{f(x.body)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {meeting && (
        <Section tone="deep" labelledBy="meeting-title">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <MediaFrame src={meetingPhoto} alt={t("The Meeting Room at {hotel}", { hotel: settings.hotelName })} ratio="4/3" rounded="soft" className="lg:col-span-6" />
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
        </Section>
      )}

      {photos.length > 2 && (
        <section data-tone="night" aria-labelledby="gallery-title" className="bg-night text-pub-fg">
          <div className={cn(containers.wide, "flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-8 pt-16 lg:pb-12 lg:pt-28")}>
            <Heading id="gallery-title">{h.gallery.title}</Heading>
            <TextLink href="/gallery">{t("Open the gallery")}</TextLink>
          </div>
          <Mosaic images={photos} label={t("Photographs of the hotel")} />
        </section>
      )}

      <Section tone="paper" width="bleed" space="none" labelledBy="location-title">
        <div className="grid lg:grid-cols-12">
          <div className="px-4 py-14 sm:px-8 sm:py-20 lg:col-span-6 lg:px-12 lg:py-32 min-[100rem]:pl-[calc((100vw-100rem)/2+3rem)]">
            <Heading id="location-title" className="max-w-[14ch]">{f(h.location.title)}</Heading>
            {h.location.points.map((p) => (
              <p key={p.title} className={cn(typeScale.lede, measure.body, rhythm.afterHeading, "text-pub-muted")}>{f(p.body)}</p>
            ))}
            <div className="mt-10 max-w-[34rem] border-t border-pub-line pt-6 lg:mt-16">
              <h3 className={typeScale.subheading}>{h.arrival.title}</h3>
              <p className={cn(typeScale.body, "mt-2 text-pub-muted")}>{f(h.arrival.body)}</p>
            </div>
            <Actions className={rhythm.beforeActions}>
              <LinkButton href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer">
                {t("Directions")}<span className="sr-only"> {t("(opens Google Maps in a new tab)")}</span>
              </LinkButton>
              <TextLink href={h.arrival.cta.href}>{h.arrival.cta.label}</TextLink>
            </Actions>
          </div>
          <div className="relative min-h-[24rem] sm:min-h-[32rem] lg:col-span-6">
            <MediaFrame src={ILLUSTRATIVE.darCityAerial.src} alt={alt(ILLUSTRATIVE.darCityAerial.alt)} ratio="fill" sizes="(min-width: 1024px) 50vw, 100vw" parallax={5} />
          </div>
        </div>
      </Section>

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
