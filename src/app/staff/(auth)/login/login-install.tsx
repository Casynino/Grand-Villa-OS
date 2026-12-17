"use client";

import { Smartphone } from "lucide-react";
import { InstallButton } from "@/components/staff/install-app";
import { useT } from "@/i18n/client";

/** "Get the full-screen app": only phones and tablets that have not installed it see this link. */
export function LoginInstall() {
  const t = useT();
  return (
    <InstallButton
      render={(openSheet) => (
        <button type="button" onClick={openSheet} className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-white/70 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffbe6b]">
          <Smartphone className="size-4" aria-hidden="true" />
          {t("Get the full-screen app")}
        </button>
      )}
    />
  );
}
