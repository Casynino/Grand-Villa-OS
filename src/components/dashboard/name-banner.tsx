import Image from "next/image";
import { getT } from "@/i18n/server";
import { getSettings } from "@/server/settings";

/** The head of every desk's home: the person's first name, their job title and today's date, beside a photo of the hotel. */
/** The long role names read short in the banner (owner, 2026-11-08: "Director, not the full word"). */
const SHORT_ROLE: Record<string, string> = { "Owner / Boss": "Boss", "Managing Director (MD)": "Director" };

/** `role` is the role's name as stored (English); it is shortened if it is a long one and translated here. */
export async function NameBanner({ name, role, image = "/images/hotel/entrance.webp" }: { name: string; role: string; image?: string }) {
  const [t, settings] = await Promise.all([getT(), getSettings()]);
  const date = new Intl.DateTimeFormat(t.intl, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: settings.timezone }).format(new Date());
  return (
    <section className="flex items-stretch overflow-hidden rounded-lg border border-border bg-card print:hidden">
      <div className="min-w-0 flex-1 px-5 py-5 sm:px-7 sm:py-6">
        <h1 className="break-words font-display text-2xl leading-tight text-foreground sm:text-3xl">{name}</h1>
        {/* On a phone and a tablet the top bar above already shows the date. */}
        <p className="mt-1 text-sm text-muted-foreground">{t(SHORT_ROLE[role] ?? role)}<span className="hidden lg:inline"> · {date}</span></p>
      </div>
      <div aria-hidden className="relative w-[34%] shrink-0 sm:w-[38%]">
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 32vw, 40vw" className="object-cover" priority />
      </div>
    </section>
  );
}
