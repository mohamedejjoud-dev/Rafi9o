/**
 * Rafi9i — Hero
 * ----------------------------------------------------
 * Ported 1:1 from the accepted Space source
 * (rafi9i-space/client/src/App.tsx Hero + StreamDial):
 * short pitch + semicircular Bac-stream dial matcher where
 * Rafi suggests schools per stream.
 */
"use client";

import { useState, useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import RafiLogo from "@/components/ui/RafiLogo";
import { PRODUCT_ROUTES } from "@/lib/navigation";
import { useI18n, type Locale } from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";
import { useSpaceParallax } from "@/components/marketing/space-motion";

const BAC_STREAMS = [
  { id: "sm", short: "stream.sm", msg: "stream.sm.msg", compat: 94, schools: ["pub.hero.school.cpge", "pub.hero.school.um6p", "pub.hero.school.ensias"] },
  { id: "pc", short: "stream.pc", msg: "stream.pc.msg", compat: 81, schools: ["pub.hero.school.ensa", "pub.hero.school.fmp", "pub.hero.school.ensam"] },
  { id: "svt", short: "stream.svt", msg: "stream.svt.msg", compat: 88, schools: ["pub.hero.school.medPharma", "pub.hero.school.iav", "pub.hero.school.biotech"] },
  { id: "eco", short: "stream.eco", msg: "stream.eco.msg", compat: 72, schools: ["pub.hero.school.iscae", "pub.hero.school.encg", "pub.hero.school.akhawayn"] },
  { id: "lettres", short: "stream.lettres", msg: "stream.lettres.msg", compat: 65, schools: ["pub.hero.school.law", "pub.hero.school.media", "pub.hero.school.languages"] },
];

const DIAL_SHORT: Record<string, [string, string, string]> = {
  sm: ["Maths", "Maths", "رياضيات"],
  pc: ["Physique", "Physics", "فيزياء"],
  svt: ["SVT", "Life & Earth", "علوم الحياة"],
  eco: ["Éco", "Eco", "اقتصاد"],
  lettres: ["Lettres", "Humanities", "آداب"],
};

const pick = (locale: Locale, fr: string, en: string, ar: string) =>
  locale === "ar" ? ar : locale === "en" ? en : fr;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Animated counter: eases from the previous value to the new one. */
function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  const fromRef = useRef(0);
  useEffect(() => {
    if (prefersReducedMotion()) { setDisplay(value); fromRef.current = value; return; }
    const from = fromRef.current;
    if (from === value) { setDisplay(value); return; }
    let raf = 0;
    let start = 0;
    const dur = 650;
    const settle = window.setTimeout(() => { setDisplay(value); fromRef.current = value; }, dur + 150);
    const tick = (now: number) => {
      if (!start) start = now;
      const k = Math.max(0, Math.min(1, (now - start) / dur));
      const eased = 1 - Math.pow(2, -10 * k);
      const current = from + (value - from) * (k === 1 ? 1 : eased);
      setDisplay(Math.round(current));
      fromRef.current = current;
      if (k < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(settle); };
  }, [value]);
  return <span className="tabular-nums">{display}{suffix}</span>;
}

/** The Dial — rotary Bac-stream picker. Drag the needle (it resists
 *  past either end, rubber-band style, then springs into its stop),
 *  tap a stop, or use arrow keys. One gesture, five choices: the
 *  matcher stays a single decision instead of a chip grid. */
function StreamDial({ activeId, compat, onChange }: {
  activeId: string; compat: number; onChange: (id: string) => void;
}) {
  const { t, locale } = useI18n();
  const idx = Math.max(0, BAC_STREAMS.findIndex((x) => x.id === activeId));
  const [drag, setDrag] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const pos = drag ?? idx;
  const angle = -72 + pos * 36;
  const active = BAC_STREAMS[idx] ?? BAC_STREAMS[0]!;

  const posFromEvent = (e: React.PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return idx;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.96;
    const a = (Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180) / Math.PI;
    let v = (a + 72) / 36;
    if (v < 0) v *= 0.32; // rubber band past the edge
    if (v > 4) v = 4 + (v - 4) * 0.32;
    return v;
  };
  const settle = (v: number) => {
    const nearest = Math.min(4, Math.max(0, Math.round(v)));
    const stream = BAC_STREAMS[nearest];
    if (stream && stream.id !== activeId) onChange(stream.id);
  };
  const arcEnd = (v: number) => {
    const a = ((-72 + v * 36) * Math.PI) / 180;
    return { x: 100 + 84 * Math.sin(a), y: 96 - 84 * Math.cos(a) };
  };
  const end = arcEnd(Math.min(4, Math.max(0, pos)));

  return (
    <div
      ref={ref}
      dir="ltr"
      data-dragging={drag !== null}
      role="group"
      aria-label={t("hero.pickStream")}
      className="qe-dial relative mx-auto aspect-[2/1] w-full max-w-[30rem] select-none"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        const v = posFromEvent(e);
        setDrag(v); settle(v);
      }}
      onPointerMove={(e) => {
        if (drag === null) return;
        const v = posFromEvent(e);
        setDrag(v); settle(v);
      }}
      onPointerUp={() => { if (drag !== null) settle(drag); setDrag(null); }}
      onPointerCancel={() => setDrag(null)}
      onKeyDown={(e) => {
        const dirKey = locale === "ar"
          ? (e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0)
          : (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
        if (!dirKey) return;
        e.preventDefault();
        settle(idx + dirKey);
      }}
    >
      <svg viewBox="0 0 200 100" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d="M 20.1 70 A 84 84 0 0 1 179.9 70" fill="none" strokeWidth="1.6" className="stroke-[#7d8a72] dark:stroke-[#4f6049]" strokeLinecap="round" />
        <path
          d={`M 20.1 70 A 84 84 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`}
          fill="none" strokeWidth="2.6" className="stroke-orange-500" strokeLinecap="round"
        />
        {BAC_STREAMS.map((stream, i) => {
          const a = ((-72 + i * 36) * Math.PI) / 180;
          const x1 = 100 + 76 * Math.sin(a), y1 = 96 - 76 * Math.cos(a);
          const x2 = 100 + 84 * Math.sin(a), y2 = 96 - 84 * Math.cos(a);
          return (
            <line key={stream.id} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="2" strokeLinecap="round"
              className={i === idx ? "stroke-orange-500" : "stroke-[#67735e] dark:stroke-[#8b9780]"} />
          );
        })}
      </svg>
      <div className="qe-dial-needle absolute inset-0" style={{ transform: `rotate(${angle}deg)` }} aria-hidden>
        <span className="absolute bottom-[4%] left-1/2 top-[17%] w-[3px] -translate-x-1/2 rounded-full bg-orange-500" />
        <span className="absolute left-1/2 top-[13.5%] h-3 w-3 -translate-x-1/2 rounded-full bg-orange-500 ring-4 ring-orange-500/25" />
      </div>
      {BAC_STREAMS.map((stream, i) => {
        const a = ((-72 + i * 36) * Math.PI) / 180;
        const left = 50 + 42 * Math.sin(a);
        const top = 96 - 84 * Math.cos(a);
        const isActive = i === idx;
        return (
          <button
            key={stream.id}
            type="button"
            data-active={isActive}
            aria-pressed={isActive}
            aria-label={t(stream.short)}
            onClick={() => onChange(stream.id)}
            className={`qe-dial-stop absolute z-10 min-h-11 cursor-pointer whitespace-nowrap rounded-full border px-3 py-2 text-xs font-extrabold sm:px-3.5 sm:text-sm ${
              isActive
                ? "border-[#111613] bg-[#111613] text-[#f5f6f3] dark:border-orange-500 dark:bg-orange-500 dark:text-[#0e130f]"
                : "border-[#7d8a72] bg-white text-[#414c3d] hover:border-orange-400 hover:text-orange-700 dark:border-[#4f6049] dark:bg-[#1d271e] dark:text-[#c9d2c0] dark:hover:text-orange-300"
            }`}
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            {pick(locale, ...(DIAL_SHORT[stream.id] ?? [stream.id, stream.id, stream.id]))}
          </button>
        );
      })}
      <div className="pointer-events-none absolute bottom-0 left-1/2 z-[5] -translate-x-1/2 rounded-2xl bg-[var(--rf-bg)] px-3 pb-0.5 text-center" aria-live="polite">
        <p className="font-display text-4xl font-extrabold leading-none text-orange-600 dark:text-orange-400 sm:text-5xl">
          <AnimatedNumber value={compat} suffix="%" />
        </p>
        <p key={active.id} className="qe-msg mt-1.5 whitespace-nowrap text-xs font-extrabold text-foreground sm:text-sm">
          {t(active.short)}
        </p>
      </div>
    </div>
  );
}

