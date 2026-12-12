import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";
import { NamedIcon } from "./icon";
import { typeScale } from "./kit/tokens";

/** A room type's facts (only what the database has) and, when the hotel has set some, its amenities. */
export async function RoomSpecSheet({ facts, amenities, included, className }: {
  /** In the visitor's language (terms may also be English keys). */
  facts: { term: string; value: string }[];
  amenities: { code: string; name: string; icon: string | null }[];
  /** Amenity codes to mark "Included" (breakfast, Wi-Fi). */
  included: Set<string>;
  className?: string;
}) {
  const t = await getT();
  return (
    <div className={cn("min-w-0", className)}>
      <h2 className={typeScale.subheading}>{t("Good to know")}</h2>
      <dl className="mt-4 border-t border-pub-line">
        {facts.map((f) => (
          <div key={f.term} className="flex items-baseline justify-between gap-6 border-b border-pub-line py-3.5">
            <dt className="text-pub-muted">{t(f.term)}</dt>
            <dd className="text-right font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>
      {amenities.length > 0 && (
        <>
          <h3 className={cn(typeScale.subheading, "mt-10")}>{t("In the room")}</h3>
          <ul className="mt-4 grid gap-x-8 border-t border-pub-line sm:grid-cols-2">
            {amenities.map((a) => (
              <li key={a.code} className="flex min-h-12 items-center gap-3 border-b border-pub-line py-2.5">
                <NamedIcon name={a.icon} className="size-[18px] shrink-0 text-pub-eyebrow" />
                <span className="min-w-0 flex-1">{t(a.name)}</span>
                {included.has(a.code) && <span className="text-sm text-pub-eyebrow">{t("Included")}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
