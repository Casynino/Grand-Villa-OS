import { cn } from "@/lib/utils";
import { MediaFrame } from "./kit/media-frame";
import { containers } from "./kit/tokens";
import { Reveal } from "./reveal";

/** A page's closing "book" moment: the picture edge to edge, the words large on its foot, running into the footer. */
export function ClosingBand({
  image,
  focal = "50% 50%",
  labelledBy,
  meta,
  className,
  children,
}: {
  image: string;
  focal?: string;
  /** id of the band's heading. */
  labelledBy: string;
  /** A quiet line under the content. */
  meta?: React.ReactNode | false;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={labelledBy} data-tone="night" className={cn("relative isolate flex min-h-[max(30rem,82svh)] flex-col justify-end overflow-hidden bg-night text-pub-fg", className)}>
      <MediaFrame src={image} alt="" ratio="fill" focal={focal} sizes="100vw" parallax={5} />
      <div aria-hidden="true" className="closing-shade absolute inset-0" />
      <div className={cn(containers.wide, "relative pb-14 pt-40 sm:pb-20 lg:pb-24")}>
        <Reveal className="flex flex-col items-start">
          {children}
          {meta && <p className="mt-8 text-sm text-white/75">{meta}</p>}
        </Reveal>
      </div>
    </section>
  );
}
