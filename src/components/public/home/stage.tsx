"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * A subject cut out of the hotel's own photograph, standing in front of its giant name. It drifts towards the
 * visitor as the stage crosses the screen (transform only; still with reduced motion).
 */
export function Cutout({ src, width, height, className, sizes, from = 0.94, to = 1.06, drift = 5 }: {
  src: string; width: number; height: number; className?: string; sizes: string;
  /** Scale as the stage enters and leaves, and how far it travels (percent of its own height). */
  from?: number; to?: number; drift?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [from, to]);
  const y = useTransform(scrollYProgress, [0, 1], [`${drift}%`, `${-drift}%`]);
  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none", className)}>
      <motion.div style={{ scale, y }} className="motion-reduce:transform-none!">
        <Image src={src} alt="" width={width} height={height} sizes={sizes} className="h-auto w-full" />
      </motion.div>
    </div>
  );
}
