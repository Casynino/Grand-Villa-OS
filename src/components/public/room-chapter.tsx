import { ViewTransition } from "react";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { englishT, type T } from "@/i18n/translate";
import { cn } from "@/lib/utils";
import { InfoList, LinkButton, MediaFrame, PriceTag, TextLink, typeScale } from "./kit";
import { roomLook } from "./room-look";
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
export async function RoomChapter({ room, reverse = false }: { room: RoomCardData; reverse?: boolean }) {
  const t = await getT();
  const href = `/rooms/${room.slug}`;
  const titleId = `${room.slug}-title`;
  const discounted = room.net < room.baseRate;
  const name = t(room.name);
  const includes = includesLine(room.amenities, t);
  const facts = [guestsLine(room, t), room.bedType ? t(room.bedType) : "", room.sizeSqm ? `${room.sizeSqm} m²` : "", includes].filter(Boolean);

  return (
    <section id={`type-${room.slug}`} {...roomLook(room.slug)} aria-labelledby={titleId} className="relative scroll-mt-header text-pub-fg">
      <article className="grid lg:min-h-[max(34rem,86svh)] lg:grid-cols-12">
        <Link href={href} tabIndex={-1} aria-hidden="true" className={cn("relative block min-h-[66vw] min-w-0 sm:min-h-[50vw] lg:col-span-8 lg:min-h-0", reverse && "lg:order-2")}>
          {room.image && (
            <ViewTransition name={`room-${room.slug}`} share="gvh-morph" default="none">
              <MediaFrame src={room.image} alt="" ratio="fill" sizes="(min-width: 1024px) 67vw, 100vw" zoom />
            </ViewTransition>
          )}
        </Link>
        <div className="flex min-w-0 flex-col px-4 pb-12 pt-8 sm:px-8 lg:col-span-4 lg:justify-between lg:gap-10 lg:px-10 lg:py-12">
          <div>
            <h2 id={titleId} className={typeScale.heading}>{name}</h2>
            {room.shortDescription && <p className={cn(typeScale.lede, "mt-4 max-w-[30rem] text-pub-muted")}>{t(room.shortDescription)}</p>}
            <InfoList items={facts.map((label) => ({ label }))} className="mt-4" />
          </div>
          <div>
            <PriceTag
              className="mt-7"
              size="lg"
              amount={room.net}
              was={discounted ? room.baseRate : null}
              note={discounted && room.promo ? <span className="text-pub-eyebrow">{t("{promo} · website rate", { promo: promoText(room.promo, t) })}</span> : undefined}
            />
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <LinkButton href={`/book?type=${room.slug}`}>
                {t("Book this room")}<span className="sr-only">{t(": {name}", { name })}</span>
              </LinkButton>
              <TextLink href={href}>
                {t("Room details")}<span className="sr-only">{t(": {name}", { name })}</span>
              </TextLink>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
