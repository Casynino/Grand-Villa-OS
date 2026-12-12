import { cn } from "@/lib/utils";
import { MediaFrame } from "./kit/media-frame";
import { containers } from "./kit/tokens";
import { Reveal } from "./reveal";

/** A page's closing "book" moment: the words on green beside a picture of the house under the villa's arch. */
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
    <section aria-labelledby={labelledBy} data-tone="night" className={cn("relative isolate overflow-hidden bg-night text-pub-fg", className)}>
      <div className={cn(containers.wide, "grid items-end gap-10 pt-16 sm:pt-20 lg:grid-cols-12 lg:pt-24")}>
        <Reveal className="relative flex flex-col items-start lg:col-span-6 lg:self-center lg:pb-24">
          {children}
          {meta && <p className="mt-8 text-sm text-pub-muted">{meta}</p>}
        </Reveal>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="pub-arch relative mx-auto aspect-[5/4] max-w-md rounded-b-none lg:aspect-[4/4.2] lg:max-w-none">
            <MediaFrame src={image} alt="" ratio="fill" focal={focal} sizes="(min-width: 1024px) 40vw, 28rem" />
          </div>
        </div>
      </div>
    </section>
  );
}
