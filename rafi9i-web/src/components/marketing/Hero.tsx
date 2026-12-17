/**
 * Rafi9i — Hero
 * ----------------------------------------------------
 * Short pitch + an interactive Moroccan Bac stream matcher
 * where Rafi (the logo fox) suggests schools per stream.
 */
"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { ArrowRight, Check, GraduationCap, MessageCircle } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/shared/Buttons";
import RafiLogo from "@/components/ui/RafiLogo";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n } from "@/lib/i18n";

interface BacStream {
  id: string;
  name: string;
  short: string;
  /** Translation keys of the suggested schools. */
  topMatches: string[];
  message: string;
  compat: number;
}

// Demo affinity rates: deliberately spread out so each stream reads differently.
const BAC_STREAMS_CONFIG: Omit<BacStream, "name">[] = [
  {
    id: "sm",
    short: "stream.sm",
    topMatches: ["pub.hero.school.cpge", "pub.hero.school.um6p", "pub.hero.school.ensias"],
    message: "stream.sm.msg",
    compat: 94,
  },
  {
    id: "pc",
    short: "stream.pc",
    topMatches: ["pub.hero.school.ensa", "pub.hero.school.fmp", "pub.hero.school.ensam"],
    message: "stream.pc.msg",
    compat: 81,
  },
  {
    id: "svt",
    short: "stream.svt",
    topMatches: ["pub.hero.school.medPharma", "pub.hero.school.iav", "pub.hero.school.biotech"],
    message: "stream.svt.msg",
    compat: 88,
  },
  {
    id: "eco",
    short: "stream.eco",
    topMatches: ["pub.hero.school.iscae", "pub.hero.school.encg", "pub.hero.school.akhawayn"],
    message: "stream.eco.msg",
    compat: 72,
  },
  {
    id: "lettres",
    short: "stream.lettres",
    topMatches: ["pub.hero.school.law", "pub.hero.school.media", "pub.hero.school.languages"],
    message: "stream.lettres.msg",
    compat: 65,
  },
];

