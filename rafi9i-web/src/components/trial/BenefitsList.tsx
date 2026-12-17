/**
 * Rafi9i — Premium benefits: space ruled rows, orange icon, no card boxes.
 */
"use client";

import { Bot, ClipboardList, FileBarChart2, Brain, Map, MessageCircle } from "lucide-react";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

const BENEFITS = [
  { icon: ClipboardList, key: "premium.benefit.1" },
  { icon: FileBarChart2, key: "premium.benefit.2" },
  { icon: Bot, key: "premium.benefit.3" },
  { icon: Brain, key: "premium.benefit.4" },
  { icon: Map, key: "premium.benefit.5" },
] as const;

export default function BenefitsList({ columns = 1 }: { columns?: 1 | 2 }) {
  const { t } = useI18n();

  return (
    <ul className={`grid gap-x-12 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
      {BENEFITS.map((b) => (
        <li key={b.key} className={`${RF.row} border-b ${RF.hairline}`}>
          <h3 className="flex items-center gap-2.5 text-[1.0625rem] font-extrabold leading-snug text-foreground">
            <b.icon
              className="h-5 w-5 shrink-0 text-orange-600 dark:text-orange-400"
              aria-hidden
            />
            {t(`${b.key}.title`)}
          </h3>
          <p className={`${RF.small} mt-2 max-w-md ps-[1.875rem] text-muted-foreground`}>
            {t(`${b.key}.text`)}
          </p>
        </li>
      ))}
      <li className={`${RF.row} border-b ${RF.hairline} sm:col-span-full`}>
        <h3 className="flex items-center gap-2.5 text-[1.0625rem] font-extrabold leading-snug text-foreground">
          <MessageCircle
            className="h-5 w-5 shrink-0 text-orange-600 dark:text-orange-400"
            aria-hidden
          />
          {t("premium.benefit.pay.title")}
        </h3>
        <p className={`${RF.small} mt-2 max-w-md ps-[1.875rem] text-muted-foreground`}>
          {t("premium.benefit.pay.text")}
        </p>
      </li>
    </ul>
  );
}
