"use client";
import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { RF } from "./space";

/**
 * Behind-the-Scenes peel (space BehindScenes): three stacked sheets —
 * answers (orange) → rules (surface) → score (ink) — clipped apart by
 * one slider so the method is literally uncovered. The range input
 * covers the stage; stage captions below track the lit sheet.
 */
export default function Peel({ labels, title }: { labels: [string, string, string]; title: string }) {
  const [value, setValue] = useState(0);
  const peel1 = Math.min(100, value * 2);
  const peel2 = Math.max(0, value * 2 - 100);
  const stage = value < 34 ? 0 : value < 72 ? 1 : 2;
  const sheets = [
    { label: labels[0], cls: "bg-orange-500 text-[#111613]", clip: peel1 },
    {
      label: labels[1],
      cls: "bg-white text-foreground dark:bg-[#263126] dark:text-[#f5f6f3]",
      clip: peel2,
    },
    { label: labels[2], cls: `${RF.panelBg} ${RF.onPanel}`, clip: 0 },
  ];
  const edge = value < 50 ? peel1 : peel2;
  return (
    <div>
      <div className="qe-stack relative rounded-[1.25rem]">
        <div
          dir="ltr"
          className={`relative h-[21rem] overflow-hidden rounded-[1.25rem] border ${RF.hairline} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-orange-600 sm:h-80`}
        >
          {[2, 1, 0].map((i) => {
            const sheet = sheets[i]!;
            return (
              <div
                key={sheet.label}
                className={`absolute inset-0 ${sheet.cls}`}
                style={{ clipPath: `inset(0 0 0 ${sheet.clip}%)` }}
                aria-hidden={stage !== i}
              >
                <div className="flex h-full flex-col justify-center p-7 text-start sm:p-10">
                  <span className={`${RF.h2} block`}>
                    {i + 1} · {sheet.label}
                  </span>
                </div>
              </div>
            );
          })}
          <span
            className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 -translate-x-1/2 bg-orange-500"
            style={{ left: `${edge}%` }}
            aria-hidden
          >
            <span className="absolute left-1/2 top-1/2 flex h-[2.6rem] w-[2.6rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange-500 shadow-lg">
              <ChevronsLeftRight className="h-5 w-5 text-[#111613]" aria-hidden />
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            aria-label={title}
            aria-valuetext={labels[stage]}
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-48 [&::-moz-range-thumb]:w-12 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:min-h-48 [&::-webkit-slider-thumb]:w-12 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
          />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3" aria-hidden>
        {labels.map((label, i) => (
          <span
            key={label}
            className={`text-xs font-extrabold transition-colors duration-200 sm:text-sm ${
              stage === i
                ? "text-orange-700 dark:text-orange-300"
                : "text-muted-foreground opacity-70"
            }`}
          >
            {i + 1} · {label}
          </span>
        ))}
      </div>
    </div>
  );
}
