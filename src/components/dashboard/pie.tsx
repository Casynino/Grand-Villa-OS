import { cn } from "@/lib/utils";

export type PieSlice = { label: string; value: number; color: string };

/**
 * THE pie of every dashboard (rooms, tables, accounts, income, payment methods): a slim ring, a hair of space between the
 * slices, one figure and one quiet word in the middle. Plain SVG, so it draws the same on a phone, a tablet and a computer.
 * The list of names and figures stands beside it (the caller's), so nothing is said by colour alone.
 */
export function Pie({ slices, total, value, label, describe, className }: {
  slices: PieSlice[]; /** The whole ring; the sum of the slices when none. */ total?: number;
  value: string; label?: string; describe: (s: PieSlice) => string; className?: string;
}) {
  const r = 45, around = 2 * Math.PI * r;
  const whole = Math.max(total ?? 0, slices.reduce((n, s) => n + s.value, 0));
  const shown = slices.filter((s) => s.value > 0);
  const gap = shown.length > 1 ? 2.5 : 0;
  const lens = shown.map((s) => (s.value / (whole || 1)) * around);
  const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <div className={cn("relative size-28 shrink-0", className)}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={slices.map(describe).join(", ")}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--muted)" strokeWidth="8" />
        {shown.map((s, i) => (
          <circle key={s.label} cx="50" cy="50" r={r} fill="none" stroke={s.color} strokeWidth="8"
            strokeDasharray={`${Math.max(1, lens[i] - gap)} ${around}`} strokeDashoffset={-starts[i]}>
            <title>{describe(s)}</title>
          </circle>
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-[14%] flex flex-col items-center justify-center text-center">
        <p className={cn("font-semibold leading-none tracking-tight tabular-nums text-foreground", value.length <= 4 ? "text-2xl" : value.length <= 7 ? "text-xl" : value.length <= 10 ? "text-base" : "text-[13px]")}>{value}</p>
        {label && <p className="mt-1 line-clamp-2 text-[11px] leading-tight text-muted-foreground">{label}</p>}
      </div>
    </div>
  );
}
