"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { focusRing, typeScale } from "../kit/tokens";

export type ServiceItem = { title: string; body?: string; href?: string; image: { src: string; alt: string } };

/** A list of names with a sentence each, and one photograph beside it that follows the name you point at (services, the walk through the house). Phones: each name carries its own small photograph. */
export function ServiceShow({ items }: { items: ServiceItem[] }) {
  const [at, setAt] = useState(0);
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:items-start lg:gap-16">
      <ul className="border-t border-pub-line">
        {items.map((x, i) => {
          const words = (
            <>
              <span className="relative block size-[4.5rem] shrink-0 overflow-hidden rounded-[12px] lg:hidden"><Image src={x.image.src} alt="" fill sizes="5rem" className="object-cover" /></span>
              <span className={cn("hidden w-0.5 self-stretch rounded-full transition-colors duration-300 motion-reduce:transition-none lg:block", i === at ? "bg-pub-eyebrow" : "bg-transparent")} />
              <span className="min-w-0 flex-1">
                <span className={cn(typeScale.item, "block")}>{x.title}</span>
                {x.body && <span className="mt-1 block text-[15px] leading-snug text-pub-muted">{x.body}</span>}
              </span>
              {x.href && <ArrowRight className="size-4 shrink-0 text-pub-eyebrow" strokeWidth={1.8} aria-hidden="true" />}
            </>
          );
          const line = "flex items-center gap-4 border-b border-pub-line py-3.5 lg:py-4";
          return (
            <li key={x.title} onMouseEnter={() => setAt(i)}>
              {x.href ? <Link href={x.href} onFocus={() => setAt(i)} className={cn(line, focusRing)}>{words}</Link> : <div className={line}>{words}</div>}
            </li>
          );
        })}
      </ul>
      <div className="sticky top-[calc(var(--pub-header-h)+2rem)] hidden aspect-[4/3] overflow-hidden rounded-[14px] lg:block">
        {items.map((x, i) => (
          <Image key={x.title} src={x.image.src} alt={i === at ? x.image.alt : ""} aria-hidden={i !== at} fill sizes="44rem" className={cn("object-cover transition-opacity duration-500 motion-reduce:transition-none", i === at ? "opacity-100" : "opacity-0")} />
        ))}
      </div>
    </div>
  );
}
