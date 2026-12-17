import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { parseImages } from "@/server/services/public-booking";
import { publicMeetingRoom } from "@/server/services/booking-requests";
import { transportServices } from "@/server/services/transport";
import { getSiteContent } from "@/server/services/site-content";
import { formatTZS } from "@/lib/format";
import { isFromPrice } from "@/lib/transport-meta";
import { cn } from "@/lib/utils";
import { contentVars } from "@/components/public/contact";
import { ILLUSTRATIVE, fill, photo } from "@/components/public/content";
import { altZh } from "@/components/public/content.zh-CN";
import { diningHours } from "@/components/public/dining/facts";
import { LinkButton, MediaFrame, TextLink, containers, typeScale } from "@/components/public/kit";
import { PageEnd, PageTop } from "@/components/public/page-top";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/experiences">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Experiences"),
    description: t("Dinner in our restaurant, a drink at the bar and the whole menu brought to your room."),
    alternates: { canonical: "/experiences" },
  };
}

/** A day at the hotel, from breakfast to the bar, one part beside the next. The meeting room and airport pickup join while they are offered. */
export default async function ExperiencesPage({ params }: PageProps<"/[lang]/experiences">) {
  await pageLocale(params);
  const t = await getT();
  const [settings, c, meeting, transport] = await Promise.all([getSettings(), getSiteContent(), publicMeetingRoom(), transportServices({ publicOnly: true })]);
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm }));
  const shot = (src: string) => { const p = photo(src); return { src, alt: t.locale === "zh-CN" ? altZh(p.alt) : p.alt }; };
  const breakfast = diningHours(settings, ["breakfast"])[0];
  const pickup = transport.find((x) => x.type === "AIRPORT_PICKUP");
  const bar = [c.home.bar.title, c.home.bar.titleAccent].filter(Boolean).join(" ").replace(/[.。]+$/, "");
  const items = [
    { when: t("In the morning"), title: t("Breakfast"), body: c.pages.restaurant.breakfastNote, fact: breakfast ? t(breakfast.value) : null, href: "/menu#breakfast", cta: t("See the breakfast menu"), image: shot("/images/hotel/restaurant-buffet.webp") },
    { when: t("Lunch and dinner"), title: t("The restaurant"), body: f(c.home.restaurant.body), fact: null, href: "/restaurant", cta: t("Explore the menu"), image: shot("/images/hotel/table-set.webp") },
    { when: t("In the evening"), title: t("The bar"), body: `${bar}.`, fact: null, href: "/bar", cta: t("Visit the bar"), image: shot("/images/hotel/bar-counter.webp") },
    { when: t("In your room"), title: t("Room service"), body: t("Scan the card in your room and we bring your order up."), fact: null, href: "/menu", cta: t("Explore the menu"), image: shot("/images/hotel/amber-window.webp") },
    ...(meeting ? [{ when: t("For work"), title: t(meeting.name), body: f(c.pages.meeting.fallbackDescription), fact: t("Up to {n} people · {price}", { n: meeting.maxAdults, price: formatTZS(meeting.baseRate) }), href: "/meeting-room", cta: t("Book the Meeting Room"), image: { src: parseImages(meeting.images)[0] ?? ILLUSTRATIVE.meetingRoom.src, alt: t(meeting.name) } }] : []),
    ...(transport.length ? [{ when: t("On the way"), title: t("Airport pickup"), body: t("Ask us for a driver when you book."), fact: pickup ? (isFromPrice(pickup.type, pickup.options.length) ? t("From {price}", { price: formatTZS(pickup.price) }) : formatTZS(pickup.price)) : null, href: "/transport", cta: t("Request airport pickup"), image: shot("/images/hotel/palm-front.webp") }] : []),
  ];
  return (
    <div data-tone="paper">
      <PageTop id="experiences-title" title={t("A day at the villa")}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>{t("Dinner in our restaurant, a drink at the bar and the whole menu brought to your room.")}</p>
      </PageTop>
      <div className={cn(containers.page, "grid gap-x-5 gap-y-10 text-pub-fg sm:grid-cols-2", items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
        {items.map((x, i) => (
          <article key={x.title} className="flex min-w-0 flex-col">
            <MediaFrame src={x.image.src} alt={x.image.alt} ratio="4/3" ratioLg="4/5" preload={i === 0} sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw" className="overflow-hidden rounded-[14px]" />
            <p className="mt-4 text-sm text-pub-eyebrow">{x.when}</p>
            <h2 className={cn(typeScale.subheading, "mt-1")}>{x.title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-pub-muted">{x.body}</p>
            {x.fact && <p className="mt-1 text-[15px] text-pub-fg">{x.fact}</p>}
            <TextLink href={x.href} className="mt-auto self-start pt-2">{x.cta}</TextLink>
          </article>
        ))}
      </div>
      <PageEnd id="experiences-cta" title={t.rich("Your room <accent>is waiting.</accent>", { accent: (chunks) => <span className="text-pub-eyebrow">{chunks}</span> })} body={t("Choose your dates to see live prices for every room type.")}>
        <LinkButton href="/book">{t("Check availability")}</LinkButton>
      </PageEnd>
    </div>
  );
}
