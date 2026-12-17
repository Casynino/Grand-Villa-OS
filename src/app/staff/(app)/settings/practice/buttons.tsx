"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { practiceDataAction } from "./actions";

export function PracticeButtons() {
  const t = useT();
  const [pending, start] = useTransition();
  const run = (mode: "add" | "remove") => start(async () => {
    if (mode === "remove" && !window.confirm(t("Remove all practice guests, bookings, payments and orders?"))) return;
    const r = await practiceDataAction(mode);
    if (r.ok) toast.success(r.message ?? t("Done.")); else toast.error(r.error);
  });
  return (
    <div className="flex flex-wrap gap-2">
      <Button disabled={pending} onClick={() => run("add")}>{pending && <Loader2 className="size-4 animate-spin" />}{t("Add practice data")}</Button>
      <Button variant="outline" disabled={pending} onClick={() => run("remove")}>{t("Remove practice data")}</Button>
      {pending && <p className="w-full text-sm text-muted-foreground">{t("Working… this can take a minute or two. Keep this page open.")}</p>}
    </div>
  );
}
