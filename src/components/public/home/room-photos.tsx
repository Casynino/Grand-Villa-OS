"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { blurFor } from "../blur-data";

/** A room's photographs, one at a time: swipe, or use the marks at the foot. */
export function RoomPhotos({ photos, label, className }: { photos: { src: string; alt: string }[]; label: string; className?: string }) {
  const t = useT();
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => row.current?.scrollTo({ left: i * row.current.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <div role="group" aria-label={label} className={cn("relative isolate overflow-hidden", className)}>
      <div ref={row} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-bar flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {photos.map((p) => (
          <div key={p.src} className="relative size-full shrink-0 snap-center">
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1024px) 44rem, 92vw" {...blurFor(p.src)} className="object-cover" />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/45 to-transparent pb-1 pt-8">
          {photos.map((p, i) => (
            <button key={p.src} type="button" aria-label={t("Photo {n} of {total}", { n: i + 1, total: photos.length })} aria-current={i === at} onClick={() => go(i)} className="group/dot grid h-9 w-8 place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-white">
              <span className="h-[3px] w-5 rounded-full bg-white/45 transition-colors duration-300 group-aria-[current=true]/dot:bg-white" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
