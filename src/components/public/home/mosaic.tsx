"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { blurFor } from "../blur-data";
import { focusRing, motionCls } from "../kit/tokens";
import { useLightbox, type LightboxImage } from "../lightbox";

/** Places in the wall: one large picture, four small beside it, then a wide one and two small. Two columns on phones, four on computers. */
const PLACES = [
  "col-span-2 aspect-[3/2] lg:row-span-2 lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "col-span-2 aspect-[2/1] lg:aspect-auto",
  "aspect-square lg:aspect-auto",
  "aspect-square lg:aspect-auto",
] as const;

/** A wall of the hotel's photographs inside the page width; a tap opens one full screen. */
export function Mosaic({ images, label }: { images: LightboxImage[]; label: string }) {
  const t = useT();
  const { open, element } = useLightbox(images);
  return (
    <>
      <ul aria-label={label} className="grid grid-flow-dense grid-cols-2 gap-2 sm:gap-3 lg:auto-rows-[13rem] lg:grid-cols-4">
        {images.map((img, i) => (
          <li key={img.src} className={cn("relative min-w-0", PLACES[i % PLACES.length])}>
            <button type="button" onClick={() => open(i)} className={cn("group absolute inset-0 block overflow-hidden rounded-[3px] bg-night-raised", focusRing)}>
              <Image src={img.src} alt={img.alt} fill sizes={i % 8 === 0 || i % 8 === 5 ? "(min-width: 1024px) 38rem, 100vw" : "(min-width: 1024px) 19rem, 50vw"} {...blurFor(img.src)} className={cn("object-cover", motionCls.imageZoom)} />
              <span className="sr-only">{t(", open full screen")}</span>
            </button>
          </li>
        ))}
      </ul>
      {element}
    </>
  );
}
