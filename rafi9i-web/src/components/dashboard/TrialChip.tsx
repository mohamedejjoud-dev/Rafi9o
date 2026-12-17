/**
 * Rafi9i — Trial status chip with self-fetch. Space chip treatment:
 * orange-filled pill for Premium, quiet hairline pill otherwise.
 */
"use client";

import { useEffect, useState } from "react";
import { Crown } from "lucide-react";
import { api } from "@/lib/api";
import { trialBadge } from "@/lib/access";
import { useI18n } from "@/lib/i18n";
import type { TrialStatus } from "@/lib/types";

export default function TrialChip({ trial: trialProp }: { trial?: TrialStatus | null } = {}) {
  const { t } = useI18n();
  const [fetched, setTrial] = useState<TrialStatus | null>(null);
  const trial = trialProp !== undefined ? trialProp : fetched;

  useEffect(() => {
    if (trialProp !== undefined) return;
    let alive = true;
    api.trial
      .status()
      .then((status) => alive && setTrial(status))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [trialProp]);

  if (!trial) return null;
  const badge = trialBadge(trial, t);
  const tone =
    trial.status === "subscribed"
      ? "bg-orange-500 text-[#111613]"
      : trial.status === "active" || trial.status === "pending"
        ? "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200"
        : "border border-[var(--qe-hairline)] text-muted-foreground";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${tone}`}
    >
      {trial.status === "subscribed" && <Crown className="h-3.5 w-3.5" aria-hidden />}
      {badge.label}
    </span>
  );
}
