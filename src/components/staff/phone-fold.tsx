"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A long part of a page: on a phone it is one line that opens when tapped, so the page stays short and clean; from a small iPad up
 * the content always shows and the line is not there. A link to the part (#id) opens it.
 */
export function PhoneFold({ id, icon, title, detail, children, className }: {
  id?: string; icon?: ReactNode; title: string; detail?: string; children: ReactNode; className?: string;
}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!id) return;
    const check = () => { if (window.location.hash === `#${id}`) setOpen(true); };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [id]);
  return (
    <div className={className}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-2.5 text-left transition-colors active:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring md:hidden print:hidden">
        {icon && <span className="shrink-0 text-muted-foreground [&_svg]:size-[1.125rem]" aria-hidden="true">{icon}</span>}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem] font-semibold leading-tight">{title}</span>
          {detail && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{detail}</span>}
        </span>
        <ChevronDown aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")} />
      </button>
      <div className={cn("md:mt-0 md:block print:block", open ? "mt-3 block" : "hidden")}>{children}</div>
    </div>
  );
}
