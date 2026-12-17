import type { Metadata } from "next";
import { getSiteContent } from "@/server/services/site-content";
import { LinkButton, TextLink, containers, typeScale } from "@/components/public/kit";
import { cn } from "@/lib/utils";
import { Mosaic } from "@/components/public/home/mosaic";
import { PageEnd, PageTop } from "@/components/public/page-top";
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
      <PageTop id="gallery-title" title={p.title}><p className={cn(typeScale.lede, "text-pub-muted")}>{p.intro}</p></PageTop>
      <section aria-labelledby="gallery-title" className={cn(containers.page, "")}>
        <Mosaic label={t("Photographs of the hotel")} images={c.gallery.map((g) => ({ src: g.src, alt: g.alt, width: g.width ?? 1920, height: g.height ?? 1280 }))} />
      </section>
      <PageEnd id="gallery-cta" title={t("See you soon")}>
        <LinkButton href="/book">{t("Book your stay")}</LinkButton>
        <TextLink href="/rooms">{t("See the rooms")}</TextLink>
      </PageEnd>
    </>
  );
}
