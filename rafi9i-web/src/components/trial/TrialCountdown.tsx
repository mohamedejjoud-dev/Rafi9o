/**
 * Rafi9i — Live trial countdown: space stat-strip numerals on ink rules.
 */
"use client";

import { useEffect, useState } from "react";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

function getRemaining(expiresAt: string): { d: number; h: number; m: number; s: number } | null {
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    d: Math.floor(diff / 86_400_000),
    h: Math.floor((diff % 86_400_000) / 3_600_000),
    m: Math.floor((diff % 3_600_000) / 60_000),
    s: Math.floor((diff % 60_000) / 1000),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function TrialCountdown({ expiresAt }: { expiresAt: string }) {
  const { t } = useI18n();
  const [remaining, setRemaining] = useState<ReturnType<typeof getRemaining>>(null);

  useEffect(() => {
    const tick = () => setRemaining(getRemaining(expiresAt));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (!remaining) {
    return (
      <p className="text-sm font-extrabold text-red-600 dark:text-red-400" role="timer">
        {t("pub.countdown.expired")}
      </p>
    );
  }

  const boxes = [
    { value: remaining.d, label: t("pub.countdown.days") },
    { value: remaining.h, label: t("pub.countdown.hours") },
    { value: remaining.m, label: t("pub.countdown.min") },
    { value: remaining.s, label: t("pub.countdown.sec") },
  ];

  return (
    <div role="timer" aria-label={t("pub.countdown.aria")}>
      <div className="flex gap-x-8 sm:gap-x-12" dir="ltr">
        {boxes.map((b) => (
          <div key={b.label} className="border-t-2 border-foreground pt-4">
            <span
              className={`${RF.numLg} block text-foreground`}
              aria-label={`${b.value} ${b.label}`}
            >
              {pad(b.value)}
            </span>
            <span className="mt-2 block text-xs font-extrabold text-muted-foreground">
              {b.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
