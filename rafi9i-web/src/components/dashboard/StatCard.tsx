/**
 * Rafi9i — Dashboard stat: space stat strip item (ink top rule, icon +
 * label, big display numeral, hint). No card box.
 */
"use client";

import type { CSSProperties } from "react";
import CountUp from "@/components/motion/CountUp";
import { RF } from "@/components/design/space";
import type { LucideIcon } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  index = 0,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  index?: number;
}) {
  return (
    <article
      className="qe-rise border-t-2 border-foreground pt-5"
      style={{ "--d": `${index * 0.05}s` } as CSSProperties}
    >
      <p className="flex items-center gap-2 text-sm font-extrabold text-[#414c3d] dark:text-[#c9d2c0]">
        <Icon className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden />
        {label}
      </p>
      <p className={`${RF.numLg} mt-2 text-foreground`}>
        <CountUp value={value} />
      </p>
      {hint && <p className="mt-2 text-xs font-semibold text-[#5b6654] dark:text-[#a9b59e]">{hint}</p>}
    </article>
  );
}
