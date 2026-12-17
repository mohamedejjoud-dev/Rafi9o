/**
 * Rafi9i — HowItWorks (space HomePage journey)
 * Diagonal ink band: sticky title + mascot + 0X/03 progress on the
 * left, three tall steps lighting up one at a time on the right.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import PageContainer from "@/components/shared/PageContainer";
import RafiLogo from "@/components/ui/RafiLogo";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

const STEPS = [
  { title: "home.how.s1.title", text: "home.how.s1.text" },
  { title: "home.how.s2.title", text: "home.how.s2.text" },
  { title: "home.how.s3.title", text: "home.how.s3.text" },
] as const;

export default function HowItWorks() {
  const { t } = useI18n();
  const [litStep, setLitStep] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLitStep(2);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const i = stepRefs.current.indexOf(entry.target as HTMLLIElement);
            if (i >= 0) setLitStep(i);
          }
        }
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    stepRefs.current.forEach((el) => {
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="etapes-titre"
      className={`${RF.panelBg} ${RF.onPanel} [clip-path:polygon(0_1.6vw,100%_0,100%_calc(100%-1.6vw),0_100%)]`}
    >
      <PageContainer className="grid gap-4 py-20 sm:py-24 lg:grid-cols-12 lg:gap-12">
        <div className="self-start lg:sticky lg:top-32 lg:col-span-5 lg:py-10">
          <h2 id="etapes-titre" className={`${RF.h2} ${RF.onPanelHeading}`}>
            {t("home.how.title")}
          </h2>
          <div className="mt-8 flex items-center gap-5">
            <RafiLogo key={litStep} iconOnly size={80} mood="happy" />
            <div className="min-w-0 flex-1">
              <p className="qe-numeral text-sm text-orange-400" aria-hidden>
                0{litStep + 1} <span className={RF.onPanelMuted}>/ 03</span>
              </p>
              <div
                className="qe-progress mt-3 h-1.5 max-w-56 rounded-full bg-[rgb(245_246_243/0.15)] dark:bg-[rgb(238_241_234/0.15)]"
                role="progressbar"
                aria-valuenow={litStep + 1}
                aria-valuemin={1}
                aria-valuemax={3}
                aria-label={t("home.how.title")}
              >
                <div
                  className="qe-progress-fill"
                  style={{ width: `${((litStep + 1) / 3) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              data-lit={litStep === i}
              className={`flex min-h-[52vh] flex-col justify-center border-t border-[rgb(245_246_243/0.12)] py-12 transition-[opacity,transform] duration-[450ms] ease-[cubic-bezier(0.23,1,0.32,1)] dark:border-[rgb(238_241_234/0.12)] first:border-t-0 motion-reduce:opacity-100 lg:min-h-[68vh] lg:first:border-t ${
                litStep === i ? "opacity-100" : "opacity-[0.62]"
              }`}
            >
              <span
                className={`qe-numeral inline-flex h-16 w-16 items-center justify-center rounded-full text-3xl ring-1 transition-[background-color,color,transform] duration-[350ms] ease-[cubic-bezier(0.34,1.25,0.64,1)] ${
                  litStep === i
                    ? "scale-[1.14] bg-orange-500 text-[#0b0f0d] ring-orange-500 dark:text-[#0e130f]"
                    : "text-orange-400 ring-[rgb(245_246_243/0.25)] dark:ring-[rgb(238_241_234/0.25)]"
                }`}
                aria-hidden
              >
                {i + 1}
              </span>
              <h3 className={`${RF.h2} ${RF.onPanelHeading} mt-7 max-w-md`}>{t(step.title)}</h3>
              <p className={`${RF.lead} ${RF.onPanelDim} mt-4 max-w-md`}>{t(step.text)}</p>
            </li>
          ))}
        </ol>
      </PageContainer>
    </section>
  );
}
