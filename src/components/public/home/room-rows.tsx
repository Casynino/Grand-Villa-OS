import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { TextLink, buttonClass, focusRing, typeScale } from "../kit";
import { PriceTag } from "../kit/price-tag";
import { roomFacts, type RoomCardData } from "../room-card";
import { RoomPhotos } from "./room-photos";

export type HomeRoom = RoomCardData & {
  /** Rooms of this kind free tonight; null when online booking is paused. */
  tonightFree: number | null;
  /** The hotel's photographs of this kind of room. */
  photos: { src: string; alt: string }[];
};

/** The kinds of room side by side: each one's photographs to swipe, and its name, price and ways on under them, on the page itself. */
export async function RoomStages({ rooms }: { rooms: HomeRoom[] }) {
  const t = await getT();
  return (
    <ul className={cn("grid gap-12 lg:gap-x-8 lg:gap-y-16", rooms.length > 1 && "md:grid-cols-2 md:gap-x-6")}>
      {rooms.map((r) => (
        <li key={r.slug} id={`stage-${r.slug}`} className="min-w-0">
          <RoomPhotos photos={r.photos} label={t("{name} photos", { name: r.name })} className="aspect-[4/3] rounded-[14px] lg:aspect-[5/4]" />
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className={cn(typeScale.subheading, "whitespace-nowrap")}>
              <Link href={`/rooms/${r.slug}`} className={cn("hover:underline hover:decoration-1 hover:underline-offset-4", focusRing)}>{r.name}</Link>
            </h3>
            <PriceTag size="sm" amount={r.net} was={r.baseRate > r.net ? r.baseRate : undefined} className="shrink-0" />
          </div>
          <p className="mt-1.5 text-[15px] text-pub-muted">
            {roomFacts(r, t).map((f) => f.label).join(" · ")}
            {r.tonightFree !== null && <> · <span className="text-pub-fg">{r.tonightFree > 0 ? t.plural(r.tonightFree, "{n} free tonight", "{n} free tonight") : t("Fully booked tonight")}</span></>}
          </p>
          <div className="mt-4 flex items-center gap-6">
            <Link href={`/book?type=${r.slug}`} className={buttonClass({})}>{t("Book this room")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></Link>
            <TextLink href={`/rooms/${r.slug}`}>{t("Room details")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></TextLink>
          </div>
        </li>
      ))}
    </ul>
  );
}
