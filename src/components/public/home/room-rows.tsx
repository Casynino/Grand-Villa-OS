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

/** The kinds of room as a small pile of cards: each one stays under the header while the next slides up over it. */
export async function RoomStages({ rooms }: { rooms: HomeRoom[] }) {
  const t = await getT();
  return (
    <ul className="grid gap-5 lg:gap-8">
      {rooms.map((r, i) => (
        <li key={r.slug} id={`stage-${r.slug}`} style={{ "--i": i } as React.CSSProperties} className="room-card grid overflow-hidden rounded-[14px] border border-pub-line bg-pub-raised lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <RoomPhotos photos={r.photos} label={t("{name} photos", { name: r.name })} className="h-[min(25rem,46svh)] lg:h-[min(34rem,66svh)]" />
          <div className="flex flex-col p-5 sm:p-7 lg:justify-end lg:p-10">
            {r.tonightFree !== null && (
              <p className={cn("flex items-center gap-2 text-[13px] font-medium", r.tonightFree > 0 ? "text-[#1b7a4b] [[data-pub-theme=dark]_&]:text-[#86d9ab]" : "text-pub-muted")}>
                <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                {r.tonightFree > 0 ? t.plural(r.tonightFree, "{n} free tonight", "{n} free tonight") : t("Fully booked tonight")}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 lg:mt-4 lg:block">
              <h3 className={cn(typeScale.subheading, "whitespace-nowrap max-sm:text-[1.1875rem] lg:text-[2rem]")}>
                <Link href={`/rooms/${r.slug}`} className={cn("hover:underline hover:decoration-1 hover:underline-offset-4", focusRing)}>{r.name}</Link>
              </h3>
              <PriceTag size="sm" amount={r.net} was={r.baseRate > r.net ? r.baseRate : undefined} className="shrink-0 max-sm:[&>span:nth-child(2)]:text-[1.1875rem] lg:mt-4" />
            </div>
            <p className="mt-1.5 text-sm text-pub-muted lg:mt-4">{roomFacts(r, t).map((f) => f.label).join(" · ")}</p>
            {r.shortDescription && <p className={cn(typeScale.body, "mt-3 max-w-[30rem] text-pub-muted max-sm:hidden")}>{r.shortDescription}</p>}
            <div className="mt-4 flex items-center gap-6 lg:mt-7">
              <Link href={`/book?type=${r.slug}`} className={buttonClass({})}>{t("Book this room")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></Link>
              <TextLink href={`/rooms/${r.slug}`}>{t("Room details")}<span className="sr-only">{t(": {name}", { name: r.name })}</span></TextLink>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
