import { cn } from "@/lib/utils";
import { containers, typeScale } from "./kit/tokens";

/** The first words of an inner page: its name, and a sentence right under it. */
export function PageTop({ id, title, children, className }: { id: string; title: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn(containers.page, "pb-7 pt-[calc(var(--pub-header-h)+2rem)] text-pub-fg lg:pb-9 lg:pt-[calc(var(--pub-header-h)+3rem)]", className)}>
      <h1 id={id} className={cn(typeScale.title, "text-[clamp(1.875rem,1.5rem+1.6vw,2.875rem)]! leading-[1.06]!")}>{title}</h1>
      {children && <div className="mt-3 max-w-[38rem]">{children}</div>}
    </header>
  );
}

/** The end of an inner page: a few words and one button in the sky, over the lit house (hotel-sky.tsx). */
export function PageEnd({ id, title, body, children }: { id: string; title: React.ReactNode; body?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="text-center text-pub-fg">
      <div className={cn(containers.page, "flex flex-col items-center pb-10 pt-16 sm:pt-20 lg:pb-12 lg:pt-28")}>
      <h2 id={id} className={typeScale.heading}>{title}</h2>
      {body && <p className={cn(typeScale.body, "mt-3 max-w-[28rem] text-pub-muted")}>{body}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">{children}</div>
      </div>
      <div data-house-view className="house-view" />
    </section>
  );
}
