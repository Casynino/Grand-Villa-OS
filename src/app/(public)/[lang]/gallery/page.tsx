import type { Metadata } from "next";
import { getSiteContent } from "@/server/services/site-content";
import { Actions, Heading, LinkButton, Section, TextLink } from "@/components/public/kit";
import { ClosingBand } from "@/components/public/closing-band";
import { GalleryGrid } from "@/components/public/gallery-grid";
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
      <Section tone="paper" labelledBy="gallery-title">
        <GalleryGrid images={c.gallery.map((g) => ({ src: g.src, alt: g.alt, width: g.width ?? 1920, height: g.height ?? 1280 }))} />
      </Section>
      <ClosingBand image="/images/hotel/entrance.webp" labelledBy="gallery-cta">
        <Heading id="gallery-cta">{t("See you soon")}</Heading>
        <Actions className="mt-7">
          <LinkButton href="/book">{t("Book your stay")}</LinkButton>
          <TextLink href="/rooms">{t("See the rooms")}</TextLink>
        </Actions>
      </ClosingBand>
    </>
  );
}
