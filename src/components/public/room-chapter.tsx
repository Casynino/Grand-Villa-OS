import { ViewTransition } from "react";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { englishT, type T } from "@/i18n/translate";
import { cn } from "@/lib/utils";
import { InfoList, LinkButton, MediaFrame, PriceTag, Section, TextLink, typeScale } from "./kit";
import { promoText, type RoomCardData } from "./room-card";

/** "Up to 2 adults · 1 child" — from the database only. Pass the person's translator (English without one). */
export function guestsLine(room: Pick<RoomCardData, "maxAdults" | "maxChildren">, t: T = englishT) {
  const adults = t.plural(room.maxAdults, "Up to {n} adult", "Up to {n} adults");
  return room.maxChildren > 0 ? `${adults} · ${t.plural(room.maxChildren, "{n} child", "{n} children")}` : adults;
}

/** "Breakfast · Wi-Fi" when the room type has them. */
export function includesLine(amenities: { code: string }[], t: T = englishT) {
  const codes = new Set(amenities.map((a) => a.code));
  return [codes.has("BREAKFAST") && t("Breakfast"), codes.has("WIFI") && "Wi-Fi"].filter(Boolean).join(" · ");
}

/** One room type on /rooms: its photograph on one side, its name, facts, price and two ways on at the other. */
export async function RoomChapter({ room, tone, reverse = false }: { room: RoomCardData; tone: "night" | "paper"; reverse?: boolean }) {
  const t = await getT();
  const href = `/rooms/${room.slug}`;
  const titleId = `${room.slug}-title`;
  const discounted = room.net < room.baseRate;
  const name = t(room.name);
  const includes = includesLine(room.amenities, t);
  const facts = [guestsLine(room, t), room.bedType ? t(room.bedType) : "", room.sizeSqm ? `${room.sizeSqm} m²` : "", includes].filter(Boolean);

  return (
    <Section id={`type-${room.slug}`} tone={tone} space="md" width="wide" labelledBy={titleId}>
      <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
        <Link href={href} tabIndex={-1} aria-hidden="true" className={cn("block min-w-0 lg:col-span-7", reverse && "lg:order-2")}>
          {room.image ? (
            <ViewTransition name={`room-${room.slug}`} share="gvh-morph" default="none">
              <MediaFrame src={room.image} alt="" ratio="3/2" rounded="soft" sizes="(min-width: 1024px) 56vw, 100vw" />
            </ViewTransition>
          ) : (
            <div className="aspect-[3/2] rounded-[0.375rem] bg-pub-fg/[0.06]" />
          )}
        </Link>
        <div className="min-w-0 lg:col-span-5">
          <h2 id={titleId} className={typeScale.heading}>{name}</h2>
          {room.shortDescription && <p className={cn(typeScale.lede, "mt-3 max-w-[30rem] text-pub-muted")}>{t(room.shortDescription)}</p>}
          <InfoList items={facts.map((label) => ({ label }))} className="mt-4" />
          <PriceTag
            className="mt-6"
            size="lg"
            amount={room.net}
            was={discounted ? room.baseRate : null}
            note={discounted && room.promo ? <span className="text-pub-eyebrow">{t("{promo} · website rate", { promo: promoText(room.promo, t) })}</span> : undefined}
          />
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <LinkButton href={`/book?type=${room.slug}`}>
              {t("Book this room")}<span className="sr-only">{t(": {name}", { name })}</span>
            </LinkButton>
            <TextLink href={href}>
              {t("Room details")}<span className="sr-only">{t(": {name}", { name })}</span>
            </TextLink>
          </div>
        </div>
      </article>
    </Section>
  );
}
