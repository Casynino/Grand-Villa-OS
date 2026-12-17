import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { bookingWindow, publicStats } from "@/server/services/public-booking";
import { getSiteContent } from "@/server/services/site-content";
import { cn } from "@/lib/utils";
import { contentVars } from "@/components/public/contact";
import { fill, photo } from "@/components/public/content";
import { altZh } from "@/components/public/content.zh-CN";
import { Mosaic } from "@/components/public/home/mosaic";
import { HouseTour } from "@/components/public/house-tour";
import { Actions, LinkButton, MediaFrame, TextLink, containers, typeScale } from "@/components/public/kit";
import { PageEnd, PageTop } from "@/components/public/page-top";
import { MAP_LINK_URL } from "@/components/public/site-config";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/hotel">): Promise<Metadata> {
  await pageLocale(params);
  const [c, t] = await Promise.all([getSiteContent(), getT()]);
  const img = c.pages.hotel.image;
  return {
    title: t("About the hotel"),
    description: t("About The Grand Villa Hotel in Makumbusho, Dar es Salaam: {services}.", { services: c.services.map((s) => s.name.toLowerCase()).join(t(", ")) }),
    alternates: { canonical: "/hotel" },
    openGraph: { images: [{ url: img.src, alt: img.alt }] },
  };
}

/** About the hotel and nothing else: the house from outside, its story and facts, a walk through it part by part, its photographs, and where it stands. */
export default async function HotelPage({ params }: PageProps<"/[lang]/hotel">) {
  await pageLocale(params);
  const t = await getT();
  const [settings, stats, c] = await Promise.all([getSettings(), publicStats(), getSiteContent()]);
  const p = c.pages.hotel;
  const w = bookingWindow(settings);
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm, rooms: stats.rooms, roomTypes: stats.roomTypes }));
  const shot = (name: string) => { const x = photo(`/images/hotel/${name}.webp`); return { src: x.src, alt: t.locale === "zh-CN" ? altZh(x.alt) : x.alt }; };
  // Only real figures: rooms and kinds from the database, times from Settings.
  const facts = [
    stats.rooms > 0 && { label: t("Rooms"), value: String(stats.rooms) },
    stats.roomTypes > 0 && { label: t("Kinds of room"), value: String(stats.roomTypes) },
    { label: t("Check-in"), value: w.checkInTime },
    { label: t("Check-out"), value: w.checkoutTime },
  ].filter((x): x is { label: string; value: string } => Boolean(x));
  const stops = [
    { key: "reception", name: t("Reception"), line: t("The first face you meet. Check-in, your key and anything you need to ask."), href: "/contact", cta: t("Contact the hotel"), photos: [shot("reception"), shot("reception-hall"), shot("entrance")] },
    { key: "rooms", name: t("The rooms"), line: f(c.pages.rooms.intro), href: "/rooms", cta: t("See the rooms"), photos: [shot("blue-bed"), shot("amber-desk"), shot("lounge-bed")] },
    { key: "restaurant", name: t("The restaurant"), line: f(c.home.restaurant.body), href: "/restaurant", cta: t("Explore the menu"), photos: [shot("restaurant-buffet"), shot("table-set"), shot("restaurant-corner")] },
    { key: "bar", name: t("The bar"), line: f(c.home.bar.body), href: "/bar", cta: t("Visit the bar"), photos: [shot("bar-counter"), shot("drink-orange"), shot("drink-blue")] },
    { key: "outside", name: t("Outside"), line: t("Palms by the gate and free parking for guests."), href: "/gallery", cta: t("See the gallery"), photos: [shot("palm-front"), shot("palms"), shot("building")] },
  ];
  // Close-up photographs the walk does not show; only those still in the gallery (Staff → Website).
  const more = ["amber-view", "tea-tray", "blue-pillows", "amber-kettle", "towels", "plate", "blue-desk-detail", "palms"]
    .flatMap((n) => c.gallery.filter((g) => g.src === `/images/hotel/${n}.webp`)).slice(0, 4)
    .map((g) => ({ src: g.src, alt: g.alt, width: g.width ?? 1920, height: g.height ?? 1280 }));
  const band = cn(containers.page, "pt-16 text-pub-fg sm:pt-20 lg:pt-32");

  return (
    <div data-tone="paper">
      <PageTop id="hotel-title" title={p.title} />
      <div className={cn(containers.page, "grid gap-3 sm:grid-cols-[2fr_1fr] lg:gap-4")}>
        <MediaFrame src={p.image.src} alt={p.image.alt} ratio="4/3" ratioSm="auto" preload focal="50% 45%" sizes="(min-width: 640px) 48rem, 100vw" className="overflow-hidden rounded-[16px] sm:h-[22rem] lg:h-[32rem]" />
        <MediaFrame {...shot("street")} ratio="4/3" ratioSm="auto" focal="62% 50%" sizes="24rem" className="overflow-hidden rounded-[16px] max-sm:hidden sm:h-[22rem] lg:h-[32rem]" />
      </div>

      <section id="about" aria-labelledby="about-title" className={cn(containers.page, "scroll-mt-header pt-10 text-pub-fg lg:pt-16")}>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
          <h2 id="about-title" className={cn(typeScale.heading, "lg:col-span-5")}>{p.aboutTitle}</h2>
          <div className="space-y-4 lg:col-span-6 lg:col-start-7">
            {[p.intro, ...p.about].map((x, i) => <p key={i} className={i ? cn(typeScale.body, "text-pub-muted") : typeScale.lede}>{f(x)}</p>)}
          </div>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-y-7 border-t border-pub-line pt-8 sm:grid-cols-4 lg:mt-16 lg:pt-10">
          {facts.map((x) => (
            <div key={x.label} className="flex flex-col-reverse">
              <dt className="mt-2 text-[15px] text-pub-muted">{x.label}</dt>
              <dd className="font-display text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-none tracking-[-0.04em] tabular-nums">{x.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="tour-title" className={band}><HouseTour id="tour-title" title={t("Walk through the house")} stops={stops} /></section>

      {more.length === 4 && (
        <section aria-labelledby="photos-title" className={band}>
          <div className="mb-6 flex items-baseline justify-between gap-6 lg:mb-9">
            <h2 id="photos-title" className={typeScale.heading}>{t("The small things")}</h2>
            <TextLink href="/gallery">{t("See the gallery")}</TextLink>
          </div>
          <Mosaic images={more} label={t("Photographs of the hotel")} />
        </section>
      )}

      <PageEnd id="hotel-cta" title={f(c.home.location.title)} body={f(c.home.arrival.body)}>
        <Actions align="center">
          <LinkButton href="/book">{t("Book your stay")}</LinkButton>
          <TextLink href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer">{t("Directions")}<span className="sr-only"> {t("(opens Google Maps in a new tab)")}</span></TextLink>
        </Actions>
      </PageEnd>
    </div>
  );
}
