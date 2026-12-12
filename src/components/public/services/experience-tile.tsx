import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { MediaFrame } from "../kit/media-frame";
import { typeScale } from "../kit/tokens";

/** One thing to enjoy at the hotel: a photograph, its name (the link, stretched over the whole tile), one line and where it leads. */
export function ExperienceTile({
  href,
  image,
  title,
  body,
  fact,
  cta,
  focal,
  headingLevel = 3,
}: {
  href: string;
  image: { src: string; alt: string };
  title: string;
  body: React.ReactNode;
  fact?: React.ReactNode;
  /** The visual call to action under the tile ("Visit the bar"). */
  cta: string;
  focal?: string;
  headingLevel?: 3 | 4;
}) {
  const H = headingLevel === 3 ? "h3" : "h4";
  return (
    <article className="group relative flex h-full flex-col rounded-[2px]">
      <MediaFrame
        src={image.src}
        alt={image.alt}
        ratio="4/5"
        focal={focal}
        rounded="soft"
        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 76vw"
      />
      <H className={cn(typeScale.item, "mt-4 text-pub-fg")}>
        <Link
          href={href}
          className="after:absolute after:inset-0 after:z-10 after:rounded-sm focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-gold"
        >
          {title}
        </Link>
      </H>
      <p className="mt-2 text-[15px] leading-relaxed text-pub-muted">{body}</p>
      {fact && <p className={cn(typeScale.meta, "mt-3 text-pub-eyebrow")}>{fact}</p>}
      <span
        aria-hidden="true"
        className={cn(
          typeScale.cta,
          "mt-auto inline-flex items-center gap-2 pt-5 text-pub-fg transition-colors duration-200 group-hover:text-pub-eyebrow motion-reduce:transition-none",
        )}
      >
        {cta}
        <ArrowRight
          className="size-4 transition-transform duration-300 ease-pub group-hover:translate-x-0.5 motion-reduce:transition-none"
          strokeWidth={1.6}
        />
      </span>
    </article>
  );
}
