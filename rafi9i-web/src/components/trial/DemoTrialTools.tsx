/**
 * Rafi9i — Demonstration tools for the trial (Developer 2)
 * Lets a reviewer toggle every trial state + simulate an AI failure.
 * Clearly identified as demo-only UI; harmless in production.
 */
"use client";

import { useEffect, useState } from "react";
import { Bug, Clock, Crown, FlaskConical, RotateCcw, Timer, TimerOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  isAiFailureSimulated,
  requestPremium,
  resetAllDemoData,
  resetTrial,
  setAiFailureSimulated,
  simulateExpiredTrial,
  simulateSubscribed,
  startTrial,
} from "@/lib/mocks";
import { useI18n } from "@/lib/i18n";

export default function DemoTrialTools({ onChanged }: { onChanged: () => void }) {
  const { t } = useI18n();
  const { toast } = useToast();
  const [aiFail, setAiFail] = useState(false);

  useEffect(() => {
    setAiFail(isAiFailureSimulated());
  }, []);

  const run = (fn: () => void, message: string) => {
    fn();
    toast({ title: t("pub.demoTools.toastTitle"), description: message });
    onChanged();
  };

  return (
    <details className="border-y border-[var(--qe-hairline)] py-4 text-muted-foreground">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-extrabold text-muted-foreground hover:text-orange-700 dark:hover:text-orange-300">
        <FlaskConical className="h-4 w-4" aria-hidden />
        {t("pub.demoTools.summary")}
      </summary>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-4 text-sm font-extrabold text-foreground hover:border-orange-500"
          onClick={() => run(() => startTrial(), t("pub.demoTools.trialActiveDone"))}
        >
          <Timer className="h-4 w-4" aria-hidden /> {t("pub.demoTools.trialActive")}
        </button>
        <button
          type="button"
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-4 text-sm font-extrabold text-foreground hover:border-orange-500"
          onClick={() => run(() => simulateExpiredTrial(), t("pub.demoTools.expireDone"))}
        >
          <TimerOff className="h-4 w-4" aria-hidden /> {t("pub.demoTools.expire")}
        </button>
        <button
          type="button"
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-4 text-sm font-extrabold text-foreground hover:border-orange-500"
          onClick={() => run(() => simulateSubscribed(), t("pub.demoTools.premiumDone"))}
        >
          <Crown className="h-4 w-4" aria-hidden /> {t("pub.demoTools.premium")}
        </button>
        <button
          type="button"
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-4 text-sm font-extrabold text-foreground hover:border-orange-500"
          onClick={() => run(() => requestPremium(), t("pub.demoTools.pendingDone"))}
        >
          <Clock className="h-4 w-4" aria-hidden /> {t("pub.demoTools.pending")}
        </button>
        <button
          type="button"
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-4 text-sm font-extrabold text-foreground hover:border-orange-500"
          onClick={() => run(() => resetTrial(), t("pub.demoTools.resetTrialDone"))}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> {t("pub.demoTools.resetTrial")}
        </button>
        <button
          type="button"
          className={`qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-extrabold ${aiFail ? "bg-red-600 text-white hover:bg-red-700" : "border border-[var(--qe-hairline)] text-foreground hover:border-orange-500"}`}
          onClick={() => {
            const next = !isAiFailureSimulated();
            setAiFailureSimulated(next);
            setAiFail(next);
            toast({
              title: t("pub.demoTools.toastTitle"),
              description: next
                ? t("pub.demoTools.aiFailOnDone")
                : t("pub.demoTools.aiFailOffDone"),
            });
          }}
        >
          <Bug className="h-4 w-4" aria-hidden /> {aiFail ? t("pub.demoTools.aiFailOff") : t("pub.demoTools.aiFailOn")}
        </button>
        <button
          type="button"
          className="qe-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qe-hairline)] px-4 text-sm font-extrabold text-foreground hover:border-orange-500"
          onClick={() => run(() => resetAllDemoData(), t("pub.demoTools.resetAllDone"))}
        >
          <RotateCcw className="h-4 w-4" aria-hidden /> {t("pub.demoTools.resetAll")}
        </button>
      </div>
    </details>
  );
}
