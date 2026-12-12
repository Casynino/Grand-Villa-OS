import type { Metadata } from "next";
import { ViewTransition } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/server/settings";
import { bookingWindow, getPublicRoomType, listPublicRoomTypes, websitePricer } from "@/server/services/public-booking";
import { addDays } from "@/lib/time/business-date";
import { formatTZS } from "@/lib/format";
import { cn } from "@/lib/utils";
import { RoomBookDock } from "@/components/public/booking/room-book-dock";
import { telHref, whatsappHref } from "@/components/public/contact";
import {
  Actions, Eyebrow, GlassPanel, Heading, HudLabel, InfoList, LinkButton, MediaFrame, PriceTag, Rail, Reveal, Section,
  SectionIntro, TextLink, containers, measure, rhythm, typeScale,
} from "@/components/public/kit";
import { RoomCard } from "@/components/public/room-card";
import { roomLook } from "@/components/public/room-look";
import { RoomDetails } from "@/components/public/room-details";
import { RoomGallery } from "@/components/public/room-gallery";
import { RoomSpecSheet } from "@/components/public/room-spec";
import { photo } from "@/components/public/site-config";
import { StaySearchForm } from "@/components/public/stay-search-form";
import { altZh } from "@/components/public/content.zh-CN";
import { getT, pageLocale } from "@/i18n/server";

const HIGHLIGHT = new Set(["WIFI", "BREAKFAST"]);

export async function generateMetadata({ params }: PageProps<"/[lang]/rooms/[slug]">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  const { slug } = await params;
  const room = await getPublicRoomType(slug);
  if (!room) return { title: t("Room not found") };
  const settings = await getSettings();
  const price = (await websitePricer(settings))(room);
  const img = room.images[0] ? photo(room.images[0]) : null;
  const name = t(room.name);
  return {
    title: name,
    description: t("{name} at The Grand Villa Hotel, Dar es Salaam — up to {adults} adult(s). From {price} per night when you book direct.", {
      name,
      adults: room.maxAdults,
      price: formatTZS(price.net),
    }),
    alternates: { canonical: `/rooms/${room.slug}` },
    openGraph: img ? { images: [{ url: img.src, width: img.width, height: img.height, alt: t("{name} at The Grand Villa Hotel", { name }) }] } : undefined,
  };
}

/**
 * One room type: the photograph full-screen (it morphs from the room's card) under a calm HUD —
 * viewfinder, blueprint grid rising under the title, a floating glass price panel on desktop —
 * then the photos as an immersive mosaic (filmstrip on phones), the story with the booking
 * console (glass, sticky beside the details on desktop, right after the story on phones), the
 * room's technical spec sheet, and the other room types. Phones get a slim floating Book dock
 * that steps aside at the booking panel.
 */
