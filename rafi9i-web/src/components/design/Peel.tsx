"use client";
import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { RF } from "./space";

export type PeelSheet = { title: string; body: string; chips: string[] };

/**
 * Behind-the-Scenes peel — 1:1 with space BehindScenes: three stacked
 * sheets (answers orange → rules surface → score ink), each carrying
 * title + body + chips, vertically centered in a 21rem/20rem stage,
 * clipped apart by one slider. Captions + drag hint below.
 */
export default function Peel({
  sheets,
  ariaLabel,
  hint,
  rtl = false,
}: {
  sheets: [PeelSheet, PeelSheet, PeelSheet];
  ariaLabel: string;
  hint: string;
  rtl?: boolean;
}) {
  const [value, setValue] = useState(0);
  const peel1 = Math.min(100, value * 2);
  const peel2 = Math.max(0, value * 2 - 100);
  const stage = value < 34 ? 0 : value < 72 ? 1 : 2;
  const clips = [peel1, peel2, 0];
  const styles = [
    { cls: "bg-orange-500 text-[#0b0f0d] dark:text-[#0e130f]", chipCls: "border-[rgb(11_15_13/0.3)]" },
    {
      cls: "bg-white text-[#111613] dark:bg-[#263126] dark:text-[#eef1ea]",
      chipCls: "border-[#7d8a72] dark:border-[#4f6049]",
    },
    { cls: "bg-[#111613] text-[#f5f6f3] dark:bg-[#1d271e] dark:text-[#eef1ea]", chipCls: "border-[rgb(245_246_243/0.3)] dark:border-[rgb(238_241_234/0.3)]" },
  ];
  const edge = value < 50 ? peel1 : peel2;
  return (
    <div>
      <div className="qe-stack relative rounded-[1.25rem]">
        <div
          dir="ltr"
          className="relative h-[21rem] overflow-hidden rounded-[1.25rem] border border-[#bcc7ae] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-orange-600 dark:border-[#4f6049] sm:h-80"
        >
          {[2, 1, 0].map((i) => {
            const sheet = sheets[i]!;
            const st = styles[i]!;
            return (
              <div
                key={sheet.title}
                dir={rtl ? "rtl" : "ltr"}
                className={`absolute inset-0 ${st.cls}`}
                style={{ clipPath: `inset(0 0 0 ${clips[i]}%)` }}
                aria-hidden={stage !== i}
              >
                <div className="flex h-full flex-col justify-center p-7 text-start sm:p-10">
                  <h3 className={`${RF.h2} font-extrabold ${i === 0 ? "!text-[#0b0f0d] dark:!text-[#0e130f]" : i === 2 ? "!text-[#f5f6f3] dark:!text-[#eef1ea]" : ""}`}>
                    {sheet.title}
                  </h3>
                  <p className={`${RF.body} mt-4 max-w-xl font-medium`}>{sheet.body}</p>
                  <p className="mt-6 flex flex-wrap gap-2">
                    {sheet.chips.map((chip) => (
                      <span
                        key={chip}
                        className={`rounded-full border px-3 py-1.5 text-xs font-extrabold ${st.chipCls}`}
                      >
                        {chip}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
            );
          })}
          <span
            className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 -translate-x-1/2 bg-orange-500"
            style={{ left: `${edge}%` }}
            aria-hidden
          >
            <span className="absolute left-1/2 top-1/2 flex h-[2.6rem] w-[2.6rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange-500 shadow-[var(--rf-shadow-float)]">
              <ChevronsLeftRight className="h-5 w-5 text-[#0b0f0d] dark:text-[#0e130f]" aria-hidden />
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            aria-label={ariaLabel}
            aria-valuetext={sheets[stage]?.title}
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-48 [&::-moz-range-thumb]:w-12 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:min-h-48 [&::-webkit-slider-thumb]:w-12 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-transparent"
          />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3" aria-hidden>
        {sheets.map((sheet, i) => (
          <span
            key={sheet.title}
            className={`text-xs font-extrabold transition-colors duration-200 sm:text-sm ${
              stage === i
                ? "text-orange-700 dark:text-orange-300"
                : "text-[#67735e] dark:text-[#8b9780]"
            }`}
          >
            {sheet.title}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs font-semibold text-[#5b6654] dark:text-[#a9b59e]">{hint}</p>
    </div>
  );
}
