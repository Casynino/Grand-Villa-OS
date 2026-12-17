import { publicMeetingRoom } from "@/server/services/booking-requests";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon, TikTokIcon, socialHandle } from "@/components/public/social-icons";
import { getSettings } from "@/server/settings";
import { bookingWindow } from "@/server/services/public-booking";
import { cn } from "@/lib/utils";
import { addressLines, contentVars, telHref, whatsappHref } from "@/components/public/contact";
import { fill } from "@/components/public/content";
import { ContactForm } from "@/components/public/contact-form";
import { getSiteContent } from "@/server/services/site-content";
import { HotelJsonLd } from "@/components/public/hotel-jsonld";
import { InfoList, LinkButton, TextLink, containers, focusRing, typeScale } from "@/components/public/kit";
import { PageEnd, PageTop } from "@/components/public/page-top";
import type { Channel } from "@/components/public/services/channel-list";
import { MAP_LINK_URL } from "@/components/public/site-config";
import { sendContactMessage } from "./actions";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Contact & location"),
    description: t("Contact The Grand Villa Hotel at Makumbusho, Dar es Salaam. Phone, WhatsApp, email, map and enquiry form."),
    alternates: { canonical: "/contact" },
  };
}

/** The map is centred on the hotel's own listing, so the console's reticle sits on the hotel's pin. */
const mapEmbed = (hotelName: string) => `https://www.google.com/maps?q=${encodeURIComponent(`${hotelName}, Makumbusho, Dar es Salaam`)}&output=embed`;

/** Contact: the direct lines (only what is set in Settings) beside the enquiry form (#message; ?subject= preselects the topic), then the map and the way there. */
export default async function ContactPage({ params, searchParams }: PageProps<"/[lang]/contact">) {
  await pageLocale(params);
  const sp = await searchParams;
  const subject = Array.isArray(sp.subject) ? sp.subject[0] : sp.subject;
  const [settings, c, t, meeting] = await Promise.all([getSettings(), getSiteContent(), getT(), publicMeetingRoom()]);
  const p = c.pages.contact;
  const w = bookingWindow(settings);
  const address = addressLines(settings);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const f = (s: string) => fill(s, contentVars(settings, { airportKm: c.facts.airportKm }));

  const channels: Channel[] = [
    settings.phone && { key: "call", icon: Phone, label: t("Call"), value: settings.phone, href: telHref(settings.phone) },
    settings.whatsapp && { key: "whatsapp", icon: MessageCircle, label: "WhatsApp", value: t("Chat with the front desk"), href: whatsappHref(settings.whatsapp), external: true },
    settings.email && { key: "email", icon: Mail, label: t("Email"), value: settings.email, href: `mailto:${settings.email}` },
    settings.instagramUrl && { key: "instagram", icon: InstagramIcon, label: "Instagram", value: socialHandle(settings.instagramUrl), href: settings.instagramUrl, external: true },
    settings.tiktokUrl && { key: "tiktok", icon: TikTokIcon, label: "TikTok", value: socialHandle(settings.tiktokUrl), href: settings.tiktokUrl, external: true },
  ].filter(Boolean) as Channel[];

  return (
    <>
      <HotelJsonLd settings={settings} baseUrl={baseUrl} content={c} />
      <PageTop id="contact-title" title={p.title}>
        <p className={cn(typeScale.lede, "text-pub-muted")}>{p.intro}</p>
      </PageTop>

      {/* The direct lines and the facts of arriving on one side, the form on the other, both straight on the page. */}
      <div className={cn(containers.page, "grid gap-12 text-pub-fg lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20")}>
        <div className="min-w-0">
          {channels.length > 0 && (
            <ul className="border-t border-pub-line">
              {channels.map(({ key, icon: Icon, label, value, href, external }) => (
                <li key={key}>
                  <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={cn("flex min-h-[4.25rem] items-center gap-4 border-b border-pub-line py-3", focusRing)}>
                    <Icon className="size-5 shrink-0 text-pub-eyebrow" strokeWidth={1.6} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-pub-muted">{label}</span>
                      <span className="block text-[16px] font-medium [overflow-wrap:anywhere]">{value}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-pub-eyebrow" strokeWidth={1.8} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <InfoList
            variant="rows"
            className={channels.length > 0 ? "mt-8" : undefined}
            items={[
              { label: t("Check-in"), value: t("From {time}", { time: w.checkInTime }) },
              { label: t("Check-out"), value: t("By {time}", { time: w.checkoutTime }) },
              ...(settings.receptionHours ? [{ label: t("Reception"), value: t(settings.receptionHours) }] : []),
              ...(c.facts.airportKm > 0 ? [{ label: t("Airport"), value: f(t("About {airportKm} km")) }] : []),
            ]}
          />
        </div>
        <section id="message" aria-labelledby="message-title" className="min-w-0 scroll-mt-header">
          <h2 id="message-title" className={cn(typeScale.heading, "mb-6")}>{t("Write to us")}</h2>
          <ContactForm action={sendContactMessage} defaultSubject={subject} meeting={!!meeting} />
        </section>
      </div>

      {/* Where the house is: the address, the way there, and the map. The street photo shows until the map has loaded. */}
      <section aria-labelledby="find-title" className={cn(containers.page, "pt-16 text-pub-fg lg:pt-24")}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-8">
          <div>
            <h2 id="find-title" className={typeScale.heading}>{c.home.location.title}</h2>
            {address.length > 0 && <address className={cn(typeScale.body, "mt-2 not-italic text-pub-muted")}>{address.join(", ")}</address>}
          </div>
          <TextLink href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer">{t("Get directions")}<span className="sr-only"> {t("(opens Google Maps)")}</span></TextLink>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] sm:aspect-[16/7]">
          <Image src="/images/hotel/street.webp" alt="" fill sizes="(min-width: 1024px) 72rem, 100vw" className="object-cover" />
          <iframe
            src={mapEmbed(settings.hotelName)}
            title={t("Map showing {hotel} near Makumbusho, Dar es Salaam", { hotel: settings.hotelName })}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        </div>
      </section>

      <PageEnd id="contact-cta" title={t.rich("Ready to stay <accent>with us?</accent>", { accent: (x) => <span className="text-pub-eyebrow">{x}</span> })} body={t("Choose your dates to see live prices for every room type.")}>
        <LinkButton href="/book">{t("Book your stay")}</LinkButton>
      </PageEnd>
    </>
  );
}
