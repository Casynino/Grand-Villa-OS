"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { blurFor } from "../blur-data";
import { focusRing, motionCls } from "../kit/tokens";
import { useLightbox, type LightboxImage } from "../lightbox";

/** Tall and wide frames in turn, so no two neighbours line up. */
const SHAPES = ["aspect-[4/5]", "aspect-[4/3]", "aspect-square", "aspect-[3/4]"] as const;

/** The hotel's photographs in columns that drift past each other as the page is scrolled; a tap opens one full screen. */
export function Mosaic({ images, label }: { images: LightboxImage[]; label: string }) {
  const { open, element } = useLightbox(images);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const up = useTransform(scrollYProgress, [0, 1], [22, -22]);
  const down = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  return (
    <>
      <div ref={ref} role="group" aria-label={label} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {[0, 1].map((half) => (
          <div key={half} className="contents lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-5">
            <Column y={half ? down : up} from={half} step={2} images={images} open={open} />
          </div>
        ))}
      </div>
      {element}
    </>
  );
}

function Column({ y, from, step, images, open }: { y: MotionValue<number>; from: number; step: number; images: LightboxImage[]; open: (i: number) => void }) {
  const t = useT();
  const mine = images.map((img, i) => ({ img, i })).filter((x) => x.i % step === from);
  return (
    <motion.ul style={{ y }} className="grid min-w-0 content-start gap-3 motion-reduce:transform-none! sm:gap-4 lg:col-span-2 lg:grid-cols-2 lg:gap-5">
      {mine.map(({ img, i }, n) => (
        <li key={img.src} className="min-w-0">
          <button type="button" onClick={() => open(i)} className={cn("group relative block w-full overflow-hidden rounded-[14px] bg-night-raised", SHAPES[(n + from * 2) % SHAPES.length], focusRing)}>
            <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 19rem, 46vw" {...blurFor(img.src)} className={cn("object-cover", motionCls.imageZoom)} />
            <span className="sr-only">{t(", open full screen")}</span>
          </button>
        </li>
      ))}
    </motion.ul>
  );
}
