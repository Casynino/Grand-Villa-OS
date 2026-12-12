import Image from "next/image";
import Link from "next/link";
import { Actions, LinkButton, Section, SectionIntro, TextLink, focusRing } from "@/components/public/kit";
import { getT } from "@/i18n/server";

/** A page that does not exist: what happened and the two ways on. */
export default async function NotFound() {
  const t = await getT();
  return (
    <main className="pub-site flex min-h-svh flex-1 flex-col bg-night">
      <Section
        tone="night"
        glow="sky"
        width="narrow"
        labelledBy="not-found-title"
        className="flex flex-1 flex-col justify-center overflow-hidden pb-[calc(4rem+env(safe-area-inset-bottom))]"
        containerClassName="flex flex-col items-center"
      >
        <Link href="/" className={`rounded-full ${focusRing}`}>
          <Image src="/brand/logo-192.png" alt={t("The Grand Villa Hotel — home")} width={72} height={72} className="size-16 sm:size-[4.5rem]" />
        </Link>
        <SectionIntro
          align="center"
          as="h1"
          eyebrow={t("Page not found")}
          id="not-found-title"
          title={t("We couldn’t find that page")}
          lede={t("The link may be old or mistyped. Let’s get you back to the hotel.")}
          className="mt-6 sm:mt-8"
        />
        <Actions align="center" className="mt-8">
          <LinkButton href="/" icon="arrow">{t("Back to home")}</LinkButton>
          <TextLink href="/book">{t("Book your stay")}</TextLink>
        </Actions>
      </Section>
    </main>
  );
}
