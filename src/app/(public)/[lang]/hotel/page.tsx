import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { bookingWindow, parseImages, publicStats } from "@/server/services/public-booking";
import { publicMeetingRoom } from "@/server/services/booking-requests";
import { transportServices } from "@/server/services/transport";
import { getSiteContent } from "@/server/services/site-content";
import { formatTZS } from "@/lib/format";
import { isFromPrice } from "@/lib/transport-meta";
import { cn } from "@/lib/utils";
import { contentVars } from "@/components/public/contact";
import { fill, ILLUSTRATIVE, photo, portraitFor } from "@/components/public/content";
import {
  Accent,
  Actions,
  Display,
  Eyebrow,
    Heading,
      LinkButton,
      MediaFrame,
  Rail,
  Reveal,
  Section,
  SectionIntro,
  TextLink,
  rhythm,
  typeScale,
} from "@/components/public/kit";
import { ClosingBand } from "@/components/public/closing-band";
import { PageHero } from "@/components/public/page-hero";
import { ExperienceTile } from "@/components/public/services/experience-tile";
import { ServiceMatrix } from "@/components/public/services/service-matrix";
import { altZh } from "@/components/public/content.zh-CN";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/hotel">): Promise<Metadata> {
  await pageLocale(params);
  const [c, t] = await Promise.all([getSiteContent(), getT()]);
  const img = c.pages.hotel.image;
  return {
    title: t("The hotel & services"),
    description: t("About The Grand Villa Hotel in Makumbusho, Dar es Salaam: {services}.", { services: c.services.map((s) => s.name.toLowerCase()).join(t(", ")) }),
    alternates: { canonical: "/hotel" },
    openGraph: { images: [{ url: img.src, alt: img.alt }] },
  };
}

/** Service codes (Staff → Website → Services, or the defaults) that have a page of their own. */
const SERVICE_PAGES: Record<string, string> = {
  restaurant: "/restaurant",
  breakfast: "/restaurant",
  bar: "/bar",
  roomservice: "/menu",
  meeting: "/meeting-room",
  meetingroom: "/meeting-room",
  transfer: "/transport",
  airporttransfer: "/transport",
  hoteltransport: "/transport",
  reception: "/contact",
  reception24h: "/contact",
};
const codeOf = (key: string) => key.toLowerCase().replace(/[^a-z0-9]/g, "");

/** About the hotel: its story and facts, what to enjoy here (#experiences) and its services (#services, from Staff → Website). Meetings and transport show only while they are offered. */
export default async function HotelPage({ params }: PageProps<"/[lang]/hotel">) {
  await pageLocale(params);
  const t = await getT();
  // Photos from the library keep their description in the visitor's language.
  const alt = (a: string) => (t.locale === "zh-CN" ? altZh(a) : a);
  const [settings, stats, c, meeting, transport] = await Promise.all([
    getSettings(),
    publicStats(),
    getSiteContent(),
    publicMeetingRoom(),
    transportServices({ publicOnly: true }),
  ]);
  const p = c.pages.hotel;
  const w = bookingWindow(settings);
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm, rooms: stats.rooms, roomTypes: stats.roomTypes }));
  const service = (...codes: string[]) => c.services.find((s) => codes.includes(codeOf(s.key)));

