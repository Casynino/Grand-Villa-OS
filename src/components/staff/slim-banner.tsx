import type { ReactNode } from "react";

/**
 * The small page banner the staff pages share (Restaurant & Bar, shift pages…): a small eyebrow,
 * the title and one quiet line — and the page's own control on the right (a switch, a link). Nothing heavy.
 */
export function SlimBanner({ eyebrow, title, sub, right }: { icon?: ReactNode; eyebrow: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <section className="relative">
      <div className="relative flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex min-w-0 flex-[1_1_16rem] items-center gap-3.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-(--staff-gold)">{eyebrow}</p>
            <h1 className="staff-title">{title}</h1>
            {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
          </div>
        </div>
        {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
      </div>
    </section>
  );
}