export default function Hero() {
  const { t, locale } = useI18n();
  const [activeId, setActiveId] = useState("sm");
  const active = BAC_STREAMS.find((s) => s.id === activeId) ?? BAC_STREAMS[0]!;

  const { session } = useSession();

  // Typewriter for Rafi's message: space variable keystroke speed,
  // pauses on punctuation, blinking caret (instant under reduced motion).
  const message = t(active.msg);
  const [typedCount, setTypedCount] = useState(0);
  const [typedFor, setTypedFor] = useState(message);
  if (typedFor !== message) {
    // Stream switched: restart from empty instead of flashing the new
    // message truncated to the previous message's length.
    setTypedFor(message);
    setTypedCount(0);
  }
  const typed = message.slice(0, typedCount);
  useEffect(() => {
    if (prefersReducedMotion()) {
      const id = window.setTimeout(() => setTypedCount(message.length), 0);
      return () => window.clearTimeout(id);
    }
    let chars = 0;
    let timer = 0;
    const step = () => {
      chars += 1;
      setTypedCount(chars);
      if (chars >= message.length) return;
      const ch = message[chars - 1] ?? "";
      const pause = /[.,;:!?…]/.test(ch) ? 320 : 0;
      timer = window.setTimeout(step, 42 + Math.random() * 78 + pause);
    };
    timer = window.setTimeout(step, 350);
    return () => window.clearTimeout(timer);
  }, [message]);

  // Headline reveals line by line from behind a mask: sentence one,
  // then "With Rafi, …" — same words, staged entrance.
  const dialRef = useSpaceParallax<HTMLDivElement>(0.035);
  const foxRef = useSpaceParallax<HTMLSpanElement>(0.09);
  const lead = t("hero.title.lead");
  const dot = lead.indexOf(". ");
  const line1 = dot > 0 ? lead.slice(0, dot + 1) : lead;
  const line2Lead = dot > 0 ? lead.slice(dot + 2) : "";
  const trail = t("hero.title.trail");

  return (
    <section className="qe-hero relative overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-16">
      <div className="qe-shell relative grid items-start gap-14 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <div className="flex flex-col items-start lg:col-span-7">
          <h1 className="qe-display font-display font-extrabold text-foreground">
            <span className="qe-line-mask" style={{ "--d": ".05s" } as CSSProperties}><span>{line1}</span></span>
            <span className="qe-line-mask" style={{ "--d": ".17s" } as CSSProperties}>
              <span>
                {line2Lead}{line2Lead ? " " : ""}
                <span className="relative inline-block whitespace-nowrap text-orange-600 dark:text-orange-400">
                  {t("pub.mascot.name")}{trail.startsWith(",") ? "," : ""}
                </span>
                {trail.startsWith(",") ? trail.slice(1) : trail}
              </span>
            </span>
          </h1>
          <p className="qe-rise qe-lead mt-6 max-w-md text-[#414c3d] dark:text-[#c9d2c0]" style={{ "--d": ".14s" } as CSSProperties}>{t("home.hero.body")}</p>
          <div className="qe-rise mt-8 flex w-full flex-col items-start gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-7 lg:mb-10" style={{ "--d": ".22s" } as CSSProperties}>
            <Link
              href={session ? "/assessment/basic" : PRODUCT_ROUTES.register}
              className="hrp-btn inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#111613] px-5 text-center text-[0.9375rem] font-extrabold leading-[1.2] text-[#f5f6f3] hover:bg-orange-600 dark:bg-[#eef1ea] dark:text-[#0e130f] dark:hover:bg-orange-500 dark:hover:text-[#0e130f] sm:w-auto sm:px-7"
            >
              {t("hero.cta.free")}
              <ArrowRight className="hrp-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
            </Link>
            <Link
              href="/agent"
              className="group inline-flex cursor-pointer items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300"
            >
              <span className="border-b-2 border-orange-500 pb-0.5">{t("nav.agent")}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
            </Link>
          </div>
          <p className="qe-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#bcc7ae] pt-6 text-sm font-semibold text-[#5b6654] dark:border-[#4f6049] dark:text-[#a9b59e] lg:mt-auto lg:w-full" style={{ "--d": ".3s" } as CSSProperties}>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{t("hero.trust.q")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{t("hero.trust.schools")}
            </span>
          </p>
        </div>

        <div ref={dialRef} className="qe-rise qe-parallax relative w-full lg:col-span-5 lg:pt-1" style={{ "--d": ".18s" } as CSSProperties}>
          <div className="flex items-center gap-4">
            <span ref={foxRef} className="qe-parallax inline-flex shrink-0">
              <RafiLogo key={active.id} iconOnly size={80} mood="happy" alt={t("pub.mascot.alt.default")} className="h-16 w-16 sm:h-20 sm:w-20" />
            </span>
            <p key={active.id} className="qe-msg qe-h3 min-h-[3.4rem] max-w-sm font-bold text-foreground">
              <span aria-label={message}>
                <span aria-hidden>{typed}</span>
                <span className="hrp-caret" aria-hidden />
              </span>
            </p>
          </div>
          <p className="mt-8 text-center text-sm font-bold text-[#5b6654] dark:text-[#a9b59e]">{t("hero.pickStream")}</p>
          <div className="mt-1">
            <StreamDial activeId={activeId} compat={active.compat} onChange={setActiveId} />
          </div>
          <div className="mt-8 border-t border-[#bcc7ae] pt-6 dark:border-[#4f6049]">
            <p className="text-sm font-bold text-[#5b6654] dark:text-[#a9b59e]">{pick(locale, "Écoles pour toi", "Schools for you", "مدارس تناسبك")}</p>
            <div className="qe-progress mt-4 h-1.5 rounded-full bg-[#bcc7ae] dark:bg-[#4f6049]" role="progressbar" aria-valuenow={active.compat} aria-valuemin={0} aria-valuemax={100}>
              <div className="qe-progress-fill" style={{ width: `${active.compat}%` }} />
            </div>
            <ul key={active.id} className="mt-4 divide-y divide-[#bcc7ae] dark:divide-[#4f6049]">
              {active.schools.map((school, i) => (
                <li key={school} className="qe-rise flex items-center gap-2.5 py-3 text-[0.9375rem] font-bold text-foreground" style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
                  <Check className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{t(school)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
