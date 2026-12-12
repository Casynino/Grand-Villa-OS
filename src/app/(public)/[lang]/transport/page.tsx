import type { Metadata } from "next";
import { businessToday, getSettings } from "@/server/settings";
import { transportServices } from "@/server/services/transport";
import { onlinePayAvailable } from "@/server/services/online-pay";
import { getSiteContent } from "@/server/services/site-content";
import { isFromPrice } from "@/lib/transport-meta";
import { cn } from "@/lib/utils";
import { telHref, whatsappHref } from "@/components/public/contact";
import { ILLUSTRATIVE } from "@/components/public/content";
import {
  Accent,
  Actions,
      Heading,
  HudLabel,
    LinkButton,
    PriceTag,
  Reveal,
  Section,
    SectionIntro,
  TextLink,
    rhythm,
  typeScale,
} from "@/components/public/kit";
import { ClosingBand } from "@/components/public/closing-band";
import { PageHero } from "@/components/public/page-hero";
import { Steps } from "@/components/public/services/steps";
import { TransportRequest } from "@/components/public/transport-request";
import { altZh } from "@/components/public/content.zh-CN";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/transport">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Airport Pickup & Guest Transport"),
    description: t("Airport pickup from Julius Nyerere International Airport to The Grand Villa Hotel, airport drop-offs and trips in Dar es Salaam. Request online — no account needed."),
    alternates: { canonical: "/transport" },
  };
}

/**
 * Transport as a hotel service ("Arrive without the stress"): the photograph with the pickup price ·
 * 01 the route — a HUD map from the airport to our door (the real distance, the hotel at its real
 * coordinates, a lit comet on the road) and how it works as a process track · #request — the request
 * form in a glass console over the city (services and prices from Staff → Transport; ?service=
 * preselects one) · a quiet line for travellers who need a car today. The request stays pending
 * until we confirm.
 */
export default async function TransportPage({ params, searchParams }: PageProps<"/[lang]/transport">) {
  await pageLocale(params);
  const [services, s, today, sp, c, t] = await Promise.all([transportServices({ publicOnly: true }), getSettings(), businessToday(), searchParams, getSiteContent(), getT()]);
  const online = services.length > 0 ? await onlinePayAvailable("transport", s) : false;
  const pickup = services.find((x) => x.type === "AIRPORT_PICKUP");
  const contact = s.whatsapp
    ? { href: whatsappHref(s.whatsapp, "Hello The Grand Villa Hotel, I would like to arrange transport."), label: t("WhatsApp us"), external: true }
    : s.phone
      ? { href: telHref(s.phone), label: t("Call us"), external: false }
      : { href: "/contact?subject=transfer", label: t("Send us a message"), external: false };
  const external = contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  const newTab = contact.external && <span className="sr-only"> {t("(opens in a new tab)")}</span>;
  const call = s.whatsapp && s.phone ? { href: telHref(s.phone), label: t("Call {phone}", { phone: s.phone }) } : null;
  const km = c.facts.airportKm;
  // The site's own photo descriptions, in the visitor's language.
  const alt = (a: string) => (t.locale === "zh-CN" ? altZh(a) : a);

  return (
    <>
      <PageHero
        kicker={t("Airport pickup & transport")}
        title={t("Arrive without the stress")}
        image={ILLUSTRATIVE.darCityAerial.src}
        imageAlt={alt(ILLUSTRATIVE.darCityAerial.alt)}
        focal="50% 60%"
        scrim="strong"
        id="transport-title"
        intro={<p>{km > 0 ? t("About {airportKm} km from the airport to our door — with a hotel driver waiting at arrivals.", { airportKm: km }) : t("Tell us your flight or pickup time and we will let you know how we can help with the ride.")}</p>}
      >
        {pickup && (
          <PriceTag className="mt-6" amount={pickup.price} from={isFromPrice(pickup.type, pickup.options.length)} unit={t("pickup")} />
        )}
        <Actions className="mt-7 sm:mt-8">
          <LinkButton href="#request" icon="arrow">{pickup ? t("Request airport pickup") : t("Request transport")}</LinkButton>
          <TextLink href={contact.href} {...external}>
            {contact.label}
            {newTab}
          </TextLink>
        </Actions>
      </PageHero>

      {/* 01 · The route: airport → our door on a HUD map, then how it works as a process track. */}
      <Section
        tone="night"
        pattern="contour"
        labelledBy="how-title"
      >
        <Reveal>
          <SectionIntro
            align="split"
            eyebrow={t("How it works")}
            id="how-title"
            title={t.rich("From arrivals <accent>to our door</accent>", { accent: (x) => <Accent>{x}</Accent> })}
            lede={t("Airport pickups, drop-offs and trips around Dar es Salaam with the hotel’s own drivers.")}
          />
        </Reveal>
        <Reveal className="mt-12 sm:mt-16 lg:mt-20">
          <Steps
            layout="track"
            items={[
              { title: t("Tell us when"), body: t("Send your flight or pickup time below — no account needed.") },
              { title: t("We confirm with you"), body: t("Reception calls or messages you to confirm the time, the place and the price.") },
              { title: t("Your driver is there"), body: t("For airport pickups we wait at arrivals — tell us if you would like a name sign.") },
            ]}
          />
        </Reveal>
      </Section>

      {/* #request · the request console in glass, over the city. */}
      <Section id="request" labelledBy="request-title">
          <SectionIntro
            id="request-title"
            title={t("Tell us where and when")}
            lede={t("No account needed. We call or WhatsApp you to confirm — your request is confirmed only then.")}
          />
          <div className={rhythm.afterIntro}>
            {services.length > 0 ? (
              <TransportRequest
                services={services.map((x) => ({
                  id: x.id,
                  // The hotel's own services, in the visitor's language.
                  name: t(x.name),
                  description: x.description ? t(x.description) : x.description,
                  type: x.type,
                  price: x.price,
                  options: x.options.map((o) => ({ id: o.id, name: t(o.name), description: o.description ? t(o.description) : o.description, price: o.price })),
                }))}
                today={today}
                initial={typeof sp.service === "string" ? sp.service : null}
                online={online}
              />
            ) : (
              <div className="max-w-xl border-t border-pub-line pt-8">
                <p className={cn(typeScale.lede, "text-pub-muted")}>{t("Transport requests are paused right now — please call us.")}</p>
                <Actions className="mt-6">
                  <TextLink href={contact.href} {...external}>
                    {contact.label}
                    {newTab}
                  </TextLink>
                </Actions>
              </div>
            )}
          </div>
      </Section>

      {/* What next, when the trip is today: the closing moment at the hotel's own gate (where the driver brings you). */}
      <ClosingBand image="/images/villa/arrival.webp" focal="62% 50%" labelledBy="today-title">
        {s.receptionHours && <HudLabel className="mb-5">{t("Reception · {hours}", { hours: t(s.receptionHours) })}</HudLabel>}
        <Heading id="today-title" className="max-w-xl">
          {t.rich("Travelling <accent>today?</accent>", { accent: (x) => <Accent>{x}</Accent> })}
        </Heading>
        <p className={cn(typeScale.lede, "mt-4 max-w-md text-pub-muted")}>{t("Call or WhatsApp us — we arrange it directly.")}</p>
        <Actions className={rhythm.beforeActions}>
          <LinkButton href={contact.href} {...external}>
            {contact.label}
            {newTab}
          </LinkButton>
          {call && <TextLink href={call.href}>{call.label}</TextLink>}
        </Actions>
      </ClosingBand>
    </>
  );
}
