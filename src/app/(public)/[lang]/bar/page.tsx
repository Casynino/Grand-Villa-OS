import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { publicMenu } from "@/server/services/restaurant";
import { mediaUrl } from "@/server/services/media";
import { onlinePayAvailable } from "@/server/services/online-pay";
import { getSiteContent } from "@/server/services/site-content";
import { cn } from "@/lib/utils";
import { photo } from "@/components/public/content";
import { altZh } from "@/components/public/content.zh-CN";
import { MediaFrame, TextLink, containers, typeScale } from "@/components/public/kit";
import { MenuBrowser } from "@/components/public/menu-browser";
import { PageTop } from "@/components/public/page-top";
import { DiningStrip } from "@/components/public/dining/dining-strip";
import { diningHours } from "@/components/public/dining/facts";
import { buildMenuSections, menuPhotoCredits } from "@/components/public/dining/menu-data";
import { PhotoCredits } from "@/components/public/dining/photo-credits";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/bar">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Bar"),
    description: t("The bar at The Grand Villa Hotel, Makumbusho, Dar es Salaam — a relaxed place to unwind after a day of meetings or exploring."),
    alternates: { canonical: "/bar" },
  };
}

/** The bar: its counter and a drink, what makes it easy (Staff → Website), then the menu opened on the drinks. */
export default async function BarPage({ params }: PageProps<"/[lang]/bar">) {
  await pageLocale(params);
  const t = await getT();
  const shot = (name: string) => { const p = photo(`/images/hotel/${name}.webp`); return { src: p.src, alt: t.locale === "zh-CN" ? altZh(p.alt) : p.alt }; };
  const [c, s, cats] = await Promise.all([getSiteContent(), getSettings(), publicMenu()]);
  const p = c.pages.bar;
  return (
    <div data-house="dining" data-tone="paper">
      <PageTop id="bar-title" title={p.title}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>{p.intro}</p>
      </PageTop>
      <div className={cn(containers.page, "grid gap-4 lg:grid-cols-12 lg:gap-12")}>
        <MediaFrame {...shot("bar-counter")} ratio="4/3" ratioLg="auto" preload focal="50% 62%" sizes="(min-width: 1024px) 42rem, 100vw" className="overflow-hidden rounded-[16px] lg:col-span-7 lg:h-[26rem]" />
        {p.points.length > 0 && (
          <ul className="grid content-center gap-6 pt-3 lg:col-span-5 lg:gap-8 lg:pt-0">
            {p.points.map((x) => (
              <li key={x.title}>
                <p className={typeScale.item}>{x.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-pub-muted">{x.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="pt-8 lg:pt-16">
        <MenuBrowser start="DRINK" sections={buildMenuSections(cats, mediaUrl)} whatsapp={s.whatsapp ?? null} roomServiceFee={s.roomServiceFee} online={await onlinePayAvailable("restaurant", s)} />
      </div>
      <DiningStrip
        hours={diningHours(s, ["bar", "breakfast"])}
        fee={s.roomServiceFee}
        last={{ title: p.closingTitle, action: <TextLink href="/contact?subject=dining">{t("Ask the team")}</TextLink> }}
        footnote={<PhotoCredits credits={menuPhotoCredits(cats)} bare />}
      />
    </div>
  );
}
