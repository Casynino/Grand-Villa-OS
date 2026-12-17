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
    <section data-tone="paper" aria-labelledby={id} className={cn("relative text-pub-fg", className)}>
      <div className={cn(containers.page, "grid gap-8 pb-10 pt-[calc(var(--pub-header-h)+1.75rem)] sm:pb-12 lg:grid-cols-12 lg:items-center lg:gap-14 lg:pb-16 lg:pt-[calc(var(--pub-header-h)+3.5rem)]")}>
        <div className="min-w-0 lg:col-span-5">
          <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
          <h1 id={id} className={cn("mt-3", typeScale.title)}>{title}</h1>
          {intro && <div className={cn("mt-4 text-pub-muted sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
          {meta !== false && meta !== undefined && <p className="mt-5 text-sm text-pub-muted">{meta}</p>}
        </div>
        <HeroPicture image={image} mobileImage={mobileImage} alt={imageAlt} focal={focal} focalSm={focalSm} illustrative={illustrative} tall={size === "lg"} className="lg:col-span-7" />
      </div>
    </section>
  );
}

/** The opening picture of an inner page: framed inside the page width, never edge to edge, with a fine corner in the accent colour. */
export function HeroPicture({ image, mobileImage, alt, focal, focalSm, illustrative, tall = false, className }: {
  image: string; mobileImage?: string; alt: string; focal?: string; focalSm?: string; illustrative?: boolean; tall?: boolean; className?: string;
}) {
  return (
    <div className={cn("relative min-w-0", className)}>
      <div aria-hidden="true" className="absolute -top-3 right-0 h-16 w-16 translate-x-3 border-r border-t border-pub-eyebrow/70 max-sm:hidden" />
      <div className={cn("relative overflow-hidden rounded-[14px] aspect-[4/3]", tall ? "sm:aspect-[16/11]" : "sm:aspect-[16/10]")}>
        {mobileImage && <MediaFrame src={mobileImage} alt={alt} ratio="fill" sizes="100vw" preload focal={focal} illustrative={illustrative} className="sm:hidden" />}
        <MediaFrame src={image} alt={alt} ratio="fill" sizes="(min-width: 1024px) 44rem, 100vw" preload={!mobileImage} focal={focal} focalSm={focalSm} illustrative={illustrative} className={mobileImage && "max-sm:hidden"} imgClassName={motionCls.settle} />
      </div>
    </div>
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
    <section data-tone="paper" className="relative isolate overflow-hidden text-pub-fg">
      <div
        className={cn(
          containers.page,
          "grid items-end gap-10 pb-10 pt-[calc(var(--pub-header-h)+3rem)] sm:pb-16 sm:pt-[calc(var(--pub-header-h)+4rem)] lg:grid-cols-[1.4fr_1fr] lg:items-center lg:pb-20",
        )}
      >
        <div className="min-w-0">
          <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
          <h1
            className={cn(
              "mt-4 max-w-4xl",
              typeScale.title,
              
            )}
          >
            {title}
          </h1>
          {intro && <div className={cn("mt-4 text-pub-muted sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
        </div>
        <div className="hidden justify-center text-pub-eyebrow/80 lg:flex motion-safe:animate-in motion-safe:fade-in motion-safe:duration-1000">
          {illustration}
        </div>
      </div>
    </section>
  );
}
