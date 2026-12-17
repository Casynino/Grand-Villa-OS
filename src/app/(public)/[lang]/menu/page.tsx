import type { Metadata } from "next";
import { shareCard } from "@/lib/share-card";
import { getSettings } from "@/server/settings";
import { publicMenu } from "@/server/services/restaurant";
import { onlinePayAvailable } from "@/server/services/online-pay";
import { mediaUrl } from "@/server/services/media";
import { getSiteContent } from "@/server/services/site-content";
import { cn } from "@/lib/utils";
import { MenuBrowser } from "@/components/public/menu-browser";
import { telHref, whatsappHref } from "@/components/public/contact";
import { TextLink, typeScale } from "@/components/public/kit";
import { PageTop } from "@/components/public/page-top";
import { DiningStrip } from "@/components/public/dining/dining-strip";
import { diningHours } from "@/components/public/dining/facts";
import { buildMenuSections, menuPhotoCredits } from "@/components/public/dining/menu-data";
import { PhotoCredits } from "@/components/public/dining/photo-credits";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/menu">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Menu — Restaurant & Bar"),
    description: t("The Grand Villa Hotel menu: breakfast, local favourites, grills and mains, fresh juices, beers, wines, whiskies and spirits — with prices in TZS."),
    alternates: { canonical: "/menu" },
    ...shareCard("menu", t("Our menu — The Grand Villa Hotel"), t("Eat here or take out — order from our restaurant & bar online and pay by mobile money.")),
  };
}

/**
 * The restaurant and bar menu on a page of its own (shared links, QR cards): its name, then the menu at once. Every price comes
 * from the menu staff take orders with, and orders are placed right here. A room is only charged from the room's own QR card.
 * /menu?item=… opens a dish, /menu#<section> a section. Stock photographs are credited at the foot.
 */
export default async function MenuPage({ params, searchParams }: PageProps<"/[lang]/menu">) {
  await pageLocale(params);
  const t = await getT();
  const item = (await searchParams).item;
  const [cats, s, c] = await Promise.all([publicMenu(), getSettings(), getSiteContent()]);
  const contact = s.whatsapp ? whatsappHref(s.whatsapp, "Hello The Grand Villa Hotel restaurant, I would like to order:") : s.phone ? telHref(s.phone) : "/contact?subject=dining";
  const contactLabel = s.whatsapp ? t("WhatsApp us") : s.phone ? t("Call us") : t("Message us");
  const external = contact.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const sections = buildMenuSections(cats, mediaUrl);
  return (
    <div data-house="dining" data-tone="paper">
      <PageTop id="menu-title" title={t("The menu")} className="max-lg:bg-[var(--pub-paper)] max-lg:pb-2 max-lg:pt-[calc(var(--pub-header-h)+1.25rem)] lg:pb-12">
        <p className={cn(typeScale.lede, "text-pub-muted max-lg:hidden")}>{t("Choose a section, add what you like, and send your order from here.")}</p>
      </PageTop>
      <MenuBrowser sections={sections} whatsapp={s.whatsapp ?? null} roomServiceFee={s.roomServiceFee} initialItem={typeof item === "string" ? item : null} online={await onlinePayAvailable("restaurant", s)} />
      <DiningStrip
        hours={diningHours(s)}
        note={c.pages.restaurant.breakfastNote}
        fee={s.roomServiceFee}
        last={{
          title: t("Ask the team"),
          body: c.pages.restaurant.closingBody,
          action: <TextLink href={contact} {...external}>{contactLabel}{contact.startsWith("http") && <span className="sr-only"> {t("(opens in a new tab)")}</span>}</TextLink>,
        }}
        footnote={<PhotoCredits credits={menuPhotoCredits(cats)} bare />}
      />
    </div>
  );
}
