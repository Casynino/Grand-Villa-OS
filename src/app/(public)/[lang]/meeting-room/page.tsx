import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { businessToday, getSettings } from "@/server/settings";
import { publicMeetingRoom } from "@/server/services/booking-requests";
import { parseImages } from "@/server/services/public-booking";
import { onlinePayAvailable } from "@/server/services/online-pay";
import { getSiteContent } from "@/server/services/site-content";
import { formatTZS } from "@/lib/format";
import { contentVars, telHref, whatsappHref } from "@/components/public/contact";
import { fill, GALLERY, ILLUSTRATIVE, MEETING_GALLERY_KEYS } from "@/components/public/content";
import {
    Actions,
      HOTEL_COORDS,
  Heading,
      InfoList,
  Lede,
  LinkButton,
  MediaFrame,
  Rail,
  Reveal,
  Section,
  SectionIntro,
  TextLink,
    rhythm,
} from "@/components/public/kit";
import { MeetingBooking } from "@/components/public/meeting-booking";
import { PageHero } from "@/components/public/page-hero";
import { SpecRows } from "@/components/public/services/spec-sheet";
import { altZh } from "@/components/public/content.zh-CN";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/meeting-room">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Meeting Room"),
    description: t("Book the meeting room at The Grand Villa Hotel, Makumbusho, Dar es Salaam — check availability for your date and time and book online. Call or WhatsApp us any time."),
    alternates: { canonical: "/meeting-room" },
  };
}

const ALT = new Map<string, string>([
  ...MEETING_GALLERY_KEYS.map((k) => [ILLUSTRATIVE[k].src, ILLUSTRATIVE[k].alt] as const),
  ...GALLERY.map((g) => [g.src, g.alt] as const),
]);
/** The hotel's own boardroom photograph — it leads whenever the room type has no photos of its own. */
const OWN_PHOTO = "/images/villa/meeting.webp";

/**
 * The Meeting Room as a hotel service ("Meet differently"): the photograph · a second photograph with
 * the room's spec sheet floating over it in glass (capacity and price from the database, what is close
 * at hand) · the room's own photos, when it has more · #book — the booking console: live availability
 * and booking through the same engine as reception (MeetingBooking). Stock photos stand in until the
 * hotel adds its own, always tagged "Illustrative". Generic name only — never the internal room number.
 */
