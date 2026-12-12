import Link from "next/link";
import { cn } from "@/lib/utils";
import { NamedIcon } from "../icon";
import { focusRing, typeScale } from "../kit/tokens";

export type MatrixItem = { icon?: string | null; title: string; body?: React.ReactNode; href?: string };

/** The hotel's services as a plain two-column list: a small icon, the name (a link when it has a page) and one line. */
export function ServiceMatrix({ items, className }: { items: MatrixItem[]; className?: string }) {
  return (
    <ul className={cn("grid gap-x-12 border-t border-pub-line md:grid-cols-2", className)}>
      {items.map((it) => (
        <li key={it.title} className="flex min-w-0 gap-4 border-b border-pub-line py-6">
          <NamedIcon name={it.icon} className="mt-1 size-5 shrink-0 text-pub-eyebrow" />
          <div className="min-w-0">
            {it.href ? (
              <Link href={it.href} className={cn(typeScale.item, focusRing, "underline-offset-4 hover:underline")}>{it.title}</Link>
            ) : (
              <p className={typeScale.item}>{it.title}</p>
            )}
            {it.body && <p className="mt-1 text-[15px] leading-relaxed text-pub-muted">{it.body}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
