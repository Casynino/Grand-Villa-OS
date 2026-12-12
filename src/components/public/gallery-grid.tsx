"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { focusRing } from "./kit/tokens";
import { useLightbox, type LightboxImage } from "./lightbox";

/** Every picture of the house in a plain grid; the first of each six is large. A tap opens it full screen. */
export function GalleryGrid({ images }: { images: LightboxImage[] }) {
  const t = useT();
  const { open, element } = useLightbox(images);
  return (
    <>
      <ul className="grid grid-flow-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {images.map((img, i) => (
          <li key={img.src} className={cn("min-w-0", i % 6 === 0 && "col-span-2 row-span-2")}>
            <button type="button" onClick={() => open(i)} className={cn("group block h-full w-full text-left", focusRing)}>
              <span className="relative block aspect-[4/3] h-full overflow-hidden rounded-[0.375rem] bg-[var(--pub-paper-deep)]">
                <Image src={img.src} alt={img.alt} fill sizes={i % 6 === 0 ? "(min-width: 1024px) 48vw, 100vw" : "(min-width: 1024px) 24vw, 50vw"} className="object-cover" />
              </span>
              <span className="sr-only">{t(", open full screen")}</span>
            </button>
          </li>
        ))}
      </ul>
      {element}
    </>
  );
}
