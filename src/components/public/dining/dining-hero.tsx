import { cn } from "@/lib/utils";
import { MediaFrame } from "../kit/media-frame";
import { containers, measure, motionCls, typeScale } from "../kit/tokens";

type Photo = { src: string; alt: string };

/**
 * Opening of the dining pages (restaurant, bar): the photograph edge to edge, the words on its foot, opening hours beside them.
 * `size="compact"` drops the picture for a page whose job starts right below (the menu).
 */
export function DiningHero({
  kicker,
  title,
  intro,
  image,
  imageTall,
  alt,
  focal = "50% 50%",
  focalWide = "50% 50%",
  illustrative,
  size = "md",
  meta,
  panel,
  nav,
  id,
  children,
}: {
  kicker: string;
  title: string;
  intro?: React.ReactNode;
  /** Landscape photo (desktop; and phones too when there is no `imageTall`). */
  image: Photo;
  /** Portrait photo for phones and tablets (art direction). */
  imageTall?: Photo;
  /** One alt for the art-directed pair (defaults to the landscape photo's). */
  alt?: string;
  focal?: string;
  focalWide?: string;
  illustrative?: boolean;
  size?: "md" | "compact";
  /** A HUD line above the eyebrow (e.g. the live local time). */
  meta?: React.ReactNode;
  /** Glass HUD card on the right (desktop only). */
  panel?: React.ReactNode;
  /** A strip of links on the foot of the photo. */
  nav?: React.ReactNode;
  /** H1 id (aria-labelledby). */
  id?: string;
  children?: React.ReactNode;
}) {
  return (
    <section data-tone="night" data-hero={size === "md" ? "" : undefined} aria-labelledby={id} className={cn("relative isolate flex flex-col justify-end overflow-hidden bg-night text-pub-fg", size === "md" ? "min-h-[max(34rem,88svh)]" : "pt-header")}>
      {size === "md" && (
        <>
          {imageTall && <MediaFrame src={imageTall.src} alt={alt ?? imageTall.alt} ratio="fill" sizes="100vw" preload focal={focal} illustrative={illustrative} className="sm:hidden" />}
          <MediaFrame src={image.src} alt={alt ?? image.alt} ratio="fill" sizes="100vw" preload={!imageTall} focal={focal} focalSm={focalWide} illustrative={illustrative} className={imageTall && "max-sm:hidden"} imgClassName={motionCls.settle} />
          <div aria-hidden="true" className="pic-shade absolute inset-0" />
        </>
      )}
      <div className={cn(containers.wide, "relative grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end", size === "md" ? "pb-9 pt-[calc(var(--pub-header-h)+8rem)] sm:pb-12 lg:pb-14" : "py-8 sm:py-10 lg:py-12")}>
        <div className="min-w-0 lg:col-span-8">
          {meta && <div className="mb-4">{meta}</div>}
          <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
          <h1 id={id} className={cn("mt-3", typeScale.title)}>{title}</h1>
          {intro && <div className={cn("mt-4 text-white/85 sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
        </div>
        {panel && <div className="hidden lg:col-span-4 lg:block">{panel}</div>}
      </div>
      {nav && <div className="relative">{nav}</div>}
    </section>
  );
}
