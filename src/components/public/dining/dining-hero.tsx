import { cn } from "@/lib/utils";
import { MediaFrame } from "../kit/media-frame";
import { containers, measure, typeScale } from "../kit/tokens";

type Photo = { src: string; alt: string };

/**
 * Opening of the dining pages (restaurant, bar, menu): words on villa green, the picture under the villa's arch.
 * `panel` (opening hours and the like) sits under the words; `nav` is the strip of links along the foot.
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
    <section data-tone="night" aria-labelledby={id} className="relative isolate overflow-hidden bg-night pt-header text-pub-fg">
      <div className={cn(containers.wide, "grid gap-9 lg:grid-cols-12 lg:items-end lg:gap-10", size === "md" ? "pt-9 sm:pt-12 lg:pt-14" : "py-9 sm:py-12 lg:py-14")}>
        <div className={cn("min-w-0 lg:col-span-7 lg:self-center", size === "md" && "lg:pb-16")}>
          {meta && <div className="mb-4">{meta}</div>}
          <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{kicker}</p>
          <h1 id={id} className={cn("mt-3 max-w-3xl sm:mt-4", typeScale.title)}>
            {title}
          </h1>
          {intro && <div className={cn("mt-4 text-pub-muted sm:mt-5", typeScale.lede, measure.lede)}>{intro}</div>}
          {children}
          {panel && <div className="mt-8 hidden max-w-md lg:block">{panel}</div>}
        </div>
        {size === "md" && (
          <div className="min-w-0 lg:col-span-5 xl:col-start-8">
            <div className="pub-arch relative mx-auto aspect-[5/4] max-w-xl rounded-b-none lg:aspect-square lg:max-w-none">
              <MediaFrame
                src={(imageTall ?? image).src}
                alt={alt ?? image.alt}
                ratio="fill"
                sizes="(min-width: 1024px) 42vw, 100vw"
                preload
                focal={focal}
                focalSm={focalWide}
                illustrative={illustrative}
              />
            </div>
          </div>
        )}
      </div>
      {nav}
    </section>
  );
}
