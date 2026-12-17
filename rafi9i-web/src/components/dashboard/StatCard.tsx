/**
 * Rafi9i — Dashboard stat card (Developer 2)
 */
"use client";

import CountUp from "@/components/motion/CountUp";
import type { LucideIcon } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
className={`border-t-2 pt-4 ${accent ? "border-orange-500" : "border-foreground"}`}
    >
      <div className="flex items-center gap-2">
        <span
className="text-orange-600 dark:text-orange-400"
        >
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      </div>
      <p className="qe-numeral mt-2.5 text-4xl text-foreground">
        <CountUp value={value} />
      </p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
