import type { Metadata } from "next";
import { getSettings } from "@/server/settings";
import { publicMenu } from "@/server/services/restaurant";
import { mediaUrl } from "@/server/services/media";
import { getSiteContent } from "@/server/services/site-content";
import { cn } from "@/lib/utils";
import { ILLUSTRATIVE } from "@/components/public/content";
import {
  Actions,
    Heading,
  HudLabel,
  MediaFrame,
  InfoList,
  Lede,
  LinkButton,
    Reveal,
  Section,
  SectionIntro,
  TextLink,
  containers,
  rhythm,
  typeScale,
} from "@/components/public/kit";
import { DayTimeline } from "@/components/public/dining/day-timeline";
import { DiningHero } from "@/components/public/dining/dining-hero";
import { DiningNav } from "@/components/public/dining/dining-nav";
import { DishRail } from "@/components/public/dining/dish-rail";
import { diningHours } from "@/components/public/dining/facts";
import { HeroPanel } from "@/components/public/dining/hud";
import { buildMenuSections, creditsFor, kitchenDishes } from "@/components/public/dining/menu-data";
import { ClosingBand } from "@/components/public/closing-band";
import { PhotoCredits } from "@/components/public/dining/photo-credits";
import { RoomService } from "@/components/public/dining/room-service";
import { altZh } from "@/components/public/content.zh-CN";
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

/**
 * The restaurant as part of the stay: the room in a photograph (a glass HUD card with the live
 * local time and the day's meals or the hours the hotel set; Restaurant / Room service / Drinks on
 * the foot of the photo) · real dishes and prices from the live menu (each opens its card on
 * /menu) · the cuisines drifting by, the day as a timeline beside layered photographs · room
 * service and how it works · a word with the team over an evening photograph.
 * Copy comes from the CMS (pages.restaurant); its lists render at any length. Stock photos are
 * tagged "Illustrative", and the dish photos shown here are credited at the foot of the page.
 */
export default async function RestaurantPage({ params }: PageProps<"/[lang]/restaurant">) {
  await pageLocale(params);
  const t = await getT();
  // Stock photos keep their description in the visitor's language.
  const alt = (a: string) => (t.locale === "zh-CN" ? altZh(a) : a);
  const [c, s, cats] = await Promise.all([getSiteContent(), getSettings(), publicMenu()]);
  const p = c.pages.restaurant;
  const sections = buildMenuSections(cats, mediaUrl);
  const dishes = kitchenDishes(cats, sections, 6);
  const food = sections.filter((x) => x.kind === "FOOD");
  const firstFood = food[0] ?? sections[0];
  const orderHref = firstFood ? `/menu#${firstFood.slug}` : "/menu";
  const hours = diningHours(s);
  const credits = creditsFor(dishes.map((d) => ({ name: d.name, src: d.image.src })));
  const evening = ILLUSTRATIVE.dinnerCityNight;
  const lounge = ILLUSTRATIVE.restaurantLounge;

  return (
    <>
      <DiningHero
        id="restaurant-title"
        kicker={p.kicker}
        title={p.title}
        intro={<p>{p.intro}</p>}
        image={{ src: ILLUSTRATIVE.restaurantWarm.src, alt: alt(ILLUSTRATIVE.restaurantWarm.alt) }}
        imageTall={{ src: lounge.src, alt: alt(lounge.alt) }}
        alt={t("The restaurant at The Grand Villa Hotel")}
        focal="50% 62%"
        focalWide="50% 55%"
        panel={
          <HeroPanel title={t("Opening hours")} rows={hours.map((h) => ({ label: t(h.label), value: t(h.value) }))} />
        }
        nav={<DiningNav active="restaurant" />}
      >
        <Actions className={rhythm.beforeActions}>
          <LinkButton href="/menu" icon="arrow">
            {t("Explore the menu")}
          </LinkButton>
          <TextLink href={orderHref}>{t("Order now")}</TextLink>
        </Actions>
      </DiningHero>

      {/* From the kitchen: where the menu travels, then real dishes with their prices. */}
      <Section
        labelledBy="kitchen-title"
      >
        <SectionIntro
          align="split"
          title={p.cuisinesTitle}
          id="kitchen-title"
          lede={
            <>
              <p>{p.cuisinesBody}</p>
              {p.cuisines.length > 0 && <InfoList className="mt-5" items={p.cuisines.map((x) => ({ label: x }))} />}
            </>
          }
          actions={<TextLink href="/menu">{t("See every dish and price")}</TextLink>}
        />
        {dishes.length > 0 && (
          <Reveal className={rhythm.afterIntro}>
            <DishRail dishes={dishes} />
          </Reveal>
        )}
      </Section>

      {/* Morning to night: the meals, the hours and dietary options beside a set table. */}
      <Section tone="night" width="bleed" labelledBy="day-title" className="overflow-hidden">
        <div className={containers.default}>
          <div className="grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
            <Reveal className="min-w-0 lg:col-span-5">
                            <Heading id="day-title" className={rhythm.afterEyebrow}>
                {p.mealsTitle}
              </Heading>
              <Lede className={rhythm.afterHeading}>{p.breakfastNote}</Lede>
              <DayTimeline items={p.meals} className="mt-8" />
              {hours.length > 0 && (
                <div className="mt-8 flex flex-col gap-3">
                  <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{t("Opening hours")}</p>
                  {hours.map((h) => (
                    <HudLabel key={h.label} as="p">
                      {t(h.label)} · {t(h.value)}
                    </HudLabel>
                  ))}
                </div>
              )}
              {p.dietary.length > 0 && (
                <div className="mt-8">
                  <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{t("Dietary options")}</p>
                  <InfoList items={p.dietary.map((d) => ({ label: d }))} className="mt-3" />
                </div>
              )}
            </Reveal>
            <div className="min-w-0 lg:col-span-6 lg:col-start-7">
              <MediaFrame src={evening.src} alt={alt(evening.alt)} ratio="4/3" rounded="soft" sizes="(min-width: 1024px) 46vw, 100vw" />
            </div>
          </div>
        </div>
      </Section>

      {/* Room service: the same menu, to a guest's room (ordered from the room's own QR card). */}
      <RoomService
        id="room-service"
        titleId="room-service-title"
        title={t("The same menu, in your room")}
        lede={t("Staying with us? Scan the QR card in your room — we bring your order up and add it to your room bill, settled at check-out.")}
        fee={s.roomServiceFee}
        actions={
          <>
            <LinkButton href="/book" icon="arrow">
              {t("Book your stay")}
            </LinkButton>
            <TextLink href="/menu">{t("Explore the menu")}</TextLink>
          </>
        }
      />

      {/* A word with the team: celebrations, working lunches — on glass over an evening photograph. */}
      <ClosingBand image={ILLUSTRATIVE.restaurantLounge.src} labelledBy="plan-title">
        <Heading id="plan-title">
          {p.closingTitle}
        </Heading>
        <p className={cn(typeScale.body, "mt-3 text-pub-muted")}>{p.closingBody}</p>
        <Actions className="mt-7">
          <LinkButton href="/contact?subject=dining" icon="arrow">
            {t("Contact the team")}
          </LinkButton>
        </Actions>
      </ClosingBand>
      {credits.length > 0 && <div className={cn(containers.wide, "py-6")}><PhotoCredits credits={credits} bare /></div>}
    </>
  );
}
