import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { getSiteContent } from "@/server/services/site-content";
import { cn } from "@/lib/utils";
import { contentVars } from "@/components/public/contact";
import { fill, photo } from "@/components/public/content";
import { altZh } from "@/components/public/content.zh-CN";
import { LinkButton, containers, typeScale } from "@/components/public/kit";
import { PageEnd, PageTop } from "@/components/public/page-top";
import { ServiceShow } from "@/components/public/services/service-show";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return { title: t("Services"), description: t("The everyday things that make a stay easy — and where to find them."), alternates: { canonical: "/services" } };
}

/** Service codes (Staff → Website → Services, or the defaults) that have a page of their own, and the photograph that shows each. */
const PAGES: Record<string, string> = {
  restaurant: "/restaurant", breakfast: "/menu#breakfast", bar: "/bar", roomservice: "/menu", meeting: "/meeting-room", meetingroom: "/meeting-room",
  transfer: "/transport", airporttransfer: "/transport", hoteltransport: "/transport", reception: "/contact", reception24h: "/contact",
};
const PHOTOS: Record<string, string> = {
  restaurant: "restaurant", breakfast: "restaurant-buffet", bar: "bar-counter", roomservice: "tea-tray", housekeeping: "towels", laundry: "towels", parking: "palm-front", freeparking: "palm-front",
  reception: "reception", reception24h: "reception", wifi: "amber-desk", security: "safe",
};
const SPARE = ["reception-hall", "entrance", "blue-desk", "palms"];
/** "breakfast-included" and "free-parking" are still breakfast and parking. */
const kindOf = (code: string) => PHOTOS[code] ?? Object.entries(PHOTOS).find(([k]) => code.includes(k))?.[1];
const codeOf = (key: string) => key.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Services: everything the hotel looks after for a guest, from Staff → Website → Services. */
export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  await pageLocale(params);
  const t = await getT();
  const [settings, c] = await Promise.all([getSettings(), getSiteContent()]);
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm }));
  const items = c.services.map((s, i) => {
    const code = codeOf(s.key);
    const p = photo(`/images/hotel/${kindOf(code) ?? SPARE[i % SPARE.length]}.webp`);
    return { title: s.name, body: s.description ? f(s.description) : undefined, href: PAGES[code], image: { src: p.src, alt: t.locale === "zh-CN" ? altZh(p.alt) : p.alt } };
  });
  return (
    <div data-tone="paper">
      <PageTop id="services-title" title={c.pages.hotel.servicesTitle}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>{t("The everyday things that make a stay easy — and where to find them.")}</p>
      </PageTop>
      <div className={cn(containers.page, "text-pub-fg")}><ServiceShow items={items} /></div>
      <PageEnd id="services-cta" title={t("Need something else?")} body={t("Ask us before you arrive, or any time during your stay.")}>
        <LinkButton href="/contact">{t("Contact the hotel")}</LinkButton>
      </PageEnd>
    </div>
  );
}
