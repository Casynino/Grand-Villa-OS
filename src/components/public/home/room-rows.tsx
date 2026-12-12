import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { Heading, InfoList, LinkButton, MediaFrame, PriceTag, TextLink, typeScale } from "../kit";
import { roomFacts, type RoomCardData } from "../room-card";

export type HomeRoom = RoomCardData & {
  /** Rooms of this kind free tonight; null when online booking is paused. */
  tonightFree: number | null;
};

/** The room types as tall picture-and-words columns, side by side on a computer. */
export async function RoomRows({ rooms }: { rooms: HomeRoom[] }) {
  const t = await getT();
  return (
    <ul className={cn("grid gap-12", rooms.length > 1 && "lg:grid-cols-2 lg:gap-10")}>
      {rooms.map((r) => (
        <li key={r.slug} className="min-w-0">
          {r.image && <MediaFrame src={r.image} alt={t("{room} at the hotel", { room: r.name })} ratio="4/3" rounded="soft" sizes="(min-width: 1024px) 44vw, 100vw" />}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <Heading as="h3" size="feature">{r.name}</Heading>
            <PriceTag amount={r.net} was={r.baseRate > r.net ? r.baseRate : undefined} />
          </div>
          {r.shortDescription && <p className={cn(typeScale.body, "mt-2 max-w-[34rem] text-pub-muted")}>{r.shortDescription}</p>}
          <InfoList items={roomFacts(r, t)} className="mt-3" />
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <LinkButton href={`/book?type=${r.slug}`} variant="secondary">{t("Book this room")}</LinkButton>
            <TextLink href={`/rooms/${r.slug}`}>{t("Room details")}</TextLink>
          </div>
          {r.tonightFree !== null && (
            <p className="mt-3 text-sm text-pub-muted">
              {r.tonightFree > 0 ? t.plural(r.tonightFree, "{n} free tonight", "{n} free tonight") : t("Fully booked tonight")}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
