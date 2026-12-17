"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MediaFrame } from "./kit/media-frame";
import { focusRing, typeScale } from "./kit/tokens";

export type TourStop = { key: string; name: string; line: string; href: string; cta: string; photos: { src: string; alt: string }[] };

/**
 * A walk through the house: on wide screens the names stay beside the photographs and light up one after another as each part of
 * the house comes by; a name is also a way to jump there. Phones: each part is its photograph with its words under it.
 */
export function HouseTour({ title, id, stops }: { title: string; id: string; stops: TourStop[] }) {
  const [at, setAt] = useState(0);
  const parts = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver((list) => {
      for (const x of list) if (x.isIntersecting) setAt(Number((x.target as HTMLElement).dataset.at));
    }, { rootMargin: "-50% 0px -50% 0px" });
    parts.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [stops]);
  return (
    <div className="lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-20">
      <div>
        <div className="lg:sticky lg:top-[calc(var(--pub-header-h)+4rem)]">
          <h2 id={id} className={cn(typeScale.heading, "max-lg:mb-6")}>{title}</h2>
          <ol className="mt-9 hidden lg:block">
            {stops.map((x, i) => (
              <li key={x.key} className="border-t border-pub-line last:border-b">
                <a href={`#house-${x.key}`} aria-current={i === at ? "true" : undefined} className={cn(typeScale.subheading, "block pb-3 pt-3.5 transition-colors duration-300 motion-reduce:transition-none", focusRing, i === at ? "text-pub-fg" : "text-pub-muted hover:text-pub-fg")}>{x.name}</a>
                <div className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-pub motion-reduce:transition-none", i === at ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")} aria-hidden="true">
                  <p className="overflow-hidden text-[15px] leading-relaxed text-pub-muted"><span className="block pb-4">{x.line}</span></p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="grid gap-12 lg:gap-28">
        {stops.map((x, i) => (
          <div key={x.key} id={`house-${x.key}`} data-at={i} ref={(el) => { parts.current[i] = el; }} className="scroll-mt-[calc(var(--pub-header-h)+1.5rem)]">
            <MediaFrame src={x.photos[0].src} alt={x.photos[0].alt} ratio="4/3" ratioLg="16/10" sizes="(min-width: 1024px) 45rem, 100vw" className="overflow-hidden rounded-[16px]" />
            {x.photos[1] && (
              <div className={cn("mt-4 hidden gap-4 lg:grid", i % 2 ? "grid-cols-[1.5fr_1fr]" : "grid-cols-[1fr_1.5fr]")}>
                {x.photos.slice(1, 3).map((p) => <MediaFrame key={p.src} src={p.src} alt={p.alt} ratio="auto" sizes="26rem" className="h-60 overflow-hidden rounded-[16px]" />)}
              </div>
            )}
            <h3 className={cn(typeScale.subheading, "mt-4 lg:sr-only")}>{x.name}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-pub-muted lg:sr-only">{x.line}</p>
            <Link href={x.href} className={cn("mt-2 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold hover:underline hover:underline-offset-4", focusRing)}>{x.cta} <ArrowRight className="size-4 text-pub-eyebrow" strokeWidth={1.8} aria-hidden="true" /></Link>
          </div>
        ))}
      </div>
    </div>
  );
}
