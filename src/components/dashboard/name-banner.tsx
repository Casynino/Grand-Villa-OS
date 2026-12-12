import Image from "next/image";
import { getT } from "@/i18n/server";
import { getSettings } from "@/server/settings";

/** The head of every desk's home: the person's first name, their job title and today's date, beside a photo of the hotel. */
/** The long role names read short in the banner (owner, 2026-11-08: "Director, not the full word"). */
const SHORT_ROLE: Record<string, string> = { "Owner / Boss": "Boss", "Managing Director (MD)": "Director" };

/** `role` is the role's name as stored (English); it is shortened if it is a long one and translated here. */
export async function NameBanner({ name, role, image = "/film/door-l.webp" }: { name: string; role: string; image?: string }) {
  const [t, settings] = await Promise.all([getT(), getSettings()]);
  const date = new Intl.DateTimeFormat(t.intl, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: settings.timezone }).format(new Date());
  return (
    <section className="flex items-stretch overflow-hidden rounded-lg bg-[#0b1224] text-white print:hidden">
      <div className="min-w-0 flex-1 px-5 py-5 sm:px-8 sm:py-9">
        <h1 className="break-words staff-title">{name}</h1>
        {/* On a phone and a tablet the top bar above already shows the date. */}
        <p className="mt-1 text-sm text-white/75">{t(SHORT_ROLE[role] ?? role)}<span className="hidden lg:inline"> · {date}</span></p>
      </div>
      <div aria-hidden className="relative w-[42%] shrink-0 sm:w-[52%]">
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 42vw, 50vw" className="object-cover" priority />
      </div>
    </section>
  );
}
