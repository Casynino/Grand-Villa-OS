import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { MediaFrame, TextLink, buttonClass, focusRing, typeScale } from "../kit";
import { PriceTag } from "../kit/price-tag";
import { roomFacts, type RoomCardData } from "../room-card";
import { PLAIN_LOOK, ROOM_LOOK, roomLook } from "../room-look";
import { Cutout } from "./stage";

export type HomeRoom = RoomCardData & {
  /** Rooms of this kind free tonight; null when online booking is paused. */
  tonightFree: number | null;
};

/** Each kind of room has its own bed, lifted out of its photograph. A new kind of room shows its photograph. */
const BED: Record<string, { src: string; width: number; height: number }> = {
  "standard-room": { src: "/images/cut/amber-bed.webp", width: 1253, height: 671 },
  "premium-room": { src: "/images/cut/blue-bed.webp", width: 1500, height: 689 },
};

/** The kinds of room side by side: a tile in the colour of the room's curtains with its bed, then name, facts, price and booking. */
export async function RoomStages({ rooms }: { rooms: HomeRoom[] }) {
  const t = await getT();
  return (
    <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
      {rooms.map((r) => {
        const bed = BED[r.slug];
        const word = r.name.replace(/\s*Room$/i, "").replace(/客?房$/, "");
        return (
          <li key={r.slug} id={`stage-${r.slug}`} className="flex min-w-0 flex-col">
            <div {...roomLook(r.slug)} className="tile relative isolate flex aspect-[4/3] items-end justify-center overflow-hidden rounded-[4px] text-pub-fg sm:aspect-[16/11]">
              <p aria-hidden="true" style={{ color: (ROOM_LOOK[r.slug] ?? PLAIN_LOOK).word, "--n": Math.max(word.length, 5) } as React.CSSProperties} className="tile-word font-display absolute inset-x-0 top-[9%] select-none text-center">{word}</p>
              {bed ? (
                <Cutout {...bed} from={0.97} to={1.03} drift={2} sizes="(min-width: 768px) 36rem, 92vw" className="stage-cut relative mb-[7%] w-[90%]" />
              ) : r.image ? (
                <MediaFrame src={r.image} alt="" ratio="fill" sizes="(min-width: 768px) 36rem, 92vw" />
              ) : null}
              {r.tonightFree !== null && (
                <p className="absolute left-4 top-4 text-[13px] font-semibold sm:left-5 sm:top-5">{r.tonightFree > 0 ? t.plural(r.tonightFree, "{n} free tonight", "{n} free tonight") : t("Fully booked tonight")}</p>
              )}
            </div>
            <div className="mt-5 flex items-start justify-between gap-6">
              <div className="min-w-0">
                <h3 className={typeScale.subheading}>
                  <Link href={`/rooms/${r.slug}`} className={cn("hover:underline hover:decoration-1 hover:underline-offset-4", focusRing)}>{r.name}</Link>
                </h3>
                <p className="mt-1.5 text-sm text-pub-muted">{roomFacts(r, t).map((f) => f.label).join(" · ")}</p>
              </div>
              <PriceTag amount={r.net} was={r.baseRate > r.net ? r.baseRate : undefined} className="shrink-0" />
            </div>
            {r.shortDescription && <p className={cn(typeScale.body, "mt-3 max-w-[34rem] text-pub-muted")}>{r.shortDescription}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={`/book?type=${r.slug}`} className={buttonClass({})}>{t("Book this room")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></Link>
              <TextLink href={`/rooms/${r.slug}`}>{t("Room details")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></TextLink>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
