import { getT } from "@/i18n/server";
import { formatTZS } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { InfoItem } from "../kit/info-list";
import { containers, typeScale } from "../kit/tokens";

/** Under the menu: the hours, ordering from a room, and a word with the team, as three short columns. */
export async function DiningStrip({ hours, fee, note, last, footnote }: {
  hours: InfoItem[]; fee: number; note?: React.ReactNode; last: { title: string; body?: React.ReactNode; action: React.ReactNode }; footnote?: React.ReactNode;
}) {
  const t = await getT();
  const name = cn(typeScale.item, "mb-2");
  const text = "text-[15px] leading-relaxed text-pub-muted";
  return (
    <section aria-label={t("Good to know")} className={cn(containers.page, "pb-14 pt-14 text-pub-fg lg:pb-20 lg:pt-20")}>
      <div className="grid gap-9 border-t border-pub-line pt-9 md:grid-cols-3 md:gap-12 lg:pt-11">
        <div>
          <h2 className={name}>{t("Opening hours")}</h2>
          {hours.map((h) => <p key={String(h.label)} className={text}>{t(String(h.label))} <span className="text-pub-fg">{t(String(h.value))}</span></p>)}
          {note && <p className={cn(text, hours.length > 0 && "mt-2")}>{note}</p>}
        </div>
        <div id="room-service" className="scroll-mt-header">
          <h2 className={name}>{t("Room service")}</h2>
          <p className={text}>{t("Staying with us? Scan the QR card in your room — we bring it up and add it to your room bill ({amount} delivery).", { amount: formatTZS(fee) })}</p>
        </div>
        <div>
          <h2 className={name}>{last.title}</h2>
          {last.body && <p className={text}>{last.body}</p>}
          <div className="mt-1">{last.action}</div>
        </div>
      </div>
      {footnote && <div className="mt-8">{footnote}</div>}
    </section>
  );
}
