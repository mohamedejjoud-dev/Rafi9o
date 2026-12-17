"use client";
import { useState } from "react";
/**
 * Behind-the-Scenes peel: drag the slider to separate the three sheets
 * behind a match — answers, rules, score. Accessible via the range input.
 */
export default function Peel({ labels, title }: { labels: [string, string, string]; title: string }) {
  const [v, setV] = useState(0);
  const sheets = [
    { label: labels[0], cls: "bg-card text-card-foreground" },
    { label: labels[1], cls: "bg-orange-500 text-stone-950" },
    { label: labels[2], cls: "bg-[#141a15] text-stone-100 dark:bg-[#263126]" },
  ];
  return (
    <div>
      <div className="relative h-56 sm:h-64" aria-hidden>
        {sheets.map((sheet, i) => (
          <div
            key={sheet.label}
            className={`absolute inset-x-0 top-0 flex h-40 items-end rounded-lg border border-[var(--qe-hairline)] p-5 sm:h-44 ${sheet.cls}`}
            style={{
              transform: `translateY(${i * v * 0.55}px) rotate(${(i - 1) * v * 0.02}deg)`,
              zIndex: 3 - i,
              transition: "transform .18s ease-out",
            }}
          >
            <span className="flex items-baseline gap-3">
              <span className="qe-numeral text-sm opacity-70">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-2xl font-bold">{sheet.label}</span>
            </span>
          </div>
        ))}
      </div>
      <label className="mt-2 block">
        <span className="sr-only">{title}</span>
        <input
          type="range" min={0} max={100} value={v}
          onChange={(e) => setV(Number(e.target.value))}
          aria-label={title}
          className="w-full accent-orange-500"
        />
      </label>
    </div>
  );
}