export default async function MeetingRoomPage({ params }: PageProps<"/[lang]/meeting-room">) {
  await pageLocale(params);
  const [settings, c, room, today, t] = await Promise.all([getSettings(), getSiteContent(), publicMeetingRoom(), businessToday(), getT()]);
  // No meeting room on offer (this hotel has none): the page does not exist, like its menu link.
  if (!room) notFound();
  const p = c.pages.meeting;
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm }));
  // Public name is generic — the internal room number is not shown to guests.
  const name = room?.name ? t(room.name) : p.fallbackName;
  const own = room ? parseImages(room.images) : [];
  const photos = own.length ? own : [OWN_PHOTO, ...MEETING_GALLERY_KEYS.map((k) => ILLUSTRATIVE[k].src)];
  const hero = photos[0];
  const detail = photos.slice(1).find((src) => src !== hero); // never the same picture twice
  const more = own.slice(2, 8);
  // The site's own photo descriptions, in the visitor's language.
  const alt = (src: string) => {
    const a = ALT.get(src);
    return a ? (t.locale === "zh-CN" ? altZh(a) : a) : t("{name} at {hotel}", { name, hotel: settings.hotelName });
  };
  const intro = room?.shortDescription ? t(room.shortDescription) : room?.description ? t(room.description) : p.fallbackDescription;
  const online = room ? await onlinePayAvailable("meeting", settings) : false;
  const contact = settings.whatsapp
    // The message itself stays in English: it is read by reception.
    ? { href: whatsappHref(settings.whatsapp, `Hello, I would like to book the ${room?.name ?? p.fallbackName}.`), label: t("WhatsApp us"), external: true }
    : settings.phone
      ? { href: telHref(settings.phone), label: t("Call us"), external: false }
      : { href: "/contact?subject=meeting", label: t("Send us a message"), external: false };
  const external = contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const newTab = contact.external && <span className="sr-only"> {t("(opens in a new tab)")}</span>;

  // The spec sheet: only real figures (capacity and price from the room in the database).
  const spec = room
    ? [
        { label: t("Capacity"), value: t("Up to {n} people", { n: room.maxAdults }) },
        { label: t("Price"), value: <>{formatTZS(room.baseRate)}<span className="ml-1.5 font-sans text-[12px] text-pub-muted">{t("/ booking")}</span></> },
        { label: t("Food & drinks"), value: t("On the same bill") },
      ]
    : [];

  return (
    <>
      <PageHero
        kicker={p.kicker}
        title={name}
        intro={<p>{intro}</p>}
        image={hero}
        imageAlt={alt(hero)}
        focal="50% 55%"
        id="meeting-title"
        meta={room ? <>{t("Up to {n} people", { n: room.maxAdults })} · {HOTEL_COORDS.label}</> : undefined}
      >
        <Actions className="mt-7 sm:mt-8">
          {room ? (
            <LinkButton href="#book" icon="arrow">{t("Check availability")}</LinkButton>
          ) : (
            <LinkButton href={contact.href} icon="arrow" {...external}>
              {contact.label}
              {newTab}
            </LinkButton>
          )}
          {room ? (
            <TextLink href={contact.href} {...external}>
              {contact.label}
              {newTab}
            </TextLink>
          ) : (
            contact.href !== "/contact?subject=meeting" && <TextLink href="/contact?subject=meeting">{t("Send a message")}</TextLink>
          )}
        </Actions>
      </PageHero>

      {/* The room's own photos, when the hotel has added more than two — between the two big photographs, so they never touch. */}
      {more.length > 0 && (
        <Section
          space="sm"
          labelledBy="photos-title"
        >
          <h2 id="photos-title" className="sr-only">{t("{name} photos", { name })}</h2>
          <Reveal>
            <Rail label={t("{name} photos", { name })} size="md" desktop={more.length <= 3 ? "grid" : "rail"} cols={3}>
              {more.map((src) => (
                <MediaFrame key={src} src={src} alt={alt(src)} ratio="4/3" zoom reveal="left" sizes="(min-width: 1024px) 31vw, (min-width: 640px) 44vw, 76vw" />
              ))}
            </Rail>
          </Reveal>
        </Section>
      )}

      <Section labelledBy="room-title">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {detail && <MediaFrame src={detail} alt={alt(detail)} ratio="4/3" rounded="soft" className="lg:col-span-6" sizes="(min-width: 1024px) 48vw, 100vw" />}
          <div className={detail ? "lg:col-span-6" : "max-w-[40rem] lg:col-span-8"}>
            <Heading id="room-title">{t("A quiet room to meet in")}</Heading>
            <Lede className={rhythm.afterHeading}>
              {room
                ? t("For business meetings, workshops and private gatherings — choose your hours and book them online in minutes.")
                : t("For business meetings, workshops and private gatherings — tell us your date and we will help you plan it.")}
            </Lede>
            {spec.length > 0 && <SpecRows rows={spec} className="mt-7" />}
            {room && <InfoList items={p.why.map((x) => ({ label: f(x.title), icon: x.icon }))} className="mt-6" />}
            <Actions className="mt-8">
              {room ? (
                <LinkButton href="#book">{t("Book the Meeting Room")}</LinkButton>
              ) : (
                <LinkButton href={contact.href} {...external}>
                  {contact.label}
                  {newTab}
                </LinkButton>
              )}
            </Actions>
          </div>
        </div>
      </Section>

      {room && (
        <Section
          id="book"
          tone="night"
          atmosphere="calm"
          pattern="grid"
          labelledBy="book-title"
        >
          <SectionIntro
            eyebrow={t("Book the Meeting Room")}
            title={t("Check your date and time")}
            id="book-title"
            lede={
              online
                ? t("See at once if the room is free. Pay now and it is confirmed straight away — or send a request and we confirm it with you.")
                : t("See at once if the room is free, then book it — no account needed. We confirm by phone or WhatsApp.")
            }
          />
          <div className={rhythm.afterIntro}>
            <MeetingBooking today={today} price={room.baseRate} capacity={room.maxAdults} online={online} name={name} />
          </div>
        </Section>
      )}
    </>
  );
}