export default function Hero() {
  const { t, locale } = useI18n();
  const [activeStreamId, setActiveStreamId] = useState("sm");

  // Recalculate streams when locale changes
  const BAC_STREAMS: BacStream[] = useMemo(() => BAC_STREAMS_CONFIG.map(stream => ({
    ...stream,
    name: t(stream.short),
    message: t(stream.message),
    topMatches: stream.topMatches.map((key) => t(key)),
  })), [locale, t]);

  const activeStream = BAC_STREAMS.find(s => s.id === activeStreamId) || BAC_STREAMS[0];
  const activeIndex = Math.max(0, BAC_STREAMS.findIndex(s => s.id === activeStreamId));
  // Dial: continuous angle with rubber-band resistance past the ends.
  const [dialAngle, setDialAngle] = useState<number | null>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const STEP = 36; // degrees per stream stop
  const baseAngle = (activeIndex - (BAC_STREAMS.length - 1) / 2) * STEP;
  const angle = dialAngle ?? baseAngle;
  const angleToIndex = (a: number) =>
    Math.min(BAC_STREAMS.length - 1, Math.max(0, Math.round(a / STEP + (BAC_STREAMS.length - 1) / 2)));
  const pointerAngle = (e: React.PointerEvent) => {
    const rect = dialRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
  };
  const onDialMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    let a = pointerAngle(e);
    const min = -((BAC_STREAMS.length - 1) / 2) * STEP;
    const max = -min;
    // rubber band: resistance grows past the ends
    if (a < min) a = min + (a - min) * 0.35;
    if (a > max) a = max + (a - max) * 0.35;
    setDialAngle(a);
    const idx = angleToIndex(a);
    if (BAC_STREAMS[idx].id !== activeStreamId) setActiveStreamId(BAC_STREAMS[idx].id);
  };
  const endDial = () => { setDragging(false); setDialAngle(null); };
  // Typewriter for Rafi's message (instant under reduced motion).
  const [typedCount, setTypedCount] = useState(0);
  const typed = activeStream.message.slice(0, typedCount);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setTimeout(() => setTypedCount(activeStream.message.length), 0);
      return () => window.clearTimeout(id);
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTypedCount(i);
      if (i >= activeStream.message.length) window.clearInterval(id);
    }, 18);
    return () => window.clearInterval(id);
  }, [activeStream.message]);

  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
      

      <div className="relative qe-shell grid items-center gap-14 lg:grid-cols-2 lg:gap-12">
        {/* Copy & actions */}
        <div className="flex flex-col items-start">
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl lg:leading-[1.02]">
            <span className="qe-line-mask"><span>{t("hero.title.lead")}</span></span>
            <span className="qe-line-mask"><span><span className="text-orange-600 dark:text-orange-400">{t("pub.mascot.name")}</span>{t("hero.title.trail")}</span></span>
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            {t("home.hero.body")}
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <PrimaryButton href={PRODUCT_ROUTES.register} size="lg" className="w-full sm:w-auto">
              <span>{t("hero.cta.free")}</span>
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
            </PrimaryButton>
            <SecondaryButton href="/agent" size="lg" className="w-full sm:w-auto">
              <MessageCircle className="h-5 w-5 text-orange-500" aria-hidden />
              <span>{t("nav.agent")}</span>
            </SecondaryButton>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {[t("hero.trust.q"), t("hero.trust.schools")].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-orange-500" strokeWidth={3} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Interactive Bac stream matcher */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="border-t-2 border-foreground pt-6">
            {/* Rafi speaking */}
            <div className="flex items-start gap-3">
              <RafiLogo key={activeStream.id} iconOnly size={44} className="qe-mood-happy shrink-0" />
              <p aria-live="polite" className="min-h-12 text-base font-medium leading-relaxed text-foreground">
                {typed}
                <span aria-hidden className="ms-0.5 inline-block h-4 w-0.5 animate-pulse bg-orange-500 align-middle" />
              </p>
            </div>

            {/* Stream Dial: drag, tap a stop, or use arrow keys */}
            <p className="mt-8 mb-2 text-sm font-semibold text-muted-foreground">
              {t("hero.pickStream")}
            </p>
            <div
              ref={dialRef}
              role="slider"
              tabIndex={0}
              aria-label={t("hero.pickStream")}
              aria-valuemin={0}
              aria-valuemax={BAC_STREAMS.length - 1}
              aria-valuenow={activeIndex}
              aria-valuetext={activeStream.name}
              onKeyDown={(e) => {
                const rtl = document.documentElement.dir === "rtl";
                const forward = rtl ? "ArrowLeft" : "ArrowRight";
                const back = rtl ? "ArrowRight" : "ArrowLeft";
                if (e.key === forward || e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveStreamId(BAC_STREAMS[Math.min(BAC_STREAMS.length - 1, activeIndex + 1)].id);
                } else if (e.key === back || e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveStreamId(BAC_STREAMS[Math.max(0, activeIndex - 1)].id);
                }
              }}
              onPointerDown={(e) => { setDragging(true); (e.target as HTMLElement).setPointerCapture?.(e.pointerId); onDialMove(e); }}
              onPointerMove={onDialMove}
              onPointerUp={endDial}
              onPointerCancel={endDial}
              className="relative mx-auto mt-2 h-44 w-44 cursor-grab touch-none select-none rounded-full border border-[var(--qe-hairline)] active:cursor-grabbing"
            >
              {BAC_STREAMS.map((stream, i) => {
                const a = ((i - (BAC_STREAMS.length - 1) / 2) * STEP - 90) * (Math.PI / 180);
                const x = 50 + 42 * Math.cos(a);
                const y = 50 + 42 * Math.sin(a);
                return (
                  <span
                    key={stream.id}
                    aria-hidden
                    className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${stream.id === activeStream.id ? "bg-orange-500" : "bg-[var(--qe-hairline)]"}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                  />
                );
              })}
              <span
                aria-hidden
                className="absolute left-1/2 top-1/2 h-[42%] w-1 origin-bottom rounded-full bg-orange-500"
                style={{ transform: `translate(-50%,-100%) rotate(${angle}deg)`, transition: dragging ? "none" : "transform .45s cubic-bezier(0.34,1.56,0.64,1)" }}
              />
              <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-foreground text-background">
                <span className="qe-numeral text-2xl leading-none">{activeStream.compat}%</span>
              </span>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {BAC_STREAMS.map((stream) => (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => setActiveStreamId(stream.id)}
                  aria-pressed={activeStream.id === stream.id}
                  className={`qe-press min-h-11 rounded-full border px-4 py-2 text-xs font-bold ${activeStream.id === stream.id ? "border-foreground bg-foreground text-background" : "border-[var(--qe-hairline)] text-muted-foreground hover:border-orange-500 hover:text-foreground"}`}
                >
                  {stream.name}
                </button>
              ))}
            </div>

            {/* Affinity + schools */}
            <div className="mt-8 border-t border-[var(--qe-hairline)] pt-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                  <GraduationCap className="h-4 w-4 text-orange-500" aria-hidden />
                  {t("hero.schoolsForYou")}
                </span>

              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--qe-hairline)]" aria-hidden>
                <div
                  className="h-full rounded-full bg-orange-500 transition-[width] duration-500"
                  style={{ width: `${activeStream.compat}%` }}
                />
              </div>
              <ul className="mt-2">
                {activeStream.topMatches.map((school, i) => (
                  <li key={school} className="flex items-baseline gap-4 border-b border-[var(--qe-hairline)] py-3">
                    <span className="qe-numeral text-xs text-orange-600 dark:text-orange-400">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-lg font-bold text-foreground">{school}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
