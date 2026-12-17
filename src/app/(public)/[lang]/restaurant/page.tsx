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

export async function generateMetadata({ params }: PageProps<"/[lang]/restaurant">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Restaurant"),
    description: t(
      "The restaurant at The Grand Villa Hotel, Dar es Salaam: African, American, Chinese, pizza, Spanish, sushi and grill — breakfast, brunch, lunch, high tea, cocktail hour and dinner.",
    ),
    alternates: { canonical: "/restaurant" },
  };
}

/** Dining: the room in three photographs, then the whole menu right here (one section at a time), then hours, room service and groups. */
export default async function RestaurantPage({ params }: PageProps<"/[lang]/restaurant">) {
  await pageLocale(params);
  const t = await getT();
  const shot = (name: string) => { const p = photo(`/images/hotel/${name}.webp`); return { src: p.src, alt: t.locale === "zh-CN" ? altZh(p.alt) : p.alt }; };
  const [c, s, cats] = await Promise.all([getSiteContent(), getSettings(), publicMenu()]);
  const p = c.pages.restaurant;
  const sections = buildMenuSections(cats, mediaUrl);
  const frame = "overflow-hidden rounded-[16px]";
  return (
    <div data-house="dining" data-tone="paper">
      <PageTop id="restaurant-title" title={p.title}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>{p.intro}</p>
      </PageTop>
      <div className={cn(containers.page, "grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-4")}>
        <MediaFrame {...shot("restaurant")} ratio="16/10" ratioLg="auto" preload focal="50% 60%" sizes="(min-width: 1024px) 42rem, 100vw" className={cn(frame, "col-span-2 lg:col-span-7 lg:h-[25rem]")} />
        <MediaFrame {...shot("plate")} ratio="1/1" ratioLg="auto" focal="60% 60%" sizes="(min-width: 1024px) 18rem, 50vw" className={cn(frame, "lg:col-span-3 lg:h-[25rem]")} />
        <MediaFrame {...shot("drink-orange")} ratio="1/1" ratioLg="auto" focal="55% 50%" sizes="(min-width: 1024px) 12rem, 50vw" className={cn(frame, "lg:col-span-2 lg:h-[25rem]")} />
      </div>
      <div className="pt-6 lg:pt-14">
        <MenuBrowser sections={sections} whatsapp={s.whatsapp ?? null} roomServiceFee={s.roomServiceFee} online={await onlinePayAvailable("restaurant", s)} />
      </div>
      <DiningStrip
        hours={diningHours(s)}
        note={p.breakfastNote}
        fee={s.roomServiceFee}
        last={{ title: p.closingTitle, body: p.closingBody, action: <TextLink href="/contact?subject=dining">{t("Contact the team")}</TextLink> }}
        footnote={<PhotoCredits credits={menuPhotoCredits(cats)} bare />}
      />
    </div>
  );
}
