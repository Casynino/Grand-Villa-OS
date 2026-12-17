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
import { Drift } from "@/components/public/home/drift";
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

/** A day at the hotel, from breakfast to the bar, in large photographs hung at different heights. The meeting room and airport pickup join while they are offered. */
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
    { when: t("In the morning"), title: t("Breakfast"), body: c.pages.restaurant.breakfastNote, fact: breakfast ? t(breakfast.value) : null, href: "/menu#breakfast", cta: t("See the breakfast menu"), image: shot("/images/hotel/restaurant-buffet.webp"), ratio: "4/3" },
    { when: t("Lunch and dinner"), title: t("The restaurant"), body: f(c.home.restaurant.body), fact: null, href: "/restaurant", cta: t("Explore the menu"), image: shot("/images/hotel/table-set.webp"), ratio: "4/5" },
    { when: t("In the evening"), title: t("The bar"), body: `${bar}.`, fact: null, href: "/bar", cta: t("Visit the bar"), image: shot("/images/hotel/bar-counter.webp"), ratio: "4/5" },
    { when: t("In your room"), title: t("Room service"), body: t("Scan the card in your room and we bring your order up."), fact: null, href: "/menu", cta: t("Explore the menu"), image: shot("/images/hotel/amber-window.webp"), ratio: "4/3" },
    ...(meeting ? [{ when: t("For work"), title: t(meeting.name), body: f(c.pages.meeting.fallbackDescription), fact: t("Up to {n} people · {price}", { n: meeting.maxAdults, price: formatTZS(meeting.baseRate) }), href: "/meeting-room", cta: t("Book the Meeting Room"), image: { src: parseImages(meeting.images)[0] ?? ILLUSTRATIVE.meetingRoom.src, alt: t(meeting.name) }, ratio: "4/3" }] : []),
    ...(transport.length ? [{ when: t("On the way"), title: t("Airport pickup"), body: t("Ask us for a driver when you book."), fact: pickup ? (isFromPrice(pickup.type, pickup.options.length) ? t("From {price}", { price: formatTZS(pickup.price) }) : formatTZS(pickup.price)) : null, href: "/transport", cta: t("Request airport pickup"), image: shot("/images/hotel/palm-front.webp"), ratio: "4/3" }] : []),
  ];
  const columns = [items.filter((_, i) => i % 2 === 0), items.filter((_, i) => i % 2 === 1)];
  return (
    <div data-tone="paper">
      <PageTop id="experiences-title" title={t("A day at the villa")}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>{t("Dinner in our restaurant, a drink at the bar and the whole menu brought to your room.")}</p>
      </PageTop>
      <div className={cn(containers.page, "grid gap-12 text-pub-fg md:grid-cols-2 md:gap-x-8 lg:gap-x-16")}>
        {columns.map((list, col) => (
          <Drift key={col} by={col ? -18 : 18} className={cn("max-md:contents", col === 1 && "md:pt-28 lg:pt-44")}>
            <div className="grid gap-12 md:gap-20 lg:gap-28">
              {list.map((x) => (
                <article key={x.title} className="min-w-0">
                  <MediaFrame src={x.image.src} alt={x.image.alt} ratio="4/3" ratioSm={x.ratio} preload={x === items[0]} sizes="(min-width: 768px) 34rem, 100vw" className="overflow-hidden rounded-[16px]" />
                  <p className="mt-5 text-[15px] text-pub-eyebrow">{x.when}{x.fact && <span className="text-pub-muted"> · {x.fact}</span>}</p>
                  <h2 className={cn(typeScale.heading, "mt-1.5")}>{x.title}</h2>
                  <p className={cn(typeScale.body, "mt-2 max-w-[28rem] text-pub-muted")}>{x.body}</p>
                  <TextLink href={x.href} className="mt-2">{x.cta}</TextLink>
                </article>
              ))}
            </div>
          </Drift>
        ))}
      </div>
      <PageEnd id="experiences-cta" title={t.rich("Your room <accent>is waiting.</accent>", { accent: (chunks) => <span className="text-pub-eyebrow">{chunks}</span> })} body={t("Choose your dates to see live prices for every room type.")}>
        <LinkButton href="/book">{t("Check availability")}</LinkButton>
      </PageEnd>
    </div>
  );
}
