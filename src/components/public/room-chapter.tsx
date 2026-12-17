import { ViewTransition } from "react";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { englishT, type T } from "@/i18n/translate";
import { cn } from "@/lib/utils";
import { LinkButton, MediaFrame, PriceTag, TextLink, containers, typeScale } from "./kit";
import { RoomPhotos } from "./home/room-photos";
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

/** One room type on /rooms: its photographs hung together, and its name, facts and price on the page itself under them. */
export async function RoomChapter({ room, reverse = false }: { room: RoomCardData & { photos: { src: string; alt: string }[] }; reverse?: boolean }) {
  const t = await getT();
  const href = `/rooms/${room.slug}`;
  const titleId = `${room.slug}-title`;
  const discounted = room.net < room.baseRate;
  const name = t(room.name);
  const includes = includesLine(room.amenities, t);
  const facts = [guestsLine(room, t), room.bedType ? t(room.bedType) : "", room.sizeSqm ? `${room.sizeSqm} m²` : "", includes].filter(Boolean);
  const [first, ...rest] = room.photos;
  const side = rest.slice(0, 2);
  const frame = "relative block min-h-0 overflow-hidden rounded-[16px]";

  return (
    <section id={`type-${room.slug}`} aria-labelledby={titleId} className={cn(containers.page, "scroll-mt-header pb-14 text-pub-fg lg:pb-24")}>
      {room.photos.length > 0 && <RoomPhotos photos={room.photos} label={t("{name} photos", { name })} className="aspect-[4/3] rounded-[16px] lg:hidden" />}
      {first && (
        <div className={cn("hidden h-[min(34rem,66svh)] gap-4 lg:grid", side.length ? (reverse ? "grid-cols-[1fr_2.15fr]" : "grid-cols-[2.15fr_1fr]") : "grid-cols-1")}>
          <Link href={href} tabIndex={-1} aria-hidden="true" className={cn(frame, reverse && "order-2")}>
            <ViewTransition name={`room-${room.slug}`} share="gvh-morph" default="none">
              <MediaFrame src={first.src} alt="" ratio="fill" sizes="50rem" focal="50% 60%" zoom />
            </ViewTransition>
          </Link>
          {side.length > 0 && (
            <div className={cn("grid gap-4", side.length > 1 && "grid-rows-2")}>
              {side.map((x) => <div key={x.src} className={frame}><MediaFrame src={x.src} alt={x.alt} ratio="fill" sizes="24rem" /></div>)}
            </div>
          )}
        </div>
      )}
      <div className="mt-5 grid gap-5 lg:mt-7 lg:grid-cols-[1.25fr_0.75fr_auto] lg:items-start lg:gap-14">
        <div className="min-w-0">
          <h2 id={titleId} className={typeScale.heading}>{name}</h2>
          {room.shortDescription && <p className={cn(typeScale.body, "mt-2 max-w-[30rem] text-pub-muted")}>{t(room.shortDescription)}</p>}
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-pub-muted lg:block lg:space-y-1.5 lg:pt-2">
          {facts.map((x) => <li key={x}>{x}</li>)}
        </ul>
        <div className="lg:text-right">
          <PriceTag
            className="lg:justify-end"
            size="lg"
            amount={room.net}
            was={discounted ? room.baseRate : null}
            note={discounted && room.promo ? <span className="text-pub-eyebrow">{t("{promo} · website rate", { promo: promoText(room.promo, t) })}</span> : undefined}
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 lg:justify-end">
            <LinkButton href={`/book?type=${room.slug}`}>
              {t("Book this room")}<span className="sr-only">{t(": {name}", { name })}</span>
            </LinkButton>
            <TextLink href={href}>
              {t("Room details")}<span className="sr-only">{t(": {name}", { name })}</span>
            </TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
