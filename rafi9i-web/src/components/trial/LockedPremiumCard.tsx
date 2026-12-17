/**
 * Rafi9i — Locked premium teaser: ruled row, blurred copy, orange lock chip.
 */
"use client";

import { Lock } from "lucide-react";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

export default function LockedPremiumCard({
  title,
  teaser,
}: {
  title: string;
  teaser: string;
}) {
  const { t } = useI18n();

  return (
    <div className={`relative overflow-hidden border-b ${RF.hairline}`}>
      <div className={`${RF.row} select-none blur-[3px]`} aria-hidden>
        <h3 className={`${RF.h3} text-foreground`}>{title}</h3>
        <p className={`${RF.small} mt-2 max-w-2xl text-muted-foreground`}>{teaser}</p>
        <div className="mt-4 space-y-2.5">
          <div className="h-1.5 w-3/4 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]" />
          <div className="h-1.5 w-2/3 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]" />
          <div className="h-1.5 w-1/2 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]" />
        </div>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/45">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-[#111613]">
          <Lock className="h-5 w-5" aria-hidden />
        </span>
        <p className="text-sm font-extrabold text-foreground">{t("premium.locked")}</p>
      </div>
    </div>
  );
}