// The house in facts: only real figures (rooms and types from the database, times from settings).
  const facts = [
    stats.rooms > 0 && { label: t("Rooms"), value: String(stats.rooms) },
    { label: t("Check-in"), value: t("From {time}", { time: w.checkInTime }) },
    { label: t("Check-out"), value: t("By {time}", { time: w.checkoutTime }) },
    c.facts.airportKm > 0 && { label: t("Airport"), value: f(t("About {airportKm} km")) },
    settings.receptionHours && { label: t("Reception"), value: t(settings.receptionHours) },
  ].filter((x): x is { label: string; value: string } => Boolean(x));
  const gate = photo("/images/hotel/entrance.webp");

  // The Meeting Room: its own first photo from the database, else the hotel's boardroom photograph.
  const meetingPhoto = (meeting ? parseImages(meeting.images)[0] : undefined) ?? "/images/villa/meeting.webp";
  const pickup = transport.find((x) => x.type === "AIRPORT_PICKUP");
  const roomService = photo("/images/hotel/blue-bed.webp");
  const experiences = [
    {
      href: "/bar",
      image: { ...ILLUSTRATIVE.barPour, alt: alt(ILLUSTRATIVE.barPour.alt) },
      title: t("The bar"),
      body: t("{title} {accent}.", { title: c.home.bar.title, accent: c.home.bar.titleAccent }),
      cta: t("Visit the bar"),
    },
    {
      href: "/menu",
      image: { src: roomService.src, alt: alt(roomService.alt) },
      title: t("Room service"),
      body: f(service("roomservice")?.description || t("Food and drinks brought to your room.")),
      cta: t("Explore the menu"),
      focal: "40% 50%",
    },
    ...(meeting ? [{
      href: "/meeting-room",
      image: { src: meetingPhoto, alt: t("{name} at {hotel}", { name: meeting?.name != null ? t(meeting.name) : t("Meeting Room"), hotel: settings.hotelName }) },
      title: meeting?.name != null ? t(meeting.name) : c.pages.meeting.fallbackName,
      body: f(c.pages.meeting.fallbackDescription),
      fact: meeting ? t("Up to {n} people · {price}", { n: meeting.maxAdults, price: formatTZS(meeting.baseRate) }) : undefined,
      cta: t("Book the Meeting Room"),
    }] : []),
    ...(transport.length ? [{
      href: "/transport",
      image: { ...ILLUSTRATIVE.darCoastAerial, alt: alt(ILLUSTRATIVE.darCoastAerial.alt) },
      title: t("Airport pickup"),
      body: f(service("transfer", "airporttransfer")?.description || t("Ask us for a driver when you book.")),
      fact: pickup ? (isFromPrice(pickup.type, pickup.options.length) ? t("From {price}", { price: formatTZS(pickup.price) }) : formatTZS(pickup.price)) : undefined,
      cta: t("Request airport pickup"),
    }] : []),
  ];

  return (
    <>
      <PageHero
        kicker={p.kicker}
        title={p.title}
        image={p.image.src}
        imageAlt={p.image.alt}
        mobileImage={portraitFor(p.image.src)}
        focal="50% 40%"
        id="hotel-title"
        intro={<p>{f(p.intro)}</p>}
      >
        <Actions className="mt-7 sm:mt-8">
          <LinkButton href="/book" icon="arrow">{t("Book your stay")}</LinkButton>
          <TextLink href="#about">{t("Discover the hotel")}</TextLink>
        </Actions>
      </PageHero>

      {/* 01 · The story beside the entrance, drawn then built, with the facts as its title block. */}
      <Section
        id="about"
        labelledBy="about-title"
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-10">
          <Reveal className="min-w-0 lg:col-span-4 lg:pt-2">
            <Eyebrow>{p.aboutKicker}</Eyebrow>
            <Heading id="about-title" className={rhythm.afterEyebrow}>
              {p.aboutTitle}
            </Heading>
            <div className={cn(rhythm.afterHeading, "space-y-4")}>
              {p.about.map((para, i) => (
                <p key={i} className={i === 0 ? cn(typeScale.lede, "text-pub-fg") : cn(typeScale.body, "text-pub-muted")}>
                  {f(para)}
                </p>
              ))}
            </div>
            <Actions className={rhythm.beforeActions}>
              <TextLink href="/gallery">{t("See the gallery")}</TextLink>
            </Actions>
          </Reveal>

          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <MediaFrame src={gate.src} alt={alt(gate.alt)} ratio="3/2" rounded="soft" sizes="(min-width: 1024px) 56vw, 100vw" />
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-pub-line pt-5">
              {facts.map((x) => (
                <div key={x.label}>
                  <dt className="text-sm text-pub-muted">{x.label}</dt>
                  <dd className="mt-1 font-display text-xl">{x.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {p.images.length > 0 && (
          <Reveal className="mt-14 sm:mt-16 lg:mt-24">
            <Rail label={t("Inside the hotel")} size="md" desktop={p.images.length <= 4 ? "grid" : "rail"} cols={p.images.length === 4 ? 4 : 3}>
              {p.images.map((img) => (
                <figure key={img.src} className="min-w-0">
                  <MediaFrame src={img.src} alt={img.alt} ratio="4/5" zoom reveal="left" sizes="(min-width: 1024px) 24vw, (min-width: 640px) 44vw, 76vw" />
                  <figcaption className="mt-3 text-sm leading-snug text-pub-muted">{img.alt}</figcaption>
                </figure>
              ))}
            </Rail>
          </Reveal>
        )}
      </Section>

      {/* 02 · Experiences: the restaurant in glass over its photo, the rest in a rail, then the offer as a slow band. */}
      <Section
        id="experiences"
        tone="night"
        glow="sky"
        labelledBy="experiences-title"
        className="pb-12 sm:pb-14 lg:pb-16"
      >
        <Reveal>
          <SectionIntro
            align="split"
            id="experiences-title"
            title={t.rich("More than <accent>a room</accent>", { accent: (chunks) => <Accent>{chunks}</Accent> })}
            lede={t("Dinner in our restaurant, a drink at the bar and the whole menu brought to your room.")}
          />
        </Reveal>
        <Reveal className={rhythm.afterIntro}>
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <MediaFrame src={ILLUSTRATIVE.restaurantWarm.src} alt={alt(ILLUSTRATIVE.restaurantWarm.alt)} ratio="3/2" rounded="soft" className="lg:col-span-7" sizes="(min-width: 1024px) 56vw, 100vw" />
            <div className="lg:col-span-5">
              <Heading as="h3" size="feature" id="dining-title">{c.pages.restaurant.title}</Heading>
              <p className={cn(typeScale.body, "mt-4 text-pub-muted")}>{f(c.home.restaurant.body)}</p>
              <Actions className="mt-7">
                <LinkButton href="/menu">{t("Explore the menu")}</LinkButton>
                <TextLink href="/restaurant">{t("The restaurant")}</TextLink>
              </Actions>
            </div>
          </div>
        </Reveal>
        <Reveal className="mt-14 sm:mt-16 lg:mt-20">
          <Rail label={t("More experiences")} size="md" desktop="grid" cols={experiences.length >= 4 ? 4 : experiences.length === 3 ? 3 : 2}>
            {experiences.map((x) => (
              <ExperienceTile key={x.href} {...x} />
            ))}
          </Rail>
        </Reveal>
      </Section>

      {/* 03 · Services: the full list from Staff → Website → Services, as a drafting-sheet index. */}
      <Section
        id="services"
        tone="deep"
        pattern="grid"
        labelledBy="services-title"
      >
        <Reveal>
          <SectionIntro
            align="split"
            id="services-title"
            title={p.servicesTitle}
            lede={t("The everyday things that make a stay easy — and where to find them.")}
          />
        </Reveal>
        <Reveal className={rhythm.afterIntro}>
          <ServiceMatrix
            items={c.services.map((s) => ({
              icon: s.icon,
              title: s.name,
              body: s.description ? f(s.description) : undefined,
              href: SERVICE_PAGES[codeOf(s.key)],
            }))}
          />
        </Reveal>
      </Section>

      {/* What next: the closing moment over the hotel's own facade. */}
      <ClosingBand image="/images/hotel/lounge-bed.webp" focal="50% 60%" labelledBy="hotel-cta">
        <Eyebrow>{t("Book direct")}</Eyebrow>
        <Display as="h2" id="hotel-cta" className={cn(rhythm.afterEyebrow, "max-w-2xl")}>
          {t.rich("Your room <accent>is waiting.</accent>", { accent: (chunks) => <Accent>{chunks}</Accent> })}
        </Display>
        <p className={cn(typeScale.lede, "mt-5 max-w-md text-pub-muted")}>{t("Choose your dates to see live prices for every room type.")}</p>
        <Actions className={rhythm.beforeActions}>
          <LinkButton href="/book" icon="arrow">{t("Check availability")}</LinkButton>
          <TextLink href="/rooms">{t("Explore rooms")}</TextLink>
        </Actions>
      </ClosingBand>
    </>
  );
}
