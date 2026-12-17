/**
 * Rafi9i — Roadmap steps: space stacking cards (sticky, slight tilt,
 * ink when done) with pulse-to-confirm — first tap arms, second confirms.
 * Shared by the Premium result and the dashboard roadmap page.
 * onToggle semantics unchanged.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { pick } from "@/components/dashboard/DashboardUI";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";
import type { RoadmapStep } from "@/lib/types";

export interface RoadmapTasksProps {
  steps: RoadmapStep[];
  onToggle: (id: string, completed: boolean) => void;
}

export default function RoadmapTasks({ steps, onToggle }: RoadmapTasksProps) {
  const { t, locale } = useI18n();
  const [armed, setArmed] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const armTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (armTimer.current) window.clearTimeout(armTimer.current);
    },
    []
  );

  const nextIndex = steps.findIndex((s) => !s.completed);

  return (
    <div>
      <p
        className="text-sm font-semibold text-muted-foreground"
        role={celebrate > 0 ? "status" : undefined}
      >
        {celebrate > 0
          ? pick(
              locale,
              "Étape validée — Rafi est fier de toi. Continue !",
              "Step complete — Rafi is proud of you. Keep going!",
              "أُنجزت الخطوة — رافي فخور بك. واصل!"
            )
          : pick(
              locale,
              "Fais défiler : les étapes s'empilent. Pour valider, touche le numéro, puis confirme.",
              "Scroll: the steps stack up. To complete one, tap its number, then confirm.",
              "مرّر: تتراكم الخطوات. لإتمام خطوة، المس رقمها ثم أكّد."
            )}
      </p>
      <ol className="mt-8 pb-10">
        {steps.map((step, i) => {
          const done = step.completed;
          const isArmed = armed === step.id;
          const isNext = !done && nextIndex === i;
          return (
            <li
              key={step.id}
              className={`sticky mb-4 flex items-start gap-5 rounded-[1.25rem] border p-5 shadow-(--rf-shadow-panel) transition-colors duration-300 sm:p-7 ${
                done
                  ? `${RF.panelBg} ${RF.onPanel} border-transparent`
                  : isNext
                    ? "border-orange-400 bg-card"
                    : `border-[var(--qe-hairline)] bg-card`
              }`}
              style={{
                top: `calc(5.75rem + ${i * 0.85}rem)`,
                transform: `rotate(${i % 2 ? 0.35 : -0.35}deg)`,
                zIndex: i + 1,
              }}
            >
              <button
                type="button"
                aria-pressed={done}
                aria-label={`${step.title} — ${
                  done
                    ? t("dsh.task.markTodo", { title: step.title })
                    : isArmed
                      ? pick(
                          locale,
                          "Touche encore pour confirmer",
                          "Tap again to confirm",
                          "المس مرة أخرى للتأكيد"
                        )
                      : t("dsh.task.markDone", { title: step.title })
                }`}
                onClick={() => {
                  if (armTimer.current) window.clearTimeout(armTimer.current);
                  if (done) {
                    onToggle(step.id, false);
                    setArmed(null);
                  } else if (isArmed) {
                    onToggle(step.id, true);
                    setArmed(null);
                    setCelebrate((c) => c + 1);
                  } else {
                    setArmed(step.id);
                    armTimer.current = window.setTimeout(() => setArmed(null), 3200);
                  }
                }}
                className={`qe-press qe-numeral flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 text-lg ${
                  done || isArmed
                    ? "border-orange-500 bg-orange-500 text-[#111613]"
                    : "border-[#7d8a72] text-muted-foreground hover:border-orange-500 hover:text-orange-600 dark:border-[#4f6049] dark:hover:text-orange-300"
                } ${isArmed ? "qe-pulse-confirm" : ""}`}
              >
                {done || isArmed ? (
                  <Check className="qe-msg h-6 w-6" strokeWidth={3} aria-hidden />
                ) : (
                  i + 1
                )}
              </button>
              <div className="min-w-0 flex-1 pt-1.5">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span
                    className={`text-lg font-extrabold leading-snug sm:text-xl ${
                      done
                        ? "line-through decoration-orange-500 decoration-2"
                        : "text-foreground"
                    }`}
                  >
                    {step.title}
                  </span>
                  <span
                    className={`text-xs font-extrabold ${
                      done ? "text-orange-400" : "text-orange-700 dark:text-orange-300"
                    }`}
                  >
                    {t(`dsh.stage.${step.stage}`)}
                  </span>
                  {isNext && !isArmed && (
                    <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-[#111613]">
                      {pick(locale, "À toi", "Your move", "دورك")}
                    </span>
                  )}
                </p>
                <p
                  className={`${RF.small} mt-1.5 max-w-2xl ${
                    done ? RF.onPanelDim : "text-muted-foreground"
                  }`}
                >
                  {step.description}
                </p>
                {isArmed && (
                  <p
                    className="qe-msg mt-3 text-sm font-extrabold text-orange-700 dark:text-orange-300"
                    role="status"
                  >
                    {pick(
                      locale,
                      "Touche encore le bouton pour confirmer — bravo d'avance.",
                      "Tap the button once more to confirm — well done in advance.",
                      "المس الزر مرة أخرى للتأكيد — أحسنت مسبقاً."
                    )}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