export default async function RoomPage({ params }: PageProps<"/[lang]/rooms/[slug]">) {
  await pageLocale(params);
  const t = await getT();
  const { slug } = await params;
  const [room, settings, all] = await Promise.all([getPublicRoomType(slug), getSettings(), listPublicRoomTypes()]);
  if (!room) notFound();
  // The room type's name in the visitor's language (the hotel's own translation, else the English).
  const name = t(room.name);
  const stay = bookingWindow(settings);
  const priceOf = await websitePricer(settings);
  const price = priceOf(room);
  const photoAlt = (a: string) => (t.locale === "zh-CN" ? altZh(a) : a);
  const images = room.images.map((src) => ({ ...photo(src), alt: t("{name}: {photo}", { name, photo: photoAlt(photo(src).alt).toLowerCase() }) }));
  const hero = images[0];
  const amenities = [...room.amenities].sort((a, b) => Number(HIGHLIGHT.has(b.code)) - Number(HIGHLIGHT.has(a.code)));
  const codes = new Set(room.amenities.map((a) => a.code));
  const breakfast = codes.has("BREAKFAST");
  const wifi = codes.has("WIFI");
  const others = all.filter((type) => type.slug !== room.slug).slice(0, 3).map((type) => {
    const p = priceOf(type);
    return { ...type, image: type.images[0], net: p.net, baseRate: p.baseRate, promo: p.promoLabel };
  });
  // "Up to 2 adults · 1 child · King bed · 32 m²" — from the database only.
  const facts = [
    { label: t.plural(room.maxAdults, "Up to {n} adult", "Up to {n} adults") },
    room.maxChildren > 0 ? { label: t.plural(room.maxChildren, "{n} child", "{n} children") } : null,
    room.bedType ? { label: t(room.bedType) } : null,
    room.sizeSqm ? { label: `${room.sizeSqm} m²` } : null,
  ].filter((f): f is { label: string } => f !== null);
  const bookHref = stay.enabled ? "#book" : "/contact?subject=booking";
  const about = room.description ?? room.shortDescription;
  const includedNote = breakfast && wifi ? t("Breakfast and Wi-Fi included") : breakfast ? t("Breakfast included") : wifi ? t("Wi-Fi included") : undefined;
  const spec = [
    { term: t("Adults"), value: t("Up to {n}", { n: room.maxAdults }) },
    room.maxChildren > 0 ? { term: t("Children"), value: t("Up to {n}", { n: room.maxChildren }) } : null,
    room.bedType ? { term: t("Bed"), value: t(room.bedType) } : null,
    room.sizeSqm ? { term: t("Size"), value: `${room.sizeSqm} m²` } : null,
    { term: t("Check-in"), value: t("From {time}", { time: stay.checkInTime }) },
    { term: t("Check-out"), value: t("By {time}", { time: stay.checkoutTime }) },
    settings.receptionHours ? { term: t("Reception"), value: t(settings.receptionHours) } : null,
  ].filter((f): f is { term: string; value: string } => f !== null);

  return (
    <>
      {/* The room: its name, price and facts on paper, with its first photograph. */}
      <section aria-labelledby="room-title" className={cn(containers.page, "relative pb-6 pt-[calc(var(--pub-header-h)+1.25rem)] lg:pt-[calc(var(--pub-header-h)+2.5rem)]")}>
        <div className="grid overflow-hidden rounded-[4px] lg:grid-cols-12">
          <div className="relative aspect-[3/2] min-w-0 lg:col-span-7 lg:aspect-auto lg:min-h-[30rem]">
            {hero && (
              <ViewTransition name={`room-${room.slug}`} share="gvh-morph" default="none">
                <MediaFrame src={hero.src} alt={hero.alt} ratio="fill" sizes="(min-width: 1024px) 44rem, 100vw" preload />
              </ViewTransition>
            )}
          </div>
          <div {...roomLook(room.slug)} className="flex min-w-0 flex-col justify-end p-6 text-pub-fg sm:p-8 lg:col-span-5 lg:p-10">
            <Link
              href="/rooms"
              className="-ml-1 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-sm px-1 text-sm font-semibold text-pub-eyebrow transition-colors duration-200 hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-gold"
            >
              <ChevronLeft className="size-4" strokeWidth={1.8} aria-hidden="true" /> {t("All rooms")}
            </Link>
            <h1 id="room-title" className={cn("mt-1", typeScale.title)}>
              {name}
            </h1>
            {room.shortDescription && <p className={cn("mt-3 text-pub-muted", typeScale.lede, measure.lede)}>{t(room.shortDescription)}</p>}
            <InfoList items={facts} className="mt-4" />
            <PriceTag amount={price.net} size="lg" was={price.discount > 0 ? price.baseRate : null} note={includedNote} className="mt-6" />
            {price.discount > 0 && (
              <p className="mt-2 text-sm leading-snug text-pub-eyebrow">
                {price.promotion != null ? t(price.promotion) : t("Website rate")} · {t("save {amount} per night", { amount: formatTZS(price.discount) })}
              </p>
            )}
            <Actions className="mt-7">
              <LinkButton href={bookHref}>{stay.enabled ? t("Book this room") : t("Ask to book")}</LinkButton>
              {images.length > 1 && <TextLink href="#photos">{t("View photos")}</TextLink>}
            </Actions>
          </div>
        </div>
      </section>

      {/* The other photographs (the hero already shows the first), then details from across the hotel's rooms. */}
      <Section
        tone="deep"
        id="photos"
        labelledBy={images.length > 1 ? "photos-title" : "room-details-title"}
        space="sm"
        width="wide"
        aurora={false}
        className="pt-10 sm:pt-14 lg:pt-16"
      >
        {images.length > 1 && (
          <>
            <Eyebrow as="h2" rule className="mb-6 lg:mb-8">
              <span id="photos-title">{t("Inside the {name}", { name })}</span>
            </Eyebrow>
            <RoomGallery images={images} roomName={name} from={1} />
          </>
        )}
        <RoomDetails
          id="room-details-title"
          title={images.length > 1 ? t("More from our rooms") : t("From our rooms")}
          exclude={room.images}
          className={images.length > 1 ? "mt-14 sm:mt-16 lg:mt-20" : undefined}
        />
      </Section>

      {/* Story, booking console and spec sheet. Phones: story → console → spec. */}
      <Section space="md" width="wide" pattern="grid" labelledBy="about-title">
        <div className="grid gap-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-16">
          <Reveal className="min-w-0 lg:col-span-7">
            <Eyebrow as="h2" rule>
              <span id="about-title">{t("About this room")}</span>
            </Eyebrow>
            <p className={cn("mt-6 text-pub-fg/85", typeScale.lede, "lg:text-[1.1875rem] lg:leading-[1.7]", "max-w-[38rem]")}>
              {about != null ? t(about) : t("{name} at The Grand Villa Hotel.", { name })}
            </p>
          </Reveal>

          <aside
            id="book"
            aria-label={t("Book the {name}", { name })}
            className="min-w-0 scroll-mt-[calc(var(--pub-header-h)+1rem)] lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1"
          >
            <GlassPanel variant="paper" padding="md" rounded="lg" className="lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-4">
                <HudLabel live={stay.enabled}>{stay.enabled ? t("Live availability") : t("Reservations")}</HudLabel>
              </div>
              <PriceTag
                amount={price.net}
                size="lg"
                was={price.discount > 0 ? price.baseRate : null}
                note={includedNote}
                className="mt-5"
              />
              {price.discount > 0 && (
                <p className="mt-3 text-[13px] leading-snug text-pub-eyebrow">
                  {price.promotion != null ? t(price.promotion) : t("Website rate")} · {t("save {amount} per night", { amount: formatTZS(price.discount) })}
                </p>
              )}
              <div className="my-6 h-px bg-pub-line" />
              {stay.enabled ? (
                <>
                  <Heading as="h2" size="subheading">{t("Choose your dates")}</Heading>
                  <div className="mt-5">
                    <StaySearchForm
                      variant="panel"
                      defaults={{ checkIn: stay.today, checkOut: addDays(stay.today, 1), adults: Math.min(2, room.maxAdults), children: 0, type: room.slug }}
                      minDate={stay.today}
                      maxDate={stay.maxArrival}
                      maxNights={stay.maxNights}
                      submitLabel={t("Book now")}
                      stacked
                      direct
                    />
                  </div>
                </>
              ) : (
                <div>
                  <Heading as="h2" size="subheading">{t("Book with us directly")}</Heading>
                  <p className={cn(typeScale.small, "mt-2 text-pub-muted")}>{t("Online booking is paused — contact us and we’ll reserve this room for you.")}</p>
                  <div className="mt-5 grid gap-3">
                    {settings.phone && (
                      <LinkButton href={telHref(settings.phone)} full icon={<Phone className="size-4" strokeWidth={1.6} aria-hidden="true" />}>
                        {t("Call {phone}", { phone: settings.phone })}
                      </LinkButton>
                    )}
                    {settings.whatsapp && (
                      <LinkButton
                        href={whatsappHref(settings.whatsapp, `Hello, I would like to book a ${room.name}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="secondary"
                        full
                        icon={<MessageCircle className="size-4" strokeWidth={1.6} aria-hidden="true" />}
                      >
                        WhatsApp
                      </LinkButton>
                    )}
                  </div>
                </div>
              )}
            </GlassPanel>
          </aside>

          <Reveal className="min-w-0 lg:col-span-7 lg:row-start-2">
            <RoomSpecSheet facts={spec} amenities={amenities} included={HIGHLIGHT} />
          </Reveal>
        </div>
      </Section>

      {others.length > 0 && (
        <Section
          tone="night"
          space="md"
          width="wide"
          labelledBy="other-rooms"
        >
          <SectionIntro align="split" title={t("Other rooms")} id="other-rooms" actions={<TextLink href="/rooms">{t("All rooms")}</TextLink>} />
          {others.length === 1 ? (
            <div className={rhythm.afterIntro}><RoomCard room={others[0]} variant="row" t={t} /></div>
          ) : (
          <Rail label={t("Other room types")} desktop="grid" cols={3} className={rhythm.afterIntro}>
            {others.map((r) => (
              <RoomCard key={r.slug} room={r} t={t} />
            ))}
          </Rail>
          )}
        </Section>
      )}

      {/* Phones: a slim floating Book dock (steps aside at the booking panel). */}
      <RoomBookDock name={name} price={formatTZS(price.net)} href={bookHref} label={stay.enabled ? t("Book") : t("Ask us")} />
    </>
  );
}
