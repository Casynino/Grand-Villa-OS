import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import { LocalTime } from "../cinema/local-time";
import { HudLabel } from "../kit/hud";


/** "● Dar es Salaam · 19:42 local time" — the hotel's real local time, kept current on the client. */
export async function LocalTimeLabel({ city = msg("Dar es Salaam"), short = false, className }: { city?: string; short?: boolean; className?: string }) {
  const t = await getT();
  return (
    <HudLabel live className={className}>
      {/* The city as set in Settings (a place name: its translation when there is one, else as written). */}
      {t(city)} · <LocalTime initial={t.time(new Date(), "Africa/Dar_es_Salaam")} />
      {short ? <span className="sr-only"> {t("local time")}</span> : ` ${t("local time")}`}
    </HudLabel>
  );
}

export type HudRow = { label: string; value?: string };

/** Opening hours beside a dining hero. Draws nothing until the hotel has set some. */
export function HeroPanel({ title, rows, className }: { title: string; rows: HudRow[]; className?: string }) {
  const timed = rows.filter((r) => r.value);
  if (!timed.length) return null;
  return (
    <div className={cn("w-full max-w-sm rounded-[14px] border border-pub-line bg-[color-mix(in_oklab,var(--pub-tone)_5%,transparent)] p-5 text-pub-fg", className)}>
      <p className="font-semibold">{title}</p>
      <dl className="mt-2 space-y-1.5 text-[15px] text-pub-muted">
        {timed.map((r) => (
          <div key={r.label} className="flex justify-between gap-6"><dt>{r.label}</dt><dd className="tabular-nums">{r.value}</dd></div>
        ))}
      </dl>
    </div>
  );
}
