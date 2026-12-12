import Link from "next/link";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { MediaFrame, TextLink, buttonClass, focusRing, typeScale } from "../kit";
import { PriceTag } from "../kit/price-tag";
import { roomFacts, type RoomCardData } from "../room-card";

export type HomeRoom = RoomCardData & {
  /** Rooms of this kind free tonight; null when online booking is paused. */
  tonightFree: number | null;
  /** The hotel's photographs of this kind of room: the first is the big one, the rest sit under it. */
  photos: { src: string; alt: string }[];
};

/** The kinds of room side by side: the room's own photographs (one large, three small), then name, facts, price and booking. */
export async function RoomStages({ rooms }: { rooms: HomeRoom[] }) {
  const t = await getT();
  return (
    <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2">
      {rooms.map((r) => {
        const [main, ...rest] = r.photos;
        return (
          <li key={r.slug} id={`stage-${r.slug}`} className="flex min-w-0 flex-col">
            <Link href={`/rooms/${r.slug}`} aria-label={t("{name} photos", { name: r.name })} className={cn("group/room block", focusRing)}>
              <div className="relative overflow-hidden rounded-[4px]">
                {main && <MediaFrame src={main.src} alt={main.alt} ratio="4/3" ratioSm="16/11" zoom sizes="(min-width: 768px) 36rem, 92vw" />}
                {r.tonightFree !== null && (
                  <p className="absolute left-3 top-3 rounded-[3px] bg-[#0b1226]/80 px-2.5 py-1.5 text-[12px] font-semibold text-white sm:left-4 sm:top-4">{r.tonightFree > 0 ? t.plural(r.tonightFree, "{n} free tonight", "{n} free tonight") : t("Fully booked tonight")}</p>
                )}
              </div>
              {rest.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {rest.slice(0, 3).map((ph) => (
                    <MediaFrame key={ph.src} src={ph.src} alt={ph.alt} ratio="4/3" sizes="(min-width: 768px) 12rem, 30vw" className="overflow-hidden rounded-[4px]" />
                  ))}
                </div>
              )}
            </Link>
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
