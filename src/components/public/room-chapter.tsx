import { getT } from "@/i18n/server";
import { englishT, type T } from "@/i18n/translate";
import { cn } from "@/lib/utils";
import { LinkButton, PriceTag, TextLink, typeScale } from "./kit";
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

/** One room type on /rooms: its photographs to swipe through, then its name and price on one line, its facts and the way to book. Types stand side by side. */
export async function RoomChapter({ room }: { room: RoomCardData & { photos: { src: string; alt: string }[] } }) {
  const t = await getT();
  const href = `/rooms/${room.slug}`;
  const titleId = `${room.slug}-title`;
  const name = t(room.name);
  const facts = [guestsLine(room, t), room.bedType ? t(room.bedType) : "", room.sizeSqm ? `${room.sizeSqm} m²` : "", includesLine(room.amenities, t)].filter(Boolean);
  const label = <span className="sr-only">{t(": {name}", { name })}</span>;

  return (
    <article id={`type-${room.slug}`} aria-labelledby={titleId} className="flex min-w-0 scroll-mt-header flex-col">
      {room.photos.length > 0 && <RoomPhotos photos={room.photos} label={t("{name} photos", { name })} className="aspect-[4/3] rounded-[14px]" />}
      <div className="mt-5 flex items-start justify-between gap-5">
        <h2 id={titleId} className={typeScale.subheading}>{name}</h2>
        <PriceTag
          className="shrink-0 justify-end pt-0.5"
          size="sm"
          amount={room.net}
          was={room.net < room.baseRate ? room.baseRate : null}
        />
      </div>
      {room.net < room.baseRate && room.promo && <p className="mt-1 text-sm text-pub-eyebrow">{t("{promo} · website rate", { promo: promoText(room.promo, t) })}</p>}
      {room.shortDescription && <p className={cn(typeScale.body, "mt-1.5 text-pub-muted")}>{t(room.shortDescription)}</p>}
      <p className="mt-2 text-[15px] leading-relaxed text-pub-muted">{facts.join(" · ")}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-4">
        <LinkButton href={`/book?type=${room.slug}`}>{t("Book this room")}{label}</LinkButton>
        <TextLink href={href}>{t("Room details")}{label}</TextLink>
      </div>
    </article>
  );
}
