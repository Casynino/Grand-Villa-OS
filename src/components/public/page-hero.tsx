import { cn } from "@/lib/utils";
import { MediaFrame } from "./kit/media-frame";
import { containers, measure, typeScale } from "./kit/tokens";

/**
 * Opening of an inner page: words on villa green at the left, the picture under the villa's arch at the right.
 * Phones read words first, then a wide picture with a rounded head. The picture is the page's LCP.
 */
export function PageHero({
  kicker,
  title,
  intro,
  image,
  imageAlt,
  mobileImage,
  children,
  className,
  focal,
  focalSm,
  illustrative,
  size = "md",
  meta,
  id,
}: {
  kicker: string;
  title: string;
  intro?: React.ReactNode;
  image: string;
  imageAlt: string;
  /** Portrait photo for phones (< 640px), e.g. from `portraitFor(image)`. The hotel's own photos only. */
  mobileImage?: string;
  children?: React.ReactNode;
  className?: string;
  /** object-position on phones (e.g. "50% 35%"); focalSm from 640px. */
  focal?: string;
  focalSm?: string;
  /** Force the Illustrative tag (automatic for /images/illustrative/ photos). */
  illustrative?: boolean;
  /** md: inner pages; lg: a taller, more cinematic opening. */
  size?: "md" | "lg";
  /** A quiet line of facts under the words. */
  meta?: React.ReactNode | false;
  scrim?: "default" | "strong";
  /** H1 id (aria-labelledby). */
  id?: string;
}) {
  return (
    <section data-tone="night" aria-labelledby={id} className={cn("relative isolate overflow-hidden bg-night pt-header text-pub-fg", className)}>
      <div className={cn(containers.wide, "grid gap-9 pt-9 sm:pt-12 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pt-14")}>
        <div className={cn("min-w-0 lg:col-span-7 lg:self-center lg:pb-16 xl:col-span-6", size === "lg" && "lg:pb-24")}>
          <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
          <h1 id={id} className={cn("mt-3 max-w-3xl sm:mt-4", typeScale.title)}>
            {title}
          </h1>
          {intro && <div className={cn("mt-4 text-pub-muted sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
          {meta !== false && meta !== undefined && <p className="mt-6 text-sm text-pub-muted">{meta}</p>}
        </div>
        <div className="min-w-0 lg:col-span-5 xl:col-start-8">
          <div className="pub-arch relative mx-auto aspect-[5/4] max-w-xl rounded-b-none sm:aspect-[4/3] lg:aspect-[5/5] lg:max-w-none">
            <MediaFrame
              src={mobileImage ?? image}
              alt={imageAlt}
              ratio="fill"
              sizes="(min-width: 1024px) 42vw, 100vw"
              preload
              focal={focal}
              focalSm={focalSm}
              illustrative={illustrative}
              tagClassName="left-1/2 top-auto bottom-3 -translate-x-1/2"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Typographic hero for venues without photography: a night band with a soft gold light and a
 * fine gold line illustration (desktop). Clears the fixed header.
 */
export function VenueHero({
  kicker,
  title,
  intro,
  illustration,
  children,
}: {
  kicker: string;
  title: string;
  intro?: React.ReactNode;
  illustration: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section data-tone="night" className="relative isolate overflow-hidden bg-night text-pub-fg">
      <div
        className={cn(
          containers.wide,
          "grid items-end gap-10 pb-12 pt-[calc(var(--pub-header-h)+3rem)] sm:pb-16 sm:pt-[calc(var(--pub-header-h)+4rem)] lg:grid-cols-[1.4fr_1fr] lg:items-center lg:pb-20",
        )}
      >
        <div className="min-w-0">
          <p className={cn(typeScale.eyebrow, "text-gold")}>{kicker}</p>
          <h1
            className={cn(
              "mt-4 max-w-4xl",
              typeScale.title,
              
            )}
          >
            {title}
          </h1>
          {intro && <div className={cn("mt-4 text-white/75 sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
        </div>
        <div className="hidden justify-center text-gold/80 lg:flex motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000">
          {illustration}
        </div>
      </div>
    </section>
  );
}
