import type { Metadata } from "next";
import { getSiteContent } from "@/server/services/site-content";
import { Actions, Heading, LinkButton, TextLink, containers } from "@/components/public/kit";
import { cn } from "@/lib/utils";
import { ClosingBand } from "@/components/public/closing-band";
import { Mosaic } from "@/components/public/home/mosaic";
import { PageHero } from "@/components/public/page-hero";
import { getT, pageLocale } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/gallery">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: t("Gallery"),
    description: t("Photos of the building, rooms, bathrooms, reception and restaurant at The Grand Villa Hotel, Makumbusho, Dar es Salaam."),
    alternates: { canonical: "/gallery" },
  };
}

/** The house in pictures: the hotel's photographs, managed in Staff → Website. */
export default async function GalleryPage({ params }: PageProps<"/[lang]/gallery">) {
  await pageLocale(params);
  const [c, t] = await Promise.all([getSiteContent(), getT()]);
  const p = c.pages.gallery;
  return (
    <>
      <PageHero id="gallery-title" kicker={p.kicker} title={p.title} image={p.image.src} imageAlt={p.image.alt} intro={<p>{p.intro}</p>} />
      <section aria-labelledby="gallery-title" className={cn(containers.page, "pb-14 lg:pb-20")}>
        <Mosaic label={t("Photographs of the hotel")} images={c.gallery.map((g) => ({ src: g.src, alt: g.alt, width: g.width ?? 1920, height: g.height ?? 1280 }))} />
      </section>
      <ClosingBand image="/images/hotel/palm-front.webp" labelledBy="gallery-cta">
        <Heading id="gallery-cta">{t("See you soon")}</Heading>
        <Actions className="mt-7">
          <LinkButton href="/book">{t("Book your stay")}</LinkButton>
          <TextLink href="/rooms">{t("See the rooms")}</TextLink>
        </Actions>
      </ClosingBand>
    </>
  );
}
