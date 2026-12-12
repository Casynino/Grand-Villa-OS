"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { blurFor } from "../blur-data";
import { focusRing, motionCls } from "../kit/tokens";
import { useLightbox, type LightboxImage } from "../lightbox";

/** Places in the twelve-column wall, one wide picture against one tall, so no two rows repeat. [phone (6 cols), computer (12 cols)] */
const PLACES = [
  "col-span-6 aspect-[3/2] lg:col-span-7 lg:row-span-2 lg:aspect-auto",
  "col-span-3 aspect-[3/4] lg:col-span-2 lg:aspect-auto",
  "col-span-3 aspect-[3/4] lg:col-span-3 lg:aspect-auto",
  "col-span-6 aspect-[2/1] lg:col-span-5 lg:aspect-auto",
  "col-span-3 aspect-square lg:col-span-3 lg:aspect-auto",
  "col-span-3 aspect-square lg:col-span-3 lg:aspect-auto",
  "col-span-6 aspect-[3/2] lg:col-span-6 lg:row-span-2 lg:aspect-auto",
  "col-span-6 aspect-[2/1] lg:col-span-6 lg:aspect-auto",
] as const;

/** A wall of the hotel's photographs, edge to edge; a tap opens one full screen. */
export function Mosaic({ images, label }: { images: LightboxImage[]; label: string }) {
  const t = useT();
  const { open, element } = useLightbox(images);
  return (
    <>
      <ul aria-label={label} className="grid grid-flow-dense grid-cols-6 gap-1 sm:gap-1.5 lg:auto-rows-[clamp(11rem,19vw,22rem)] lg:grid-cols-12">
        {images.map((img, i) => (
          <li key={img.src} className={cn("relative min-w-0", PLACES[i % PLACES.length])}>
            <button type="button" onClick={() => open(i)} className={cn("group absolute inset-0 block overflow-hidden bg-[var(--pub-paper-deep)]", focusRing)}>
              <Image src={img.src} alt={img.alt} fill sizes={i % 8 === 0 || i % 8 === 6 ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 40vw, 100vw"} {...blurFor(img.src)} className={cn("object-cover", motionCls.imageZoom)} />
              <span className="sr-only">{t(", open full screen")}</span>
            </button>
          </li>
        ))}
      </ul>
      {element}
    </>
  );
}
