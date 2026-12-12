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
import { fill, ILLUSTRATIVE } from "@/components/public/content";
import { HotelJsonLd } from "@/components/public/hotel-jsonld";
import { MAP_LINK_URL } from "@/components/public/site-config";
import {
  Accent, Actions, Display, Heading, InfoList, Lede, LinkButton, MediaFrame, Reveal, Section, SectionIntro, TextLink, containers, focusRing,
  measure, rhythm, typeScale,
} from "@/components/public/kit";
import { BookingSheet, HeroBookingBar } from "@/components/public/cinema/booking-bar";
import { GalleryRail } from "@/components/public/cinema/gallery-rail";
import { VillaHero } from "@/components/public/cinema/hero";
import { ClosingBand } from "@/components/public/closing-band";
import { buildMenuSections, kitchenDishes } from "@/components/public/dining/menu-data";
import { RoomRows, type HomeRoom } from "@/components/public/home/room-rows";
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
 * Home: the house under its arch with the booking bar, the two kinds of room, the kitchen, how a stay works, where the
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
  const photos = c.gallery.filter((g) => !g.src.startsWith("/images/villa/")).slice(0, 8).map((g) => ({ src: g.src, alt: g.alt, width: g.width ?? 1920, height: g.height ?? 1280 }));
  const meetingPhoto = (meeting ? parseImages(meeting.images)[0] : undefined) ?? ILLUSTRATIVE.meetingRoom.src;
  const door = h.hero.slides[0] ?? { ...h.hero.image, caption: settings.hotelName };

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

      <VillaHero
        labelledBy="hero-title"
        picture={door}
        footer={
          bw.enabled ? (
            <div id="availability" className={cn(containers.wide, "hidden scroll-mt-header pb-14 lg:block")}>
              <HeroBookingBar {...search} />
            </div>
          ) : undefined
        }
      >
        <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{c.facts.locationLine}</p>
        <Display id="hero-title" className="mt-4">
          {f(h.hero.title)} {f(h.hero.titleAccent)}
        </Display>
        <Lede className="mt-5">{f(h.hero.intro)}</Lede>
        {bw.enabled ? (
          <Actions className="mt-7">
            <BookingSheet label={h.hero.primaryCta.label || t("Check availability")} className="lg:hidden" {...search} />
            <TextLink href="#rooms">{h.hero.secondaryCta.label || t("Explore rooms")}</TextLink>
          </Actions>
        ) : (
          paused
        )}
        {bw.enabled && tonight.fromNet !== null && tonight.totalFree > 0 && (
          <p className="mt-5 text-sm text-pub-muted">
            {t.rich("Tonight from <price>{amount}</price>", { price: (chunks) => <span className="font-semibold text-pub-fg">{chunks}</span> }, { amount: formatTZS(tonight.fromNet) })}
          </p>
        )}
      </VillaHero>

      <Section tone="deep" id="rooms" labelledBy="rooms-title">
        <SectionIntro align="split" title={h.rooms.title} id="rooms-title" lede={f(h.rooms.intro)} actions={<TextLink href="/rooms">{t("Compare all rooms")}</TextLink>} />
        <div className={rhythm.afterIntro}>
          {rooms.length > 0 ? (
            <RoomRows rooms={rooms} />
          ) : (
            <>
              <Lede>{t("Room information is being updated — please contact us to book.")}</Lede>
              <Actions className="mt-5">
                <TextLink href="/contact?subject=booking">{t("Contact the front desk")}</TextLink>
              </Actions>
            </>
          )}
        </div>
      </Section>

      <Section tone="paper" id="dining" labelledBy="dining-title">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <Heading id="dining-title">
              {h.restaurant.title} <Accent>{h.restaurant.titleAccent}</Accent>
            </Heading>
            <p className={cn(typeScale.body, measure.body, rhythm.afterHeading, "text-pub-muted")}>{f(h.restaurant.body)}</p>
            <ul className="mt-7 border-t border-pub-line">
              {dishes.map((d) => (
                <li key={d.key} className="border-b border-pub-line">
                  <Link href={`/menu?item=${d.key}`} className={cn("flex min-h-12 items-baseline justify-between gap-5 py-3 transition-colors duration-200 hover:text-pub-eyebrow", focusRing)}>
                    <span className={typeScale.item}>{t(d.name)}</span>
                    <span className="shrink-0 text-sm tabular-nums text-pub-muted">{d.from ? t("From {price}", { price: formatTZS(d.price) }) : formatTZS(d.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Actions className={rhythm.beforeActions}>
              <LinkButton href="/menu">{dishCount > 0 ? t("See all {n} dishes", { n: dishCount }) : t("Explore the menu")}</LinkButton>
              <TextLink href={h.bar.cta.href}>{h.bar.cta.label}</TextLink>
            </Actions>
          </div>
          {dishes.length >= 3 && (
            <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 lg:col-span-7">
              <MediaFrame src={dishes[0].image.src} alt={t(dishes[0].name)} illustrative={false} ratio="16/10" rounded="soft" sizes="(min-width: 1024px) 55vw, 100vw" className="col-span-2" />
              {dishes.slice(1, 3).map((d) => (
                <MediaFrame key={d.key} src={d.image.src} alt={t(d.name)} illustrative={false} ratio="1/1" ratioLg="5/4" rounded="soft" sizes="(min-width: 1024px) 28vw, 50vw" />
              ))}
            </div>
          )}
        </div>
      </Section>

      <Section tone="night" labelledBy="stay-title">
        <SectionIntro align="split" title={h.experience.title} id="stay-title" lede={h.experience.intro} />
        <ol className={cn(rhythm.afterIntro, "grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4")}>
          {h.experience.features.map((x) => (
            <li key={x.title} className="border-t border-pub-line pt-5">
              <h3 className={typeScale.item}>{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-pub-muted">{f(x.body)}</p>
            </li>
          ))}
        </ol>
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
        <Section tone="deep" labelledBy="gallery-title">
          <SectionIntro align="split" title={h.gallery.title} id="gallery-title" actions={<TextLink href="/gallery">{t("Open the gallery")}</TextLink>} />
          <div className={rhythm.afterIntro}>
            <GalleryRail images={photos} label={t("Photographs of the hotel")} />
          </div>
        </Section>
      )}

      <Section tone="paper" labelledBy="location-title">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <MediaFrame src={ILLUSTRATIVE.darCityAerial.src} alt={alt(ILLUSTRATIVE.darCityAerial.alt)} ratio="16/10" rounded="soft" className="lg:order-2 lg:col-span-7" sizes="(min-width: 1024px) 55vw, 100vw" />
          <Reveal className="min-w-0 lg:col-span-5">
            <Heading id="location-title">{f(h.location.title)}</Heading>
            {h.location.points.map((p) => (
              <p key={p.title} className={cn(typeScale.body, measure.body, rhythm.afterHeading, "text-pub-muted")}>{f(p.body)}</p>
            ))}
            <h3 className={cn(typeScale.item, "mt-7")}>{h.arrival.title}</h3>
            <p className={cn(typeScale.body, measure.body, "mt-2 text-pub-muted")}>{f(h.arrival.body)}</p>
            <Actions className={rhythm.beforeActions}>
              <LinkButton href={MAP_LINK_URL} variant="secondary" target="_blank" rel="noopener noreferrer">
                {t("Directions")}<span className="sr-only"> {t("(opens Google Maps in a new tab)")}</span>
              </LinkButton>
              <TextLink href={h.arrival.cta.href}>{h.arrival.cta.label}</TextLink>
            </Actions>
          </Reveal>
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
