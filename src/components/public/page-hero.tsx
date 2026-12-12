import { cn } from "@/lib/utils";
import { MediaFrame } from "./kit/media-frame";
import { containers, measure, motionCls, typeScale } from "./kit/tokens";

/**
 * Opening of an inner page: one photograph of the house, edge to edge, with the page's name set large on its foot.
 * The header lies clear on the picture (data-hero). The picture is the page's LCP.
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
    <section data-tone="night" data-hero aria-labelledby={id} className={cn("relative isolate flex flex-col justify-end overflow-hidden bg-night text-pub-fg", size === "lg" ? "min-h-[max(34rem,94svh)]" : "min-h-[max(30rem,78svh)]", className)}>
      {mobileImage && <MediaFrame src={mobileImage} alt={imageAlt} ratio="fill" sizes="100vw" preload focal={focal} illustrative={illustrative} className="sm:hidden" tagClassName="top-[calc(var(--pub-header-h)+0.5rem)]" />}
      <MediaFrame src={image} alt={imageAlt} ratio="fill" sizes="100vw" preload={!mobileImage} focal={focal} focalSm={focalSm} illustrative={illustrative} className={mobileImage && "max-sm:hidden"} imgClassName={motionCls.settle} tagClassName="top-[calc(var(--pub-header-h)+0.5rem)]" />
      <div aria-hidden="true" className="pic-shade absolute inset-0" />
      <div className={cn(containers.wide, "relative pb-9 pt-[calc(var(--pub-header-h)+6rem)] sm:pb-12 lg:pb-16")}>
        <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
        <div className="mt-3 grid gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
          <h1 id={id} className={cn("lg:col-span-7", typeScale.title)}>{title}</h1>
          <div className="lg:col-span-5 lg:pb-1.5">
            {intro && <div className={cn("text-white/85", typeScale.lede, measure.lede)}>{intro}</div>}
            {children}
            {meta !== false && meta !== undefined && <p className="mt-4 text-sm text-white/75">{meta}</p>}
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
