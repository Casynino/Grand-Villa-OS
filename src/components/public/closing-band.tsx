import { cn } from "@/lib/utils";
import { MediaFrame } from "./kit/media-frame";
import { Reveal } from "./reveal";

/** A page's closing "book" moment: a framed picture with the words on it, inside the page width. */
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
    <section aria-labelledby={labelledBy} data-tone="night" className={cn("px-5 pb-12 pt-4 text-pub-fg sm:px-8 lg:pb-20", className)}>
      <div className="relative isolate mx-auto flex min-h-[22rem] max-w-[73rem] flex-col justify-end overflow-hidden rounded-[14px] lg:min-h-[26rem]">
        <MediaFrame src={image} alt="" ratio="fill" focal={focal} sizes="(min-width: 1280px) 73rem, 100vw" />
        <div aria-hidden="true" className="band-shade absolute inset-0" />
        <div className="relative max-w-2xl p-7 sm:p-10 lg:p-14 [&_h2]:text-[clamp(1.75rem,1.25rem+2vw,2.875rem)] [&_h2]:leading-[1.04]">
          <Reveal className="flex flex-col items-start">
            {children}
            {meta && <p className="mt-6 text-sm text-white/75">{meta}</p>}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
