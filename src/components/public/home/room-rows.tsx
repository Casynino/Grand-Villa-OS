import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { MediaFrame, buttonClass, containers, focusRing, typeScale } from "../kit";
import { PriceTag } from "../kit/price-tag";
import { roomFacts, type RoomCardData } from "../room-card";
import { PLAIN_LOOK, ROOM_LOOK, roomLook } from "../room-look";
import { Cutout } from "./stage";

export type HomeRoom = RoomCardData & {
  /** Rooms of this kind free tonight; null when online booking is paused. */
  tonightFree: number | null;
};

/** Each kind of room has its own bed, lifted out of its photograph. A new kind of room shows its photograph. */
const BED: Record<string, { cut: { src: string; width: number; height: number }; className: string }> = {
  "standard-room": { cut: { src: "/images/cut/amber-bed.webp", width: 1253, height: 671 }, className: "lg:w-[min(64vw,68rem)]" },
  "premium-room": { cut: { src: "/images/cut/blue-bed.webp", width: 1500, height: 689 }, className: "lg:w-[min(68vw,74rem)]" },
};

/** The kinds of room as stages: one screen each, its name across the whole width and its bed in front of it. */
export async function RoomStages({ rooms }: { rooms: HomeRoom[] }) {
  const t = await getT();
  return (
    <ul>
      {rooms.map((r) => {
        const s = BED[r.slug];
        const word = r.name.replace(/\s*Room$/i, "").replace(/房$/, "");
        return (
          <li key={r.slug} id={`stage-${r.slug}`} data-stage {...roomLook(r.slug)}
            className="stage relative flex min-h-svh flex-col overflow-hidden text-pub-fg lg:sticky lg:top-0">
            <div className="relative flex flex-1 items-center justify-center pt-header">
              <p aria-hidden="true" style={{ color: (ROOM_LOOK[r.slug] ?? PLAIN_LOOK).word, "--n": Math.max(word.length, 5) } as React.CSSProperties} className="stage-word font-display absolute inset-x-0 top-[calc(var(--pub-header-h)+1.5rem)] select-none text-center lg:top-[calc(var(--pub-header-h)+1rem)]">{word}</p>
              {s ? (
                <Cutout {...s.cut} sizes="(min-width: 1024px) 68vw, 120vw" className={cn("stage-cut relative mt-[18vw] w-[116vw] max-w-none shrink-0 lg:mt-[9vw]", s.className)} />
              ) : r.image ? (
                <MediaFrame src={r.image} alt="" ratio="3/2" sizes="(min-width: 1024px) 56vw, 92vw" className="relative mt-[18vw] w-[92vw] lg:mt-[9vw] lg:w-[min(56vw,60rem)]" />
              ) : null}
            </div>
            <div className={cn(containers.wide, "relative grid gap-x-10 gap-y-4 pb-8 lg:grid-cols-12 lg:items-end lg:pb-10")}>
              <div className="lg:col-span-5">
                <h3 className={typeScale.subheading}>
                  <Link href={`/rooms/${r.slug}`} className={cn("hover:underline hover:decoration-1 hover:underline-offset-4", focusRing)}>{r.name}</Link>
                </h3>
                {r.shortDescription && <p className={cn(typeScale.body, "mt-1.5 max-w-[32rem] text-pub-muted")}>{r.shortDescription}</p>}
              </div>
              <p className="text-[15px] leading-relaxed text-pub-muted lg:col-span-3">
                {roomFacts(r, t).map((f) => <span key={f.label} className="block max-lg:inline max-lg:after:content-['_·_'] max-lg:last:after:content-none">{f.label}</span>)}
                {r.tonightFree !== null && <span className="block font-semibold text-pub-fg">{r.tonightFree > 0 ? t.plural(r.tonightFree, "{n} free tonight", "{n} free tonight") : t("Fully booked tonight")}</span>}
              </p>
              <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:col-span-4 lg:justify-end">
                <PriceTag size="lg" amount={r.net} was={r.baseRate > r.net ? r.baseRate : undefined} />
                <Link href={`/book?type=${r.slug}`} className={buttonClass({ size: "lg" })}>{t("Book this room")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
