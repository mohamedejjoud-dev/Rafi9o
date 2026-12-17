/**
 * Rafi9i — Soft skill priority.
 * Space ResultsPage soft skills: ruled row (rf-row), name + big
 * tabular level, thin signal bar, action copy. The why/action text
 * and the mark-done toggle are the web's real data, kept as-is.
 */
"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { RF } from "@/components/design/space";
import type { SoftSkillPriority } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export interface SoftSkillCardProps {
  skill: SoftSkillPriority;
  completed?: boolean;
  onToggleComplete?: () => void;
}

export default function SoftSkillCard({
  skill,
  completed = false,
  onToggleComplete,
}: SoftSkillCardProps) {
  const { t } = useI18n();
  return (
    <article className={`${RF.row} h-full border-t ${RF.hairline}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-extrabold text-foreground">{skill.name}</h3>
        <span className={`font-display ${RF.numMd} shrink-0 font-extrabold text-orange-600 dark:text-orange-400`}>
          {skill.currentLevel}%
        </span>
      </div>
      <div
        className="qe-progress mt-2.5 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#263126]"
        role="progressbar"
        aria-valuenow={Math.round(skill.currentLevel)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("asm.level", { n: skill.currentLevel })}
      >
        <div
          className="qe-progress-fill"
          style={{ width: `${Math.min(100, Math.max(0, skill.currentLevel))}%` }}
        />
      </div>
      <p className={`${RF.small} mt-3 text-muted-foreground`}>
        <span className="font-semibold text-foreground">{t("asm.skill.why")}</span>{" "}
        {skill.reason}
      </p>
      <p className={`${RF.small} mt-2 font-medium text-foreground`}>
        <strong className="text-orange-600 dark:text-orange-400">{t("asm.skill.action")}</strong>{" "}
        {skill.action}
      </p>
      {onToggleComplete && (
        <button
          type="button"
          onClick={onToggleComplete}
          aria-pressed={completed}
          className={`qe-press mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
            completed
              ? "bg-[#111613] text-[#f5f6f3] dark:bg-[#f5f6f3] dark:text-[#0e130f]"
              : `border ${RF.hairline} text-foreground hover:border-orange-400 hover:text-orange-700 dark:hover:text-orange-300`
          }`}
        >
          {completed ? (
            <CheckCircle2 className="h-4 w-4" aria-hidden />
          ) : (
            <Circle className="h-4 w-4" aria-hidden />
          )}
          {completed ? t("asm.skill.done") : t("asm.skill.markDone")}
        </button>
      )}
    </article>
  );
}
