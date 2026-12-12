import { cn } from "@/lib/utils";
import { containers, measure, typeScale } from "../kit/tokens";
import { HeroPicture } from "../page-hero";

type Photo = { src: string; alt: string };

/**
 * Opening of the dining pages (restaurant, bar): the words beside a framed photograph, opening hours under them.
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
  const pic = size === "md";
  return (
    <section data-tone="paper" aria-labelledby={id} className="relative text-pub-fg">
      <div className={cn(containers.page, "grid gap-x-14 gap-y-8 lg:grid-cols-12 lg:items-center", pic ? "pb-10 pt-[calc(var(--pub-header-h)+1.75rem)] sm:pb-12 lg:pb-16 lg:pt-[calc(var(--pub-header-h)+3.5rem)]" : "pb-8 pt-[calc(var(--pub-header-h)+1.75rem)] sm:pb-10 lg:items-end lg:pt-[calc(var(--pub-header-h)+2.5rem)]")}>
        <div className={cn("min-w-0", pic ? "lg:col-span-5" : "lg:col-span-8")}>
          {meta && <div className="mb-4">{meta}</div>}
          <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
          <h1 id={id} className={cn("mt-3", typeScale.title)}>{title}</h1>
          {intro && <div className={cn("mt-4 text-pub-muted sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
          {pic && panel && <div className="mt-8 hidden lg:block">{panel}</div>}
        </div>
        {pic ? (
          <HeroPicture image={image.src} mobileImage={imageTall?.src} alt={alt ?? image.alt} focal={focal} focalSm={focalWide} illustrative={illustrative} tall className="lg:col-span-7" />
        ) : (
          panel && <div className="hidden lg:col-span-4 lg:block">{panel}</div>
        )}
      </div>
      {nav && <div className="relative">{nav}</div>}
    </section>
  );
}
