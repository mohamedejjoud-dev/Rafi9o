/**
 * Rafi9i — Strengths display.
 * Space results: ruled check rows (sage check), no badge chips.
 */
"use client";

import { Check } from "lucide-react";

export default function StrengthsBadges({ strengths }: { strengths: string[] }) {
  return (
    <ul className="grid gap-x-12 sm:grid-cols-2">
      {strengths.map((s) => (
        <li
          key={s}
          className="flex items-start gap-2 border-t border-[var(--qe-hairline)] py-3.5 text-sm font-semibold text-[#414c3d] dark:text-[#c9d2c0]"
        >
          <Check
            className="mt-0.5 h-4 w-4 shrink-0 text-[#4c8067] dark:text-[#77a58b]"
            strokeWidth={3}
            aria-hidden
          />
          {s}
        </li>
      ))}
    </ul>
  );
}
