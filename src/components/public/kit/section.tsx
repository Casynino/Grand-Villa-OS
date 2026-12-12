import { cn } from "@/lib/utils";
import { Atmosphere, type AtmosphereOptions } from "./atmosphere";
import { SectionIndex } from "./hud";
import { containers, pageTop, sectionSpace, tones, type ContainerWidth, type SectionSpace, type Tone } from "./tokens";

const GLOW = { none: "", top: "", bottom: "", sky: "" } as const;

export type SectionGlow = keyof typeof GLOW;

/** Data attribute that makes kit text colours follow a tone inside any custom block. */
export function toneAttr(tone: Exclude<Tone, "none">) {
  return { "data-tone": tone } as const;
}

/** Page-width wrapper with the standard gutters (16px phones, 32px tablet/desktop). */
export function Container({
  width = "default",
  className,
  children,
}: {
  width?: ContainerWidth;
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn(containers[width], className)}>{children}</div>;
}

/** The name shown above a band. */
export interface SectionMarker {
  index?: string | number;
  label: React.ReactNode;
  aside?: React.ReactNode;
}

/**
 * A page band: tone (colour), vertical rhythm and content width in one place.
 * `first` clears the fixed header; `width="bleed"` drops the inner container; `marker.label` names the band.
 */
export function Section({
  tone = "paper",
  space = "md",
  width = "default",
  glow = "none",
  first = false,
  as: Tag = "section",
  id,
  labelledBy,
  atmosphere = "rich",
  pattern = "auto",
  aurora,
  beam,
  stars,
  marker,
  className,
  containerClassName,
  children,
}: {
  tone?: Tone;
  space?: SectionSpace;
  width?: ContainerWidth | "bleed";
  glow?: SectionGlow;
  first?: boolean;
  as?: "section" | "div" | "article" | "aside";
  id?: string;
  /** id of the heading that names this section (aria-labelledby). */
  labelledBy?: string;
  marker?: SectionMarker;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
} & AtmosphereOptions) {
  const indexLine = marker && (
    <SectionIndex index={marker.index} label={marker.label} aside={marker.aside} className="mb-4" />
  );
  return (
    <Tag
      id={id}
      aria-labelledby={labelledBy}
      data-tone={tone === "none" ? undefined : tone}
      className={cn(
        "relative isolate",
        tones[tone],
        sectionSpace[space],
        first && pageTop[space],
        GLOW[glow],
        id && "scroll-mt-header",
        className,
      )}
    >
      <Atmosphere tone={tone} atmosphere={atmosphere} pattern={pattern} aurora={aurora} beam={beam} stars={stars} />
      {width === "bleed" ? (
        <>
          {indexLine && <div className={containers.wide}>{indexLine}</div>}
          {children}
        </>
      ) : (
        <div className={cn(containers[width], containerClassName)}>
          {indexLine}
          {children}
        </div>
      )}
    </Tag>
  );
}
