import Image from "next/image";
import { cn } from "@/lib/utils";
import { containers } from "../kit/tokens";

export interface HeroSlide {
  src: string;
  alt: string;
  caption: string;
  /** Portrait picture for the arch; falls back to `src`. */
  mobileSrc?: string;
}

/**
 * The villa's front door: words on paper at the left, the house under its own arch at the right.
 * Phones show the arch under the words. The picture is the page's LCP.
 */
export function VillaHero({ picture, labelledBy, children, footer, className }: {
  picture: HeroSlide;
  labelledBy: string;
  children: React.ReactNode;
  /** A full-width strip under the two columns (the booking bar). */
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={labelledBy} data-tone="paper" className={cn("relative isolate bg-[var(--pub-paper)] pt-header text-pub-fg", className)}>
      <div className={cn(containers.wide, "grid gap-10 pb-10 pt-8 sm:pt-12 lg:grid-cols-12 lg:items-center lg:gap-8 lg:pb-12 lg:pt-10")}>
        <div className="min-w-0 lg:col-span-6">{children}</div>
        <div className="min-w-0 lg:col-span-5 lg:col-start-8">
          <div className="pub-arch relative mx-auto aspect-[4/4.6] w-full max-w-md bg-[var(--pub-paper-deep)] lg:aspect-auto lg:h-[min(39rem,calc(100svh-15rem))] lg:min-h-[27rem] lg:max-w-none">
            <Image src={picture.mobileSrc ?? picture.src} alt={picture.alt} fill preload sizes="(min-width: 1024px) 42vw, 28rem" className="object-cover object-bottom" />
          </div>
        </div>
      </div>
      {footer}
    </section>
  );
}
