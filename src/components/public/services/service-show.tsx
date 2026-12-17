"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { focusRing, typeScale } from "../kit/tokens";

export type ServiceItem = { title: string; body?: string; href?: string; image: { src: string; alt: string } };

/** The hotel's services as large names; the photograph beside them follows the one you point at. Phones: each name carries its own small photograph. */
export function ServiceShow({ items }: { items: ServiceItem[] }) {
  const [at, setAt] = useState(0);
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-20">
      <ul>
        {items.map((x, i) => {
          const words = (
            <>
              <span className="relative block size-[4.75rem] shrink-0 overflow-hidden rounded-[16px] lg:hidden"><Image src={x.image.src} alt="" fill sizes="5rem" className="object-cover" /></span>
              <span className="min-w-0 flex-1 lg:flex lg:items-baseline lg:justify-between lg:gap-8">
                <span className={cn(typeScale.feature, "block transition-opacity duration-300 max-lg:text-[1.1875rem] motion-reduce:transition-none", i !== at && "lg:opacity-55")}>{x.title}</span>
                {x.body && <span className={cn("mt-1 block text-[15px] leading-relaxed text-pub-muted lg:mt-0 lg:w-[17rem] lg:shrink-0")}>{x.body}</span>}
              </span>
              {x.href && <ArrowRight className="size-4 shrink-0 text-pub-eyebrow" strokeWidth={1.8} aria-hidden="true" />}
            </>
          );
          const line = "flex items-center gap-4 border-b border-pub-line py-4 lg:gap-6 lg:py-7";
          return (
            <li key={x.title} onMouseEnter={() => setAt(i)}>
              {x.href ? <Link href={x.href} onFocus={() => setAt(i)} className={cn(line, focusRing)}>{words}</Link> : <div className={cn(line, "lg:pr-10")}>{words}</div>}
            </li>
          );
        })}
      </ul>
      <div className="relative hidden lg:block">
        <div className="sticky top-[calc(var(--pub-header-h)+2rem)] aspect-[4/5] overflow-hidden rounded-[16px]">
          {items.map((x, i) => (
            <Image key={x.title} src={x.image.src} alt={i === at ? x.image.alt : ""} aria-hidden={i !== at} fill sizes="25rem" className={cn("object-cover transition-opacity duration-500 motion-reduce:transition-none", i === at ? "opacity-100" : "opacity-0")} />
          ))}
        </div>
      </div>
    </div>
  );
}
