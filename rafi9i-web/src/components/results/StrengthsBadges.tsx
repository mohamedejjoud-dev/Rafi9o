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
          className="flex items-start gap-2 border-t border-[#bcc7ae] dark:border-[#4f6049] py-3.5 text-sm font-semibold text-[#333b31] dark:text-[#dde1d8]"
        >
          <Check
            className="mt-0.5 h-4 w-4 shrink-0 text-[#3e4a41] dark:text-[#93b29b]"
            strokeWidth={3}
            aria-hidden
          />
          {s}
        </li>
      ))}
    </ul>
  );
}
