// Rafi9i — Muse-space edition. Quiet Editorial foundation (porcelain,
// ink, one fox-orange signal; Archivo + Manrope; hairline rules) with
// "The Index" navigation: a minimal bar whose Menu trigger drops a
// full-screen ink index; choosing a destination morphs the ink into a
// chapter card that lifts to reveal the new page. Originally a faithful
// clone of the user's real frontend (~/workspace/rafi9o/rafi9i-web).
// The Laravel backend runs on the user's local XAMPP and is unreachable
// here, so account/assessment/chat run in clearly badged demo mode,
// persisted via server actions.
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BarChart3, BookOpen, Bookmark, Bot, Check,
ChevronDown, ChevronsLeftRight, ClipboardCheck, Clock, Eye, EyeOff, Headphones, Heart, Home, Loader2, Lock, Moon, PawPrint, Plus, Route, Search, Send, Sparkles, Sun, Target,
TrendingUp, Trophy, User, X, type LucideIcon
} from "lucide-react";
import { api } from "./api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { TRANSLATIONS } from "./i18n-data";
import { CATALOGS } from "./catalogs";
import markImg from "./assets/rafi9i-mark.png";
import { instantScrollToTop, smoothScrollToTop } from "./scroll-top";
import wordmarkImg from "./assets/rafi9i-wordmark.png";
import wordmarkLightImg from "./assets/rafi9i-wordmark-light.png";

const FIELDS = actionFields<typeof Actions>();

type Locale = "fr" | "en" | "ar";
type Route =
  | "home" | "orientation" | "soft" | "resources" | "pricing" | "about"
  | "agent" | "login" | "register" | "assessment" | "advanced" | "results"
  | "dashboard" | "privacy" | "terms";
type DashTab = "home" | "orientation" | "soft" | "roadmap" | "progress" | "saved" | "settings";

interface DemoState {
  user: { name: string; email: string } | null;
  premium: boolean;
  answers: Record<string, unknown>;
  advancedAnswers: Record<string, unknown>;
  basicDone: boolean;
  advancedDone: boolean;
  roadmapDone: string[];
  savedFields: string[];
  resourceProgress: Record<string, number>;
  chat: { role: "user" | "rafi"; text: string }[];
  locale: Locale;
  theme: "light" | "dark";
}

const DEFAULT_STATE: DemoState = {
  user: null, premium: false, answers: {}, advancedAnswers: {},
  basicDone: false, advancedDone: false, roadmapDone: [], savedFields: [],
  resourceProgress: {}, chat: [], locale: "fr", theme: "light",
};

interface AppCtx {
  t: (key: string, vars?: Record<string, string | number>) => string;
  locale: Locale;
  dir: "ltr" | "rtl";
  state: DemoState;
  update: (patch: Partial<DemoState>) => void;
  go: (route: Route, tab?: DashTab, opts?: { fromDrawer?: boolean; noScroll?: boolean }) => void;
  dashTab: DashTab;
  setDashTab: (tab: DashTab) => void;
  /** True while demo state is being persisted (real async save). */
  saving: boolean;
}

function makeT(locale: Locale) {
  return (key: string, vars?: Record<string, string | number>) => {
    let s = TRANSLATIONS[locale]?.[key] ?? TRANSLATIONS.fr?.[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
}

const catalog = (locale: Locale) => CATALOGS[locale] ?? CATALOGS.fr;
const pick = (locale: Locale, fr: string, en: string, ar: string) =>
  locale === "ar" ? ar : locale === "en" ? en : fr;

/* ── Motion primitives ───────────────────────────────────────────────── */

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

/** Realistic typewriter: variable keystroke speed, pauses on punctuation. */
function Typewriter({ phrases, className = "" }: { phrases: string[]; className?: string }) {
  const [text, setText] = useState("");
  const key = phrases.join("|");
  useEffect(() => {
    const list = key.split("|").filter(Boolean);
    if (list.length === 0) return;
    if (prefersReducedMotion()) { setText(list[0] ?? ""); return; }
    let phrase = 0;
    let chars = 0;
    let deleting = false;
    let timer = 0;
    const step = () => {
      const current = list[phrase % list.length] ?? "";
      if (!deleting) {
        chars += 1;
        setText(current.slice(0, chars));
        if (chars >= current.length) {
          if (list.length === 1) return;
          deleting = true;
          timer = window.setTimeout(step, 1900);
          return;
        }
        const ch = current[chars - 1] ?? "";
        const pause = /[.,;:!?…]/.test(ch) ? 320 : 0;
        timer = window.setTimeout(step, 42 + Math.random() * 78 + pause);
      } else {
        chars -= 1;
        setText(current.slice(0, Math.max(0, chars)));
        if (chars <= 0) {
          deleting = false;
          phrase += 1;
          timer = window.setTimeout(step, 420);
          return;
        }
        timer = window.setTimeout(step, 22 + Math.random() * 26);
      }
    };
    timer = window.setTimeout(step, 350);
    return () => window.clearTimeout(timer);
  }, [key]);
  return (
    <span className={className} aria-label={phrases[0]}>
      <span aria-hidden>{text}</span>
      <span className="rf-caret" aria-hidden />
    </span>
  );
}

/** Scroll reveal wrapper (stagger via delay seconds). Variants are the
 *  "uncover" family of the motion language: rise (default), clip
 *  (top-down mask), diagonal (angled wipe), sweep (fade + mask edge). */
function Reveal({ children, delay = 0, className = "", variant = "rise" }: {
  children: ReactNode; delay?: number; className?: string;
  variant?: "rise" | "clip" | "diagonal" | "sweep";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) { setShown(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const variantCls = variant === "rise" ? "rf-reveal" : `rf-reveal-${variant}`;
  // The observed wrapper stays unclipped: IntersectionObserver
  // intersects the clipped box, so a fully clip-masked element would
  // never report as visible and the reveal would never fire.
  return (
    <div ref={ref} className={className}>
      <div
        className={`${variantCls} ${shown ? "rf-in" : ""} h-full`}
        style={{ "--d": `${delay}s` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}

/** Subtle scroll parallax: writes --py (px) on the element from its
 *  distance to the viewport centre, rAF-throttled, transform-only.
 *  factor ~0.04–0.1 keeps it a drift, never a ride. */
function useParallax<T extends HTMLElement>(factor = 0.06) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -factor;
      el.style.setProperty("--py", `${Math.max(-42, Math.min(42, offset)).toFixed(1)}px`);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [factor]);
  return ref;
}

/** Bending panel: pointer-driven perspective tilt (≤4°), springs flat
 *  on leave. Fine pointers only; touch and reduced-motion stay flat. */
function Bend({ children, className = "", max = 4 }: {
  children: ReactNode; className?: string; max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [bending, setBending] = useState(false);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--by", `${(px * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--bx", `${(-py * max * 2).toFixed(2)}deg`);
    setBending(true);
  };
  const onLeave = () => {
    const el = ref.current;
    if (el) { el.style.setProperty("--bx", "0deg"); el.style.setProperty("--by", "0deg"); }
    setBending(false);
  };
  return (
    <div ref={ref} data-bending={bending} onPointerMove={onMove} onPointerLeave={onLeave} className={`rf-bend ${className}`}>
      {children}
    </div>
  );
}

type FoxMood = "idle" | "happy" | "celebrate" | "thinking";

/** Rafi the fox, with moods. Static identity, expressive timing:
 *  idle peek, a small hop when something goes right, a ringed
 *  celebrate on success moments, a thinking sway while composing.
 *  Remount (key change) replays happy/celebrate. */
function Mascot({ size = 64, mood = "idle", alt = "", className = "", imgClassName = "" }: {
  size?: number; mood?: FoxMood; alt?: string; className?: string; imgClassName?: string;
}) {
  return (
    <span className={`rf-fox ${className}`} data-mood={mood} style={{ width: size, height: size }}>
      <img
        src={markImg}
        alt={alt}
        width={size}
        height={size}
        className={`h-full w-full object-contain ${mood === "idle" ? "rf-peek" : ""} ${imgClassName}`}
        aria-hidden={alt ? undefined : true}
      />
    </span>
  );
}

/** Sliding pill indicator for chip groups: mark buttons with data-pill. */
function useSlidingPill(active: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });
  const measure = useCallback(() => {
    const container = ref.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>(`[data-pill="${active}"]`);
    if (!el) { setStyle((s) => (s.opacity === 0 ? s : { opacity: 0 })); return; }
    const next: CSSProperties = {
      width: el.offsetWidth,
      height: el.offsetHeight,
      transform: `translate(${el.offsetLeft}px, ${el.offsetTop}px)`,
      opacity: 1,
    };
    setStyle((s) =>
      s.width === next.width && s.height === next.height && s.transform === next.transform && s.opacity === 1
        ? s
        : next,
    );
  }, [active]);
  useEffect(() => { measure(); });
  useEffect(() => {
    const raf = requestAnimationFrame(measure);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ref.current && ro) {
      ro.observe(ref.current);
      ref.current.querySelectorAll("[data-pill]").forEach((el) => ro.observe(el));
    }
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); window.removeEventListener("resize", measure); };
  }, [measure]);
  return { ref, style };
}

/** Field scores adjusted from the student's answers (demo scoring). */
function scoredFields(ctx: AppCtx) {
  const fields = catalog(ctx.locale).fields as any[];
  const a = ctx.state.answers as Record<string, any>;
  const picks: string[] = [
    ...((a.careerInterests as string[]) ?? []),
    ...((a.interests as string[]) ?? []),
    ...((a.favouriteSubjects as string[]) ?? []),
  ];
  const boost: Record<string, string[]> = {
    "informatique-data": ["informatique", "data", "technologie"],
    ingenierie: ["ingenierie", "sciences", "physique-chimie", "maths"],
    "medecine-sante": ["sante", "svt"],
    "commerce-gestion": ["commerce", "finance", "business", "economie", "entrepreneur"],
    "droit-sciences-po": ["droit", "droit-justice", "culture", "communication", "enseignement"],
  };
  return fields
    .map((f) => {
      const hits = (boost[f.id] ?? []).filter((v) => picks.includes(v)).length;
      const score = ctx.state.basicDone
        ? Math.min(97, Math.max(38, f.score - 12 + hits * 9))
        : f.score;
      return { ...f, score };
    })
    .sort((x, y) => y.score - x.score);
}

/* ── Shared pieces ───────────────────────────────────────────────────── */

/** The Rafi9i lockup. The circular fox mark leads, the wordmark sits
 *  on its optical centre. With reveal, the mark is uncovered by a
 *  circular mask (its own geometry) and the wordmark slides out from
 *  behind it — identity untouched, recognizable throughout. */
function Logo({ size = 36, onDark = false, reveal = false }: {
  size?: number; onDark?: boolean; reveal?: boolean;
}) {
  return (
    <span className="rf-logo inline-flex items-center gap-2.5" data-reveal={reveal}>
      <span className="rf-logo-mark-wrap" style={{ width: size, height: size }}>
        <img src={markImg} alt="" width={size} height={size} className="rf-logo-mark h-full w-full object-contain" />
      </span>
      <span className="rf-logo-word" style={{ height: size * 0.72 }}>
        <img
          src={onDark ? wordmarkLightImg : wordmarkImg}
          alt="Rafi9i"
          height={size * 0.72}
          className={`object-contain ${onDark ? "" : "dark:hidden"}`}
          style={{ height: size * 0.72 }}
        />
        {!onDark && (
          <img src={wordmarkLightImg} alt="" className="hidden object-contain dark:block" style={{ height: size * 0.72 }} />
        )}
      </span>
    </span>
  );
}

function PrimaryBtn({ children, onClick, className = "", type }: {
  children: ReactNode; onClick?: () => void; className?: string; type?: "submit" | "button";
}) {
  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      className={`rf-btn rf-btn-std inline-flex items-center justify-center gap-2 rounded-full bg-pine-900 text-sand-100 hover:bg-orange-600 dark:bg-sand-100 dark:text-pine-950 dark:hover:bg-orange-500 dark:hover:text-pine-950 cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

function SecondaryBtn({ children, onClick, className = "" }: {
  children: ReactNode; onClick?: () => void; className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rf-btn rf-btn-std inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-transparent text-pine-900 hover:border-pine-900 dark:border-pine-600 dark:text-sand-100 dark:hover:border-sand-100 cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}

/** Quiet text action with a travelling arrow — replaces boxed secondaries. */
function TextAction({ children, onClick, className = "" }: {
  children: ReactNode; onClick?: () => void; className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-2 py-2 text-sm font-extrabold text-pine-900 transition-colors duration-200 hover:text-orange-700 dark:text-sand-100 dark:hover:text-orange-300 cursor-pointer ${className}`}
    >
      <span className="border-b-2 border-orange-500 pb-0.5">{children}</span>
      <ArrowRight className="rf-arrow h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
    </button>
  );
}

type SubmitPhase = "idle" | "loading" | "success";

/** Submit button that morphs: label → spinner → success check. */
function SubmitButton({ phase, children, className = "" }: {
  phase: SubmitPhase; children: ReactNode; className?: string;
}) {
  return (
    <button
      type="submit"
      data-phase={phase}
      aria-busy={phase === "loading"}
      className={`rf-btn rf-btn-std rf-submit inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 text-orange-50 hover:bg-orange-700 cursor-pointer ${className}`}
    >
      {phase === "loading" ? (
        <Loader2 className="rf-spinner h-5 w-5" aria-hidden />
      ) : phase === "success" ? (
        <Check className="rf-check-pop h-5 w-5" strokeWidth={3} aria-hidden />
      ) : (
        children
      )}
    </button>
  );
}

/** Animated theme toggle switch with sliding sun/moon knob. */
function ThemeSwitch({ ctx }: { ctx: AppCtx }) {
  const { t, state, update } = ctx;
  const dark = state.theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      data-on={dark}
      aria-label={dark ? t("theme.light") : t("theme.dark")}
      onClick={() => update({ theme: dark ? "light" : "dark" })}
      className="rf-switch"
    >
      <span className="rf-knob" aria-hidden>
        <CrossfadeIcon on={dark} IconA={Sun} IconB={Moon} className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

function SectionHeading({ title, description, dark = false }: {
  title: string; description?: string; dark?: boolean;
}) {
  return (
    <div className="grid items-end gap-5 lg:grid-cols-12 lg:gap-12">
      <h2 className={`rf-h2 font-extrabold lg:col-span-7 ${dark ? "text-sand-100" : "text-pine-900 dark:text-sand-100"}`}>
        {title}
      </h2>
      {description && (
        <p className={`rf-lead max-w-xl lg:col-span-5 lg:pb-1 ${dark ? "text-stone-300" : "text-slate-600 dark:text-slate-300"}`}>
          {description}
        </p>
      )}
    </div>
  );
}

function RateBar({ value }: { value: number }) {
  const [width, setWidth] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    const raf = requestAnimationFrame(() => setWidth(value));
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div
      className="rf-progress mt-2.5 h-1.5 rounded-full bg-sand-200 dark:bg-pine-700"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="rf-progress-fill" style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
    </div>
  );
}

/** Crossfade icons with blur: two glyphs share one slot, swapping
 *  through a soft blur + scale so state changes feel physical. */
function CrossfadeIcon({ on, IconA, IconB, className = "h-5 w-5", spinB = false }: {
  on: boolean; IconA: LucideIcon; IconB: LucideIcon; className?: string; spinB?: boolean;
}) {
  return (
    <span className={`rf-xfade ${className}`} aria-hidden>
      <IconA data-show={!on} className="h-full w-full" />
      <IconB data-show={on} className={`h-full w-full ${spinB ? "rf-spinner" : ""}`} />
    </span>
  );
}

/* ── The Index: navigation ───────────────────────────────────────────── */

const NAV_LINKS: { route: Route; key: string }[] = [
  { route: "orientation", key: "nav.orientation" },
  { route: "soft", key: "nav.softSkills" },
  { route: "resources", key: "nav.resources" },
  { route: "pricing", key: "nav.pricing" },
  { route: "about", key: "nav.about" },
  { route: "agent", key: "nav.agent" },
];

function routeLabel(t: AppCtx["t"], locale: Locale, route: Route): string {
  switch (route) {
    case "home": return t("nav.home");
    case "orientation": return t("nav.orientation");
    case "soft": return t("nav.softSkills");
    case "resources": return t("nav.resources");
    case "pricing": return t("nav.pricing");
    case "about": return t("nav.about");
    case "agent": return t("nav.agent");
    case "login": return t("nav.login");
    case "register": return t("nav.start");
    case "assessment": return pick(locale, "Ton évaluation", "Your assessment", "تقييمك");
    case "advanced": return pick(locale, "Évaluation approfondie", "In-depth assessment", "التقييم المعمق");
    case "results": return pick(locale, "Ton résultat", "Your result", "نتيجتك");
    case "dashboard": return t("dash.space");
    case "privacy": return t("footer.privacy");
    case "terms": return t("footer.terms");
  }
}

function Navigation({ ctx, route }: { ctx: AppCtx; route: Route }) {
  const { t, locale, state, update, go } = ctx;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(window.scrollY > 12);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        barRef.current?.style.setProperty("--sp", progress.toFixed(4));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    const raf = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  useEffect(() => {
    if (wasOpenRef.current && !open) triggerRef.current?.focus({ preventScroll: true });
    wasOpenRef.current = open;
  }, [open]);

  const navigate = (r: Route) => {
    if (r === route) { setOpen(false); return; }
    setOpen(false);
    go(r, undefined, { fromDrawer: true });
  };

  const langs: { code: Locale; label: string }[] = [
    { code: "fr", label: "Français" },
    { code: "en", label: "English" },
    { code: "ar", label: "العربية" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 pt-safe">
        <div ref={barRef} data-scrolled={scrolled} className={`rf-topbar relative overflow-hidden border backdrop-blur-xl ${scrolled ? "border-slate-200 bg-sand-100/90 dark:border-pine-700 dark:bg-pine-900/85" : "border-transparent bg-sand-100/70 dark:bg-pine-900/60"}`}>
          <nav aria-label={t("pub.a11y.mainNav")} className="rf-shell flex h-[4.5rem] items-center justify-between gap-3">
            <button type="button" onClick={() => go("home")} aria-label={t("pub.a11y.homeLink")} className="rf-press shrink-0 cursor-pointer rounded-full">
              <Logo size={38} reveal />
            </button>
            <div className="flex items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => go(state.user ? "dashboard" : "login")}
                className="hidden py-2 text-sm font-bold text-slate-600 transition-colors duration-200 hover:text-orange-700 dark:text-slate-300 dark:hover:text-orange-300 min-[480px]:inline-flex cursor-pointer"
              >
                {state.user ? t("nav.dashboard") : t("nav.login")}
              </button>
              <button
                ref={triggerRef}
                type="button"
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-label={t("nav.menu")}
                onClick={() => setOpen(true)}
                className="rf-btn inline-flex items-center gap-3 rounded-full bg-pine-900 py-2.5 pe-5 ps-5 text-sm font-extrabold text-sand-100 hover:bg-orange-600 dark:bg-sand-100 dark:text-pine-950 dark:hover:bg-orange-500 dark:hover:text-pine-950 cursor-pointer"
              >
                {pick(locale, "Menu", "Menu", "القائمة")}
                <span className="rf-glyph" data-open={open} aria-hidden />
              </button>
            </div>
          </nav>
          <span className="rf-scroll-progress" aria-hidden />
        </div>
      </header>

      <div className="rf-drawer-layer" data-open={open} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("pub.a11y.mainNav")}
        aria-hidden={!open}
        data-open={open}
        className="rf-drawer fixed inset-0 z-[60] overflow-y-auto"
      >
        <div className="rf-shell flex min-h-full flex-col pb-10 pt-safe">
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between">
            <button type="button" tabIndex={open ? 0 : -1} onClick={() => navigate("home")} aria-label={t("pub.a11y.homeLink")} className="rf-press cursor-pointer rounded-xl">
              <Logo key={String(open)} size={38} reveal={open} />
            </button>
            <button
              ref={closeRef}
              type="button"
              tabIndex={open ? 0 : -1}
              aria-label={pick(locale, "Fermer le menu", "Close menu", "إغلاق القائمة")}
              onClick={() => setOpen(false)}
              className="rf-btn rf-dr-line-strong rf-dr-text inline-flex items-center gap-3 rounded-full border py-2.5 pe-5 ps-5 text-sm font-extrabold hover:border-orange-500 hover:text-[var(--dr-accent-text)] cursor-pointer"
            >
              {pick(locale, "Fermer", "Close", "إغلاق")}
              <span className="rf-glyph" data-open="true" aria-hidden />
            </button>
          </div>

          <div className="grid flex-1 items-start gap-12 pt-8 sm:pt-12 lg:grid-cols-12">
            <nav aria-label={t("pub.a11y.mainNav")} className="lg:col-span-7">
              <ul>
                {NAV_LINKS.map((l, i) => {
                  const current = route === l.route;
                  return (
                    <li key={l.route} className="rf-drawer-item rf-dr-line border-b" style={{ "--d": `${i * 0.035}s` } as CSSProperties}>
                      <button
                        type="button"
                        tabIndex={open ? 0 : -1}
                        aria-current={current ? "page" : undefined}
                        onClick={() => navigate(l.route)}
                        className="rf-drawer-link group flex w-full items-baseline gap-5 py-4 text-start cursor-pointer sm:py-5"
                      >
                        <span className="font-display rf-dr-accent w-8 shrink-0 text-sm font-extrabold tabular-nums" aria-hidden>
                          0{i + 1}
                        </span>
                        <span className={`font-display rf-h1 font-extrabold ${current ? "rf-dr-accent" : "rf-dr-text group-hover:text-[var(--dr-accent-text)]"}`}>
                          {t(l.key)}
                        </span>
                        {current
                          ? <span className="h-2.5 w-2.5 shrink-0 self-center bg-orange-500" aria-hidden />
                          : <ArrowUpRight className="rf-drawer-arrow rf-dr-accent h-7 w-7 shrink-0 self-center" aria-hidden />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <aside className="rf-drawer-item lg:col-span-4 lg:col-start-9 lg:pt-5" style={{ "--d": "0.18s" } as CSSProperties}>
              {state.user ? (
                <div>
                  <p className="rf-dr-dim text-sm font-semibold">
                    {t("dsh.home.greeting", { name: state.user.name.split(" ")[0] ?? "" })}
                  </p>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => navigate("dashboard")}
                    className="rf-btn rf-btn-std mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 hover:bg-orange-400 cursor-pointer"
                  >
                    {t("nav.dashboard")}
                    <ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => navigate("register")}
                    className="rf-btn rf-btn-std inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 hover:bg-orange-400 cursor-pointer"
                  >
                    {t("hero.cta.free")}
                    <ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
                  </button>
                  <button
                    type="button"
                    tabIndex={open ? 0 : -1}
                    onClick={() => navigate("login")}
                    className="rf-btn rf-btn-std rf-dr-line-strong rf-dr-text inline-flex w-full items-center justify-center gap-2 rounded-full border hover:border-orange-500 hover:text-[var(--dr-accent-text)] cursor-pointer"
                  >
                    {t("nav.login")}
                  </button>
                </div>
              )}

              <div className="rf-dr-line mt-10 space-y-6 border-t pt-8">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <span className="rf-dr-dim text-sm font-bold">{t("lang.choose")}</span>
                  <div className="rf-dr-line-strong flex overflow-hidden rounded-full border" role="group" aria-label={t("lang.choose")}>
                    {langs.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        tabIndex={open ? 0 : -1}
                        aria-pressed={locale === l.code}
                        onClick={() => update({ locale: l.code })}
                        className={`min-h-11 px-4 py-2.5 text-sm font-extrabold transition-colors duration-200 cursor-pointer ${locale === l.code ? "bg-[var(--dr-text)] text-[var(--dr-bg)]" : "rf-dr-dim hover:text-[var(--dr-accent-text)]"}`}
                      >
                        {l.code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <span className="rf-dr-dim text-sm font-bold">{pick(locale, "Thème", "Theme", "المظهر")}</span>
                  <div
                    className="rf-dr-line-strong flex overflow-hidden rounded-full border"
                    role="group"
                    aria-label={pick(locale, "Thème", "Theme", "المظهر")}
                  >
                    {([
                      { value: "light" as const, Icon: Sun, label: pick(locale, "Clair", "Light", "فاتح"), aria: t("theme.light") },
                      { value: "dark" as const, Icon: Moon, label: pick(locale, "Sombre", "Dark", "داكن"), aria: t("theme.dark") },
                    ]).map(({ value, Icon, label, aria }) => (
                      <button
                        key={value}
                        type="button"
                        tabIndex={open ? 0 : -1}
                        aria-pressed={state.theme === value}
                        aria-label={aria}
                        onClick={() => update({ theme: value })}
                        className={`inline-flex min-h-11 items-center gap-2 px-4 py-2.5 text-sm font-extrabold transition-colors duration-200 cursor-pointer ${state.theme === value ? "bg-[var(--dr-text)] text-[var(--dr-bg)]" : "rf-dr-dim hover:text-[var(--dr-accent-text)]"}`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="rf-dr-faint flex items-center gap-2 text-xs font-bold">
                  <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
                  {t("status.demo")} · {t("footer.tagline")}
                </p>
              </div>

              <span className="mt-10 hidden lg:block"><Mascot key={String(open)} size={112} mood={open ? "happy" : "idle"} /></span>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}

function Footer({ ctx }: { ctx: AppCtx }) {
  const { t, go, locale } = ctx;
  const year = new Date().getFullYear();
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useParallax<HTMLDivElement>(0.05);

  // Footer links behave normally: hover does nothing special and a click
  // only navigates (noScroll also suppresses the same-route scroll-to-top).
  // Scrolling up is left to the explicit back-to-top button below.
  const groups: { title: string; links: { route: Route; label: string }[] }[] = [
    {
      title: t("footer.product"),
      links: [
        { route: "orientation", label: t("nav.orientation") },
        { route: "soft", label: t("nav.softSkills") },
        { route: "resources", label: t("nav.resources") },
        { route: "pricing", label: t("nav.pricing") },
        { route: "agent", label: t("nav.agent") },
        { route: "register", label: t("footer.account") },
      ],
    },
    {
      title: t("footer.info"),
      links: [
        { route: "privacy", label: t("footer.privacy") },
        { route: "terms", label: t("footer.terms") },
        { route: "about", label: t("nav.about") },
      ],
    },
  ];
  return (
    <footer ref={footerRef}
      className="relative mt-auto overflow-hidden bg-pine-900 text-stone-300">
      <div className="rf-shell relative grid gap-12 pb-2 pt-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <button type="button" onClick={() => go("home", undefined, { noScroll: true })} aria-label={t("pub.a11y.homeLink")} className="cursor-pointer">
            <Logo size={42} onDark reveal />
          </button>
          <p className="mt-5 max-w-sm text-base font-medium leading-relaxed text-sand-100">{t("footer.tagline")}</p>
          <p className="mt-3 flex items-center gap-2 text-xs font-bold text-stone-400">
            <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
            {t("status.demo")} · rafi9i.co.uk
          </p>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="md:col-span-3">
            <h2 className="text-sm font-extrabold text-sand-100">{g.title}</h2>
            <ul className="mt-5 space-y-1">
              {g.links.map((l) => (
                <li key={`${g.title}-${l.route}`}>
                  <button type="button" onClick={() => go(l.route, undefined, { noScroll: true })} className="rf-sweep-link py-1.5 text-sm transition-colors duration-200 hover:text-orange-300 cursor-pointer">
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div ref={wordmarkRef} className="rf-shell rf-parallax pointer-events-none relative" aria-hidden>
        <p className="rf-wordmark-giant font-display font-extrabold">Rafi9i</p>
      </div>
      <div className="relative border-t border-sand-100/20 py-7 pb-safe">
        <div className="rf-shell flex flex-col gap-3 text-xs leading-relaxed lg:flex-row lg:items-center lg:justify-between">
          <p>© {year} {t("brand.name")}. {t("footer.rights")}</p>
          <p className="max-w-xl">{t("footer.disclaimer")}</p>
          <button type="button" onClick={() => smoothScrollToTop(footerRef.current)}
            className="rf-btn order-first inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border border-sand-100/25 px-4 py-2 text-xs font-extrabold text-sand-100 transition-colors duration-200 hover:border-orange-400 hover:text-orange-300 lg:self-auto">
            <ArrowUp className="h-4 w-4" aria-hidden />
            {pick(locale, "Haut de page", "Back to top", "العودة إلى الأعلى")}
          </button>
        </div>
      </div>
    </footer>
  );
}

/* ── Landing ─────────────────────────────────────────────────────────── */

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

/** The Dial — rotary Bac-stream picker. Drag the needle (it resists
 *  past either end, rubber-band style, then springs into its stop),
 *  tap a stop, or use arrow keys. One gesture, five choices: the
 *  matcher stays a single decision instead of a chip grid. */
function StreamDial({ ctx, activeId, compat, onChange }: {
  ctx: AppCtx; activeId: string; compat: number; onChange: (id: string) => void;
}) {
  const { t, locale } = ctx;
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
      className="rf-dial relative mx-auto aspect-[2/1] w-full max-w-[30rem] select-none"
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
        <path d="M 20.1 70 A 84 84 0 0 1 179.9 70" fill="none" strokeWidth="1.6" className="stroke-slate-300 dark:stroke-pine-700" strokeLinecap="round" />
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
              className={i === idx ? "stroke-orange-500" : "stroke-slate-400 dark:stroke-slate-500"} />
          );
        })}
      </svg>
      <div className="rf-dial-needle absolute inset-0" style={{ transform: `rotate(${angle}deg)` }} aria-hidden>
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
            className={`rf-dial-stop absolute z-10 min-h-11 cursor-pointer whitespace-nowrap rounded-full border px-3 py-2 text-xs font-extrabold sm:px-3.5 sm:text-sm ${
              isActive
                ? "border-pine-900 bg-pine-900 text-sand-100 dark:border-orange-500 dark:bg-orange-500 dark:text-pine-950"
                : "border-slate-300 bg-sand-50 text-slate-600 hover:border-orange-400 hover:text-orange-700 dark:border-pine-700 dark:bg-pine-900 dark:text-slate-300 dark:hover:text-orange-300"
            }`}
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            {pick(locale, ...(DIAL_SHORT[stream.id] ?? [stream.id, stream.id, stream.id]))}
          </button>
        );
      })}
      <div className="pointer-events-none absolute bottom-0 left-1/2 z-[5] -translate-x-1/2 rounded-2xl bg-[var(--bg)] px-3 pb-0.5 text-center" aria-live="polite">
        <p className="font-display text-4xl font-extrabold leading-none text-orange-600 dark:text-orange-400 sm:text-5xl">
          <AnimatedNumber value={compat} suffix="%" />
        </p>
        <p key={active.id} className="rf-msg mt-1.5 whitespace-nowrap text-xs font-extrabold text-pine-900 dark:text-sand-100 sm:text-sm">
          {t(active.short)}
        </p>
      </div>
    </div>
  );
}

function Hero({ ctx }: { ctx: AppCtx }) {
  const { t, go } = ctx;
  const [activeId, setActiveId] = useState("sm");
  const active = BAC_STREAMS.find((s) => s.id === activeId) ?? BAC_STREAMS[0]!;
  const dialRef = useParallax<HTMLDivElement>(0.035);
  const foxRef = useParallax<HTMLSpanElement>(0.09);
  // Headline reveals line by line from behind a mask: sentence one,
  // then "With Rafi, …" — same words, staged entrance.
  const lead = t("hero.title.lead");
  const dot = lead.indexOf(". ");
  const line1 = dot > 0 ? lead.slice(0, dot + 1) : lead;
  const line2Lead = dot > 0 ? lead.slice(dot + 2) : "";
  const trail = t("hero.title.trail");
  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-16">
      <div className="rf-shell relative grid items-start gap-14 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <div className="flex flex-col items-start lg:col-span-7">
          <h1 className="rf-display font-extrabold text-pine-900 dark:text-sand-100">
            <span className="rf-line-mask" style={{ "--d": ".05s" } as CSSProperties}><span>{line1}</span></span>
            <span className="rf-line-mask" style={{ "--d": ".17s" } as CSSProperties}>
              <span>
                {line2Lead}{line2Lead ? " " : ""}
                <span className="relative inline-block whitespace-nowrap text-orange-600 dark:text-orange-400">
                  {t("pub.mascot.name")}{trail.startsWith(",") ? "," : ""}
                </span>
                {trail.startsWith(",") ? trail.slice(1) : trail}
              </span>
            </span>
          </h1>
          <p className="rf-rise rf-lead mt-6 max-w-md text-slate-600 dark:text-slate-300" style={{ "--d": ".14s" } as CSSProperties}>{t("home.hero.body")}</p>
          <div className="rf-rise mt-8 flex w-full lg:mb-10 flex-col items-start gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-7" style={{ "--d": ".22s" } as CSSProperties}>
            <PrimaryBtn className="w-full sm:w-auto sm:whitespace-nowrap" onClick={() => go(ctx.state.user ? "assessment" : "register")}>
              {t("hero.cta.free")}
              <ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
            </PrimaryBtn>
            <TextAction onClick={() => go("agent")}>{t("nav.agent")}</TextAction>
          </div>
          <p className="rf-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-6 text-sm font-semibold text-slate-500 dark:border-pine-700 dark:text-slate-400 lg:mt-auto lg:w-full" style={{ "--d": ".3s" } as CSSProperties}>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{t("hero.trust.q")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-4 w-4 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{t("hero.trust.schools")}
            </span>
          </p>
        </div>

        <div ref={dialRef} className="rf-rise rf-parallax relative w-full lg:col-span-5 lg:pt-1" style={{ "--d": ".18s" } as CSSProperties}>
          <div className="flex items-center gap-4">
            <span ref={foxRef} className="rf-parallax inline-flex shrink-0">
              <Mascot key={active.id} size={80} mood="happy" alt={t("pub.mascot.alt.default")} className="h-16 w-16 sm:h-20 sm:w-20" />
            </span>
            <p key={active.id} className="rf-msg rf-h3 min-h-[3.4rem] max-w-sm font-bold text-pine-900 dark:text-sand-100">
              <Typewriter phrases={[t(active.msg)]} />
            </p>
          </div>
          <p className="mt-8 text-center text-sm font-bold text-slate-500 dark:text-slate-400">{t("hero.pickStream")}</p>
          <div className="mt-1">
            <StreamDial ctx={ctx} activeId={activeId} compat={active.compat} onChange={setActiveId} />
          </div>
          <div className="mt-8 border-t border-slate-200 pt-6 dark:border-pine-700">
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400">{pick(ctx.locale, "Écoles pour toi", "Schools for you", "مدارس تناسبك")}</p>
            <div className="rf-progress mt-4 h-1.5 rounded-full bg-slate-200 dark:bg-pine-700" role="progressbar" aria-valuenow={active.compat} aria-valuemin={0} aria-valuemax={100}>
              <div className="rf-progress-fill" style={{ width: `${active.compat}%` }} />
            </div>
            <ul key={active.id} className="mt-4 divide-y divide-slate-200 dark:divide-pine-700">
              {active.schools.map((school, i) => (
                <li key={school} className="rf-rise flex items-center gap-2.5 py-3 text-[0.9375rem] font-bold text-pine-900 dark:text-sand-100" style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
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

function ProductPreview({ ctx }: { ctx: AppCtx }) {
  const { t } = ctx;
  const [tab, setTab] = useState<"orientation" | "skills" | "roadmap">("orientation");
  const tabs: { id: typeof tab; label: string }[] = [
    { id: "orientation", label: "preview.tab1" },
    { id: "skills", label: "preview.tab2" },
    { id: "roadmap", label: "preview.tab3" },
  ];
  const schools = [
    { name: "UM6P Benguerir", sub: "School of Computer Science / EMINES", rate: 92 },
    { name: "ENSIAS / EMI Rabat", sub: t("preview.csAiNetworks"), rate: 78 },
    { name: t("preview.ensa11"), sub: t("preview.prepIntegrated"), rate: 64 },
  ];
  const skills = [
    { name: t("preview.problemSolving"), desc: t("preview.problemSolvingDesc"), rate: 86 },
    { name: t("preview.speaking"), desc: t("preview.speakingDesc"), rate: 58 },
    { name: t("preview.timeManagement"), desc: t("preview.timeManagementDesc"), rate: 73 },
  ];
  const roadmap = [
    { step: t("preview.phase1"), date: `${t("preview.january")} 2026`, status: t("preview.validated"), done: true },
    { step: t("preview.phase2"), date: `${t("preview.aprilMay")} 2026`, status: t("preview.inProgress"), active: true },
    { step: t("preview.phase3"), date: `${t("preview.june")} 2026`, status: t("preview.upcoming") },
    { step: t("preview.phase4"), date: `${t("preview.july")} 2026`, status: t("preview.upcoming") },
  ];
  const rows = tab === "orientation" ? schools : skills;
  return (
    <section className="rf-section">
      <div className="rf-shell">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <Reveal><SectionHeading title={t("preview.title")} /></Reveal>
          <span className="shrink-0 text-xs font-bold text-slate-500 dark:text-slate-400">{t("preview.demo")}</span>
        </div>
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-b border-slate-200 dark:border-pine-700" role="tablist" aria-label={t("preview.title")}>
          {tabs.map((tb) => (
            <button
              key={tb.id}
              type="button"
              role="tab"
              data-active={tab === tb.id}
              aria-selected={tab === tb.id}
              onClick={() => setTab(tb.id)}
              className={`rf-tab pb-3 text-base font-extrabold cursor-pointer ${
                tab === tb.id ? "text-pine-900 dark:text-sand-100" : "text-slate-500 hover:text-orange-700 dark:text-slate-400 dark:hover:text-orange-300"
              }`}
            >
              {t(tb.label)}
            </button>
          ))}
        </div>
        <div key={tab} className="rf-slide-next">
          {tab !== "roadmap" ? (
            <ul>
              {rows.map((s, si) => (
                <li key={s.name} className="rf-rise rf-row border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${si * 0.05}s` } as CSSProperties}>
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <p className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{s.name}</p>
                      <p className="rf-small mt-1 text-slate-500 dark:text-slate-400">{"sub" in s ? s.sub : s.desc}</p>
                    </div>
                    <span className="font-display rf-num-lg shrink-0 font-extrabold text-orange-600 dark:text-orange-400">
                      <AnimatedNumber value={s.rate} suffix="%" />
                    </span>
                  </div>
                  <RateBar value={s.rate} />
                </li>
              ))}
            </ul>
          ) : (
            <ol>
              {roadmap.map((r, ri) => (
                <li key={r.step} className="rf-rise rf-row flex items-center gap-5 border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${ri * 0.05}s` } as CSSProperties}>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${r.done ? "bg-orange-500 text-pine-950" : r.active ? "border-2 border-orange-500 text-orange-600 dark:text-orange-400" : "border border-slate-300 text-slate-400 dark:border-pine-700"}`}>
                    {r.done ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden /> : <Clock className="h-5 w-5" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[1.0625rem] font-extrabold leading-snug text-pine-900 dark:text-sand-100">{r.step}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{r.date}</p>
                  </div>
                  <span className={`shrink-0 text-sm font-extrabold ${r.done ? "text-pine-600 dark:text-sage-400" : r.active ? "text-orange-700 dark:text-orange-300" : "text-slate-400 dark:text-slate-500"}`}>
                    {r.status}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

function PricingColumns({ ctx, full = false }: { ctx: AppCtx; full?: boolean }) {
  const { t, go, state, update } = ctx;
  const freeFeatures = full
    ? [1, 2, 3, 4, 5].map((i) => t(`pricing.free.feature${i}`))
    : [t("pricing.free.feature1"), t("pricing.free.feature2"), t("pricing.free.feature3")];
  const premiumFeatures = full
    ? [1, 2, 3, 4, 5, 6, 7].map((i) => t(`pricing.premium.feature${i}`))
    : [t("pricing.home.premium.feature2"), t("pricing.home.premium.feature4"), t("pricing.home.premium.feature5")];
  return (
    <div className="rf-spot grid items-stretch gap-12 md:grid-cols-2">
      <article className="flex flex-col border-t-2 border-pine-900 pt-8 dark:border-sand-100 sm:pt-11 lg:pt-[3.25rem]">
        <div className="flex min-h-7 items-center justify-between gap-3"><h3 className="text-base font-extrabold text-pine-900 dark:text-sand-100">{full ? t("pricing.free.name") : t("pricing.home.free.name")}</h3></div>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="font-display rf-num-xl font-extrabold tabular-nums text-pine-900 dark:text-sand-100">{t("pub.price.free")}</span>
          <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{t("pricing.freePeriod")}</span>
        </p>
        <p className="rf-small mt-3 max-w-sm text-slate-600 dark:text-slate-300">
          {full ? t("pricing.free.description") : t("pricing.home.free.description")}
        </p>
        <ul className="mt-7 flex-1 space-y-3">
          {freeFeatures.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{f}
            </li>
          ))}
        </ul>
        <div className="mt-9">
          <SecondaryBtn className="w-full sm:w-auto" onClick={() => go("register")}>
            {full ? t("pricing.createAccount") : t("pricing.home.free.button")}
          </SecondaryBtn>
        </div>
      </article>
      <div className="rf-stack relative flex rounded-[1.25rem]">
      <article className="rf-panel relative flex w-full flex-col bg-pine-900 text-sand-100">
        <div className="flex min-h-7 items-center justify-between gap-3">
          <h3 className="text-base font-extrabold text-orange-400">{full ? t("pricing.premium.name") : t("pricing.home.premium.name")}</h3>
          <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-pine-950">{t("pricing.recommended")}</span>
        </div>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="font-display rf-num-xl font-extrabold tabular-nums">{t("premium.price")}</span>
          <span className="text-sm font-bold text-stone-300">{t("pricing.month")}</span>
        </p>
        <p className="rf-small mt-3 max-w-sm text-stone-300">
          {full ? t("pricing.premium.description") : t("pricing.home.premium.description")}
        </p>
        <ul className="mt-7 flex-1 space-y-3">
          {premiumFeatures.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm font-medium">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" strokeWidth={3} aria-hidden />{f}
            </li>
          ))}
        </ul>
        <div className="mt-9">
          {full ? (
            <button
              type="button"
              onClick={() => { if (!state.premium) update({ premium: true }); }}
              className="rf-btn rf-btn-std inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 hover:bg-orange-400 sm:w-auto cursor-pointer"
            >
              {state.premium ? t("premium.active.title") : t("pricing.startTrial")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go("pricing")}
              className="rf-btn rf-btn-std inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 hover:bg-orange-400 sm:w-auto cursor-pointer"
            >
              {t("pricing.home.premium.button")}
              <ArrowRight className="rf-arrow h-4 w-4 rtl:rotate-180" aria-hidden />
            </button>
          )}
          <p className="mt-3 text-xs font-extrabold text-orange-300">{t("pricing.available")}</p>
        </div>
      </article>
      </div>
    </div>
  );
}

function CtaBlock({ ctx }: { ctx: AppCtx }) {
  const { t, go } = ctx;
  const foxRef = useParallax<HTMLSpanElement>(0.07);
  return (
    <Bend max={2.2}>
    <div className="rf-stack relative rounded-[1.25rem]">
    <div className="rf-panel relative overflow-hidden bg-pine-900">
      <div className="relative flex items-end gap-4 sm:gap-8">
        <div className="min-w-0 flex-1">
          <h2 className="rf-h1 max-w-2xl font-extrabold text-sand-100">
            {t("cta.title")} <span className="text-orange-400">{t("cta.titleAccent")}</span>.
          </h2>
          <button
            type="button"
            onClick={() => go(ctx.state.user ? "assessment" : "register")}
            className="rf-btn rf-btn-std mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 hover:bg-orange-400 sm:w-auto cursor-pointer"
          >
            {t("cta.button")}
            <ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
          </button>
          <p className="mt-4 text-sm font-semibold text-stone-400">{t("cta.badge")}</p>
        </div>
        <span ref={foxRef} className="rf-parallax pointer-events-none -mb-14 shrink-0 self-end sm:-mb-20 lg:-mb-24" aria-hidden>
          <Mascot size={288} mood="idle" className="h-36 w-36 opacity-95 sm:h-60 sm:w-60 lg:h-72 lg:w-72" />
        </span>
      </div>
    </div>
    </div>
    </Bend>
  );
}

function HomePage({ ctx }: { ctx: AppCtx }) {
  const { t, locale, go } = ctx;
  const [litStep, setLitStep] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    if (prefersReducedMotion()) { setLitStep(2); return; }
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
    stepRefs.current.forEach((el) => { if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  const pillars = [
    { title: "pillars.card1.title", text: "home.features.f1", route: "orientation" as Route },
    { title: "pillars.card2.title", text: "home.features.f2", route: "soft" as Route },
    { title: "pillars.card3.title", text: "home.features.f3", route: "dashboard" as Route },
  ];
  const steps = [
    { title: "home.how.s1.title", text: "home.how.s1.text" },
    { title: "home.how.s2.title", text: "home.how.s2.text" },
    { title: "home.how.s3.title", text: "home.how.s3.text" },
  ];
  const marqueeSchools = ["CPGE", "ENSA", "ENSIAS", "EMI", "ENCG", "ISCAE", "UM6P", "Médecine", "IAV", "1337", "Al Akhawayn", "ENSAM"];
  return (
    <>
      <Hero ctx={ctx} />
      <div className="border-y border-slate-200 py-5 dark:border-pine-700" aria-hidden>
        <div className="rf-marquee">
          <div className="rf-marquee-track">
            {[0, 1].map((copy) => (
              <span key={copy} className="flex items-center">
                {marqueeSchools.map((name) => (
                  <span key={`${copy}-${name}`} className="font-display flex items-center gap-12 px-6 text-xl font-extrabold tracking-tight text-slate-500 dark:text-slate-400">
                    {name}
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>

      <section className="rf-section">
        <div className="rf-shell">
          <Reveal><SectionHeading title={t("home.features.title")} /></Reveal>
          <div className="rf-spot mt-14 grid gap-12 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.title} variant="diagonal" delay={i * 0.09} className="h-full">
              <Bend max={3} className="h-full">
                <article className="flex h-full flex-col border-t-2 border-pine-900 pt-7 dark:border-sand-100">
                  <h3 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{t(p.title)}</h3>
                  <p className="rf-body mt-3 max-w-xs text-slate-600 dark:text-slate-300">{t(p.text)}</p>
                  <TextAction className="mt-auto pt-5" onClick={() => go(p.route)}>
                    {pick(locale, "Découvrir", "Explore", "اكتشف")}
                  </TextAction>
                </article>
              </Bend>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="rf-diagonal-band bg-pine-900 text-sand-100">
        <div className="rf-shell grid gap-4 py-20 sm:py-24 lg:grid-cols-12 lg:gap-12">
          <div className="self-start lg:sticky lg:top-32 lg:col-span-5 lg:py-10">
            <h2 className="rf-h2 font-extrabold">{t("home.how.title")}</h2>
            <div className="mt-8 flex items-center gap-5">
              <Mascot key={litStep} size={80} mood="happy" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-extrabold tabular-nums text-orange-400" aria-hidden>
                  0{litStep + 1} <span className="text-stone-400">/ 03</span>
                </p>
                <div className="rf-progress mt-3 h-1.5 max-w-56 rounded-full bg-sand-100/15" role="progressbar" aria-valuenow={litStep + 1} aria-valuemin={1} aria-valuemax={3} aria-label={t("home.how.title")}>
                  <div className="rf-progress-fill" style={{ width: `${((litStep + 1) / 3) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
          <ol className="lg:col-span-7">
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => { stepRefs.current[i] = el; }}
                data-lit={litStep === i}
                className="rf-journey-step flex min-h-[52vh] flex-col justify-center border-t border-sand-100/12 py-12 first:border-t-0 lg:min-h-[68vh] lg:first:border-t"
              >
                <span className={`rf-journey-num font-display inline-flex h-16 w-16 items-center justify-center rounded-full text-3xl font-extrabold ring-1 ${litStep === i ? "bg-orange-500 text-pine-950 ring-orange-500" : "text-orange-400 ring-sand-100/25"}`} aria-hidden>
                  {i + 1}
                </span>
                <h3 className="rf-h2 mt-7 max-w-md font-extrabold">{t(s.title)}</h3>
                <p className="rf-lead mt-4 max-w-md text-stone-300">{t(s.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ProductPreview ctx={ctx} />

      <section className="rf-section border-t border-slate-200 dark:border-pine-700">
        <div className="rf-shell">
          <Reveal><SectionHeading title={t("home.pricing.title")} /></Reveal>
          <div className="mt-14">
            <PricingColumns ctx={ctx} />
          </div>
        </div>
      </section>

      <section className="pb-20 sm:pb-24">
        <div className="rf-shell">
          <Reveal variant="diagonal"><CtaBlock ctx={ctx} /></Reveal>
        </div>
      </section>
    </>
  );
}

/* ── Public pages ────────────────────────────────────────────────────── */

function PageShell({ ctx, index, title, description, children }: {
  ctx: AppCtx; index: string; title: string; description?: string; children: ReactNode;
}) {
  return (
    <div className="rf-shell rf-pagepad">
      <div>
        <p className="flex items-center gap-4" aria-hidden>
          <span className="font-display text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400">{index}</span>
          <span className="rf-trail-draw rf-in h-px flex-1 bg-slate-200 dark:bg-pine-700" />
        </p>
        <h1 className="rf-h1 mt-7 max-w-3xl font-extrabold text-pine-900 dark:text-sand-100">
          <span className="rf-line-mask" style={{ "--d": ".06s" } as CSSProperties}><span>{title}</span></span>
        </h1>
        {description && <p className="rf-rise rf-lead mt-5 max-w-xl text-slate-600 dark:text-slate-300" style={{ "--d": ".2s" } as CSSProperties}>{description}</p>}
      </div>
      {children}
    </div>
  );
}

/** Behind the Scenes — how the matching score is really built.
 *  Three stacked sheets (your answers → the rules → your score)
 *  peeled apart with one slider, so the method is literally
 *  uncovered instead of described. */
function BehindScenes({ ctx }: { ctx: AppCtx }) {
  const { locale } = ctx;
  const [value, setValue] = useState(0);
  const peel1 = Math.min(100, value * 2);
  const peel2 = Math.max(0, value * 2 - 100);
  const stage = value < 34 ? 0 : value < 72 ? 1 : 2;
  const sheets = [
    {
      title: pick(locale, "1 · Tes réponses", "1 · Your answers", "1 · إجاباتك"),
      body: pick(locale, "12 questions courtes : filière, matières fortes, intérêts, façon de travailler, ville, budget. Rien de mystérieux, rien de psychologique.", "12 short questions: stream, strong subjects, interests, work style, city, budget. Nothing mysterious, nothing psychological.", "12 سؤالاً قصيراً: الشعبة، المواد القوية، الاهتمامات، طريقة العمل، المدينة، الميزانية. لا غموض ولا تحليل نفسي."),
      chips: [pick(locale, "Filière", "Stream", "الشعبة"), pick(locale, "Matières", "Subjects", "المواد"), pick(locale, "Intérêts", "Interests", "الاهتمامات"), pick(locale, "Budget", "Budget", "الميزانية")],
      cls: "bg-orange-500 text-pine-950",
      chipCls: "border-pine-950/30",
    },
    {
      title: pick(locale, "2 · Les règles", "2 · The rules", "2 · القواعد"),
      body: pick(locale, "Des règles claires et déterministes comparent ton profil aux exigences réelles de chaque domaine : seuils, matières clés, concours. Même profil, même résultat — toujours.", "Clear, deterministic rules compare your profile to each field's real requirements: cutoffs, key subjects, entrance exams. Same profile, same result — always.", "قواعد واضحة وحتمية تقارن ملفك بمتطلبات كل مجال الحقيقية: العتبات، المواد الأساسية، المباريات. نفس الملف، نفس النتيجة — دائماً."),
      chips: [pick(locale, "Seuils", "Cutoffs", "العتبات"), pick(locale, "Concours", "Exams", "المباريات"), pick(locale, "Exigences", "Requirements", "المتطلبات")],
      cls: "bg-sand-50 text-pine-900 dark:bg-pine-800 dark:text-sand-100",
      chipCls: "border-slate-300 dark:border-pine-700",
    },
    {
      title: pick(locale, "3 · Ton score, expliqué", "3 · Your score, explained", "3 · نتيجتك، مشروحة"),
      body: pick(locale, "Chaque domaine reçoit un score d'affinité, avec tes atouts, les points à préparer et une prochaine action concrète. Des pistes à explorer — jamais une promesse d'admission.", "Each field gets an affinity score, with your strengths, what to prepare and one concrete next action. Paths to explore — never a promise of admission.", "كل مجال يحصل على درجة توافق، مع نقاط قوتك وما يجب تحضيره وخطوة تالية ملموسة. مسارات للاستكشاف — لا وعد بالقبول أبداً."),
      chips: [pick(locale, "Atouts", "Strengths", "نقاط القوة"), pick(locale, "À préparer", "To prepare", "للتحضير"), pick(locale, "Prochaine action", "Next action", "الخطوة التالية")],
      cls: "bg-pine-900 text-sand-100",
      chipCls: "border-sand-100/30",
    },
  ];
  const clips = [
    `inset(0 0 0 ${peel1}%)`,
    `inset(0 0 0 ${peel2}%)`,
    "inset(0 0 0 0%)",
  ];
  const edge = value < 50 ? peel1 : peel2;
  return (
    <div>
      <div className="rf-stack relative rounded-[1.25rem]">
      <div
        dir="ltr"
        className="relative h-[21rem] overflow-hidden rounded-[1.25rem] border border-slate-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-orange-600 dark:border-pine-700 sm:h-80"
      >
        {[2, 1, 0].map((i) => {
          const sheet = sheets[i]!;
          return (
            <div
              key={sheet.title}
              dir={locale === "ar" ? "rtl" : "ltr"}
              className={`rf-peel-sheet ${sheet.cls}`}
              style={{ clipPath: clips[i] }}
              aria-hidden={stage !== i}
            >
              <div className="flex h-full flex-col justify-center p-7 sm:p-10">
                <h3 className="rf-h2 font-extrabold">{sheet.title}</h3>
                <p className="rf-body mt-4 max-w-xl font-medium">{sheet.body}</p>
                <p className="mt-6 flex flex-wrap gap-2">
                  {sheet.chips.map((chip) => (
                    <span key={chip} className={`rounded-full border px-3 py-1.5 text-xs font-extrabold ${sheet.chipCls}`}>{chip}</span>
                  ))}
                </p>
              </div>
            </div>
          );
        })}
        <span className="rf-peel-edge z-10" style={{ left: `${edge}%` }} aria-hidden>
          <ChevronsLeftRight className="absolute left-1/2 top-1/2 z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 text-pine-950" aria-hidden />
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label={pick(locale, "Découvrir comment le score est calculé", "Reveal how the score is calculated", "اكتشف كيف تُحسب النتيجة")}
          aria-valuetext={sheets[stage]?.title}
          className="rf-peel-range absolute inset-0 z-20 h-full w-full"
        />
      </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3" aria-hidden>
        {sheets.map((sheet, i) => (
          <span key={sheet.title} className={`text-xs font-extrabold transition-colors duration-200 sm:text-sm ${stage === i ? "text-orange-700 dark:text-orange-300" : "text-slate-400 dark:text-slate-500"}`}>
            {sheet.title}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        {pick(locale, "Fais glisser pour soulever les couches.", "Drag to lift the layers.", "اسحب لرفع الطبقات.")}
      </p>
    </div>
  );
}

function OrientationPage({ ctx }: { ctx: AppCtx }) {
  const { t, locale, go, state, update } = ctx;
  const [litField, setLitField] = useState<string | null>(null);
  const items = [
    { title: pick(locale, "Tes forces", "Your strengths", "نقاط قوتك"), text: pick(locale, "Les matières où tu es à l'aise, et ta façon d'apprendre.", "The subjects you excel at, and how you learn.", "المواد التي تبرع فيها، وطريقتك في التعلم.") },
    { title: pick(locale, "Tes intérêts", "Your interests", "اهتماماتك"), text: pick(locale, "Sciences, commerce, création, aide aux autres, tech…", "Science, business, creative fields, helping others, tech…", "العلوم، التجارة، الابتكار، مساعدة الآخرين، التكنولوجيا…") },
    { title: pick(locale, "Tes préférences", "Your preferences", "تفضيلاتك"), text: pick(locale, "Seul ou en équipe, théorie ou pratique, cadre ou autonomie.", "Solo or team, theory or practice, structure or autonomy.", "فردي أو جماعي، نظري أو تطبيقي، إطار أو استقلالية.") },
    { title: pick(locale, "Ta projection", "Your projection", "رؤيتك"), text: pick(locale, "Les métiers et environnements qui te motivent vraiment.", "The careers and environments that truly motivate you.", "المهن والبيئات التي تحفزك حقاً.") },
  ];
  const rows: string[][] = locale === "ar"
    ? [["استبيان التقييم", "12 سؤالاً قصيراً", "10 أسئلة معمقة إضافية"], ["الملف الشخصي", "ملخص أولي", "تحليل دقيق ومفصل"], ["الشعب والمدارس المقترحة", "ثلاثة مجالات ممكنة", "شروحات مفصلة لكل شعبة ومؤسسة"], ["المهارات الشخصية (Soft Skills)", "أولوية أولى للتدريب", "خطة تدريب وتطوير مخصصة"], ["خريطة الطريق (Roadmap)", "—", "خطة عمل كاملة على 4 مراحل للمباريات"], ["طريقة الدفع", "مجاني", "19 درهم بتحويل عبر واتساب، التفعيل بعد التحقق"]]
    : locale === "en"
      ? [["Assessment", "12 short questions", "10 additional in-depth questions"], ["Profile", "Initial summary", "Detailed, comprehensive analysis"], ["Suggested fields", "Three top domains", "In-depth insights per field & school"], ["Soft skills", "First priority skill", "Personalized improvement plan"], ["Roadmap", "—", "Full 4-step Moroccan exam roadmap"], ["Payment", "Free", "19 DH by transfer via WhatsApp, activated after verification"]]
      : [["Questionnaire", "12 questions courtes", "10 questions approfondies supplémentaires"], ["Profil", "Résumé initial", "Analyse détaillée"], ["Domaines suggérés", "Trois domaines possibles", "Explications approfondies par domaine"], ["Soft skills", "Première piste", "Plan personnalisé d'amélioration"], ["Roadmap", "—", "Feuille de route complète en 4 étapes"], ["Paiement", "Gratuit", "19 DH par virement via WhatsApp, activé après vérification"]];
  const fields = scoredFields(ctx);
  return (
    <PageShell
      ctx={ctx}
      index="01"
      title={pick(locale, "L'orientation, c'est d'abord se connaître.", "Orientation starts with knowing yourself.", "التوجيه يبدأ أولاً بمعرفة الذات.")}
      description={pick(locale, "Qui tu es, ce qui t'intéresse, ce que les études peuvent t'offrir. Rafi croise les trois, étape par étape.", "Who you are, what interests you, what higher education offers. Rafi crosses the three, step by step.", "من أنت، ما يثير اهتمامك، وما تقدمه الدراسات. رافي يوفق بينها خطوة بخطوة.")}
    >
      <div className="mt-14 grid gap-x-12 sm:grid-cols-2">
        {items.map((it, i) => (
          <Reveal key={it.title} variant="sweep" delay={i * 0.07}>
            <article className="rf-row h-full border-t border-slate-200 dark:border-pine-700">
              <h3 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{it.title}</h3>
              <p className="rf-body mt-2 max-w-sm text-slate-600 dark:text-slate-300">{it.text}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <section className="mt-16">
        <Reveal>
          <SectionHeading title={pick(locale, "Les domaines que Rafi explore avec toi", "The fields Rafi explores with you", "المجالات التي يستكشفها رافي معك")} />
        </Reveal>
        <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400">
          {pick(locale, "Survole ou touche un domaine : il s'éclaire, les autres s'effacent.", "Hover or tap a field: it lights up, the rest recede.", "مرّر أو المس مجالاً: يضيء هو وتتراجع البقية.")}
        </p>
        <div className="rf-spot mt-8 border-t border-slate-200 dark:border-pine-700" data-focus={litField ?? undefined}>
          {fields.map((f, i) => {
            const lit = (litField ?? fields[0]?.id) === f.id;
            const saved = state.savedFields.includes(f.id);
            return (
              <article
                key={f.id}
                data-lit={lit}
                onMouseEnter={() => setLitField(f.id)}
                className="border-b border-slate-200 dark:border-pine-700"
              >
                <div className="flex items-center gap-4 py-5 sm:gap-6">
                  <button
                    type="button"
                    aria-expanded={lit}
                    onClick={() => setLitField(f.id)}
                    onFocus={() => setLitField(f.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-baseline gap-4 text-start sm:gap-6"
                  >
                    <span className="font-display w-8 shrink-0 text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400" aria-hidden>0{i + 1}</span>
                    <span className={`min-w-0 flex-1 font-extrabold leading-tight text-pine-900 transition-[font-size] duration-300 dark:text-sand-100 ${lit ? "rf-h2" : "text-xl sm:text-2xl"}`}>
                      {f.name}
                    </span>
                    <span className={`font-display shrink-0 font-extrabold text-orange-600 transition-[font-size] duration-300 dark:text-orange-400 ${lit ? "rf-num-xl" : "rf-num-md"}`}>
                      <AnimatedNumber value={f.score} suffix="%" />
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={saved}
                    aria-label={`${pick(locale, "Enregistrer", "Save", "حفظ")} ${f.name}`}
                    onClick={() => update({ savedFields: saved ? state.savedFields.filter((x) => x !== f.id) : [...state.savedFields, f.id] })}
                    className={`rf-press flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border ${saved ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300" : "border-slate-300 text-slate-500 hover:border-orange-400 hover:text-orange-600 dark:border-pine-700 dark:text-slate-400 dark:hover:text-orange-300"}`}
                  >
                    <span key={String(saved)} className={saved ? "rf-saved-pulse flex rounded-full" : "flex"}>
                      <Bookmark className="h-5 w-5" fill={saved ? "currentColor" : "none"} aria-hidden />
                    </span>
                  </button>
                </div>
                <div className="rf-expand" data-open={lit}>
                  <div>
                    <div className="rf-expand-inner pb-7 ps-12 pe-2 sm:ps-14">
                      <div className="max-w-2xl"><RateBar value={f.score} /></div>
                      <p className="rf-small mt-4 max-w-2xl text-slate-600 dark:text-slate-300">{f.explanation}</p>
                      <p className="rf-small mt-3 max-w-2xl font-medium text-pine-900 dark:text-sand-100">
                        <strong className="text-orange-600 dark:text-orange-400">{pick(locale, "Prochaine action — ", "Next action — ", "الخطوة التالية — ")}</strong>{f.nextAction}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-16">
        <Reveal>
          <SectionHeading
            title={pick(locale, "Derrière le score", "Behind the score", "خلف النتيجة")}
            description={pick(locale, "Pas de boîte noire : soulève les couches et regarde comment Rafi calcule ton affinité.", "No black box: lift the layers and see how Rafi computes your affinity.", "لا صندوق أسود: ارفع الطبقات وانظر كيف يحسب رافي توافقك.")}
          />
        </Reveal>
        <div className="mt-12">
          <BehindScenes ctx={ctx} />
        </div>
      </section>

      <section className="mt-16">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] table-fixed text-start text-sm">
            <caption className="sr-only">{t("pub.orientation.tableCaption")}</caption>
            <thead>
              <tr className="border-b-2 border-pine-900 dark:border-sand-100">
                <th className="w-[26%] py-5 pe-6 text-start font-extrabold text-pine-900 dark:text-sand-100" />
                <th className="w-[32%] py-5 pe-6 text-start font-extrabold text-pine-900 dark:text-sand-100">{t("pricing.free.name")}</th>
                <th className="py-5 text-start font-extrabold text-orange-700 dark:text-orange-300">Premium · {t("premium.price")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-b border-slate-200 dark:border-pine-700">
                  <th className="py-5 pe-6 align-top text-start font-bold text-pine-900 dark:text-sand-100">{r[0]}</th>
                  <td className="py-5 pe-6 align-top leading-relaxed text-slate-600 dark:text-slate-300">{r[1]}</td>
                  <td className="py-5 align-top leading-relaxed text-slate-600 dark:text-slate-300">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t("footer.disclaimer")}</p>
        <PrimaryBtn className="mt-10" onClick={() => go(ctx.state.user ? "assessment" : "register")}>
          {t("hero.cta.free")}<ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
        </PrimaryBtn>
      </section>
    </PageShell>
  );
}

function SoftSkillsPage({ ctx }: { ctx: AppCtx }) {
  const { locale, go } = ctx;
  const skills = (catalog(locale).skills as any[]).slice().sort((a, b) => a.currentLevel - b.currentLevel);
  const [openSkill, setOpenSkill] = useState<string | null>(null);
  return (
    <PageShell
      ctx={ctx}
      index="02"
      title={pick(locale, "Les compétences qui font la différence.", "The skills that make the difference.", "المهارات التي تصنع الفارق.")}
      description={pick(locale, "Communiquer, s'organiser, coopérer, rebondir. Elles comptent autant que les notes — et elles se travaillent.", "Communicating, organizing, collaborating, adapting. They matter as much as grades — and they can be trained.", "التواصل، التنظيم، العمل الجماعي، المرونة. لها وزن النقط نفسه — وقابلة للتدريب.")}
    >
      <p className="mt-14 text-sm font-semibold text-slate-500 dark:text-slate-400">
        {pick(locale, "L'escalier de tes compétences, de la plus fragile à la plus solide. Touche une marche pour voir comment la monter.", "Your skills staircase, from the shakiest step to the strongest. Tap a step to see how to climb it.", "سلّم مهاراتك، من الأضعف إلى الأقوى. المس درجة لترى كيف تصعدها.")}
      </p>
      <ol className="rf-steps mt-8">
        {skills.map((s, i) => {
          const open = (openSkill ?? skills[0]?.id) === s.id;
          return (
            <li
              key={s.id}
              className="rf-step"
              style={{ marginInlineStart: `min(${i * 5}%, ${i * 2.75}rem)` }}
            >
              <article className={`border-t-2 py-5 pe-1 transition-colors duration-300 ${open ? "border-orange-500" : "border-slate-200 dark:border-pine-700"}`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenSkill(s.id)}
                  onFocus={() => setOpenSkill(s.id)}
                  className="flex w-full cursor-pointer items-baseline gap-4 text-start"
                >
                  <span className={`font-display flex h-10 w-10 shrink-0 translate-y-1 items-center justify-center self-center rounded-full text-sm font-extrabold tabular-nums transition-colors duration-300 ${open ? "bg-orange-500 text-pine-950" : "bg-sand-200/70 text-slate-500 dark:bg-pine-800 dark:text-slate-400"}`} aria-hidden>
                    {i + 1}
                  </span>
                  <span className={`min-w-0 flex-1 font-extrabold leading-snug text-pine-900 transition-[font-size] duration-300 dark:text-sand-100 ${open ? "text-2xl sm:text-3xl" : "text-[1.0625rem]"}`}>
                    {s.name}
                  </span>
                  <span className={`font-display shrink-0 font-extrabold text-orange-600 transition-[font-size] duration-300 dark:text-orange-400 ${open ? "rf-num-lg" : "rf-num-md"}`}>
                    <AnimatedNumber value={s.currentLevel} suffix="%" />
                  </span>
                </button>
                <div className="ms-14 mt-3 h-1.5 overflow-hidden rounded-full bg-sand-200 dark:bg-pine-700" role="progressbar" aria-valuenow={s.currentLevel} aria-valuemin={0} aria-valuemax={100} aria-label={s.name}>
                  <div className="rf-step-bar h-full rounded-full bg-orange-500" style={{ width: `${s.currentLevel}%` }} />
                </div>
                <div className="rf-expand" data-open={open}>
                  <div>
                    <div className="rf-expand-inner ms-14 max-w-2xl pb-2 pt-4">
                      <p className="rf-small text-slate-600 dark:text-slate-300">{s.reason}</p>
                      <p className="mt-3 text-sm font-semibold leading-relaxed text-pine-900 dark:text-sand-100">
                        <span className="text-orange-600 dark:text-orange-400">{pick(locale, "Cette semaine — ", "This week — ", "هذا الأسبوع — ")}</span>
                        {s.action}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
      <PrimaryBtn className="mt-10" onClick={() => go(ctx.state.user ? "dashboard" : "register", "soft")}>
        {pick(locale, "Travailler mes soft skills", "Work on my soft skills", "طوّر مهاراتي الشخصية")}
        <ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
      </PrimaryBtn>
    </PageShell>
  );
}

function ResourcesPage({ ctx }: { ctx: AppCtx }) {
  const { t, locale, state, update } = ctx;
  const [filter, setFilter] = useState<"all" | "cours" | "podcast" | "ebook">("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openRes, setOpenRes] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (searchOpen) searchRef.current?.focus({ preventScroll: true });
  }, [searchOpen]);
  const resources = (catalog(locale).publicResources as any[]).map((r, i) => ({ ...r, id: `pub-res-${i}` }));
  const needle = query.trim().toLowerCase();
  const shown = resources.filter(
    (r) =>
      (filter === "all" || r.type === filter) &&
      (!needle || `${r.title} ${r.description} ${r.topic}`.toLowerCase().includes(needle)),
  );
  const filters: { id: typeof filter; label: string }[] = [
    { id: "all", label: t("resources.all") },
    { id: "cours", label: t("resources.courses") },
    { id: "podcast", label: t("resources.podcasts") },
    { id: "ebook", label: t("resources.ebooks") },
  ];
  const typeLabel = (type: string) =>
    type === "cours" ? t("resources.courseLabel") : type === "podcast" ? t("resources.podcastLabel") : t("resources.ebookLabel");
  return (
    <PageShell ctx={ctx} index="03" title={t("resources.title")} description={t("resources.description")}>
      <div className="mt-14">
        <div className="flex items-stretch justify-center gap-3 px-1 pb-4 pt-3 sm:gap-6" role="group" aria-label={t("resources.filterLabel")}>
          {filters.slice(1).map((f, i) => {
            const count = resources.filter((r) => r.type === f.id).length;
            const Icon = f.id === "cours" ? BookOpen : f.id === "podcast" ? Headphones : Bookmark;
            const activeFan = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                data-active={activeFan}
                aria-pressed={activeFan}
                onClick={() => setFilter(activeFan ? "all" : f.id)}
                className={`rf-fan-card w-[31%] max-w-60 cursor-pointer rounded-[1.25rem] border p-4 text-start sm:p-6 ${
                  activeFan
                    ? "border-pine-900 bg-pine-900 text-sand-100 dark:border-orange-500 dark:bg-orange-500 dark:text-pine-950"
                    : "border-slate-200 bg-sand-50 text-pine-900 hover:border-orange-300 dark:border-pine-700 dark:bg-pine-900 dark:text-sand-100"
                }`}
                style={{ "--tilt": `${(i - 1) * 5}deg`, "--lift": `${Math.abs(i - 1) * 10}px` } as CSSProperties}
              >
                <Icon className={`h-6 w-6 ${activeFan ? "text-orange-400 dark:text-pine-950" : "text-orange-600 dark:text-orange-400"}`} aria-hidden />
                <span className="font-display rf-num-lg mt-4 block font-extrabold tabular-nums">{count}</span>
                <span className="mt-1 block text-sm font-extrabold">{f.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
            className={`rf-press min-h-11 cursor-pointer rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors duration-200 ${
              filter === "all"
                ? "bg-pine-900 text-sand-100 dark:bg-orange-500 dark:text-pine-950"
                : "border border-slate-300 text-slate-700 hover:border-orange-400 hover:text-orange-700 dark:border-pine-700 dark:text-slate-200 dark:hover:text-orange-300"
            }`}
          >
            {t("resources.all")}
          </button>
          <div
            data-open={searchOpen}
            className={`rf-search h-11 border ${searchOpen ? "w-full border-orange-400 bg-sand-50 dark:bg-pine-800 sm:w-80" : "w-11 border-sand-200 bg-sand-200/70 hover:border-orange-300 dark:border-pine-700 dark:bg-pine-800"}`}
          >
            <button
              type="button"
              aria-label={pick(locale, "Rechercher une ressource", "Search resources", "ابحث في الموارد")}
              aria-expanded={searchOpen}
              onClick={() => { if (searchOpen) { setQuery(""); setSearchOpen(false); } else setSearchOpen(true); }}
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-slate-600 transition-colors hover:text-orange-600 dark:text-slate-300 dark:hover:text-orange-300"
            >
              <CrossfadeIcon on={searchOpen} IconA={Search} IconB={X} className="h-5 w-5" />
            </button>
            <input
              ref={searchRef}
              type="search"
              onKeyDown={(e) => { if (e.key === "Escape") { setQuery(""); setSearchOpen(false); } }}
              aria-label={pick(locale, "Rechercher une ressource", "Search resources", "ابحث في الموارد")}
              placeholder={pick(locale, "CPGE, oral, organisation…", "CPGE, speaking, planning…", "CPGE، التحدث، التنظيم…")}
              value={query}
              tabIndex={searchOpen ? 0 : -1}
              onChange={(e) => setQuery(e.target.value)}
              className="pe-4 text-sm font-medium text-slate-900 placeholder:text-slate-500 dark:text-sand-100 dark:placeholder:text-slate-400"
            />
          </div>
        {needle && (
          <span className="rf-pop rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200" role="status">
            {shown.length} {pick(locale, shown.length > 1 ? "résultats" : "résultat", shown.length === 1 ? "result" : "results", "نتيجة")}
          </span>
        )}
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="mt-14 border-t border-slate-200 py-16 text-center dark:border-pine-700">
          <img src={markImg} alt="" className="rf-peek mx-auto h-20 w-20 object-contain" />
          <h3 className="mt-4 text-lg font-bold text-pine-900 dark:text-sand-100">{t("resources.empty")}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">{t("resources.emptyBody")}</p>
        </div>
      ) : (
        <ul key={`${filter}-${needle}`} className="mt-10 border-t border-slate-200 dark:border-pine-700">
          {shown.map((r, i) => {
            const progress = state.resourceProgress[r.id] ?? 0;
            const locked = r.access === "premium" && !state.premium;
            return (
              <li key={r.id} data-open={openRes === r.id} className="group rf-rise border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${(i % 6) * 0.04}s` } as CSSProperties}>
                <button
                  type="button"
                  aria-expanded={openRes === r.id}
                  onClick={() => setOpenRes(openRes === r.id ? null : r.id)}
                  className="flex w-full cursor-pointer items-center gap-4 py-6 text-start sm:gap-6"
                >
                  <span className="rf-tilt-tag shrink-0 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200">
                    {typeLabel(r.type)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-snug text-pine-900 dark:text-sand-100 sm:text-xl">{r.title}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{r.duration}</span>
                      <span>{r.topic}</span>
                      {locked && <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" aria-hidden />Premium</span>}
                      {progress > 0 && <span className="font-extrabold text-orange-700 dark:text-orange-300">{progress}%</span>}
                    </span>
                  </span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-orange-500 transition-transform duration-300 ${openRes === r.id ? "rotate-180" : ""}`} aria-hidden />
                </button>
                <div className="rf-expand" data-open={openRes === r.id}>
                  <div>
                    <div className="rf-expand-inner pb-7">
                      <div className="grid items-start gap-x-12 gap-y-5 lg:grid-cols-[1fr_auto]">
                        <div className="min-w-0 max-w-2xl">
                          <p className="rf-body text-slate-600 dark:text-slate-300">{r.description}</p>
                          {progress > 0 && (
                            <div className="max-w-xs"><RateBar value={progress} /></div>
                          )}
                        </div>
                        <button
                          type="button"
                          key={progress}
                          onClick={() => {
                            if (locked) { ctx.go("pricing"); return; }
                            update({ resourceProgress: { ...state.resourceProgress, [r.id]: progress >= 100 ? 0 : Math.min(100, progress + 25) } });
                          }}
                          className={`rf-btn rf-btn-std inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full ${progress > 0 && progress < 100 ? "rf-saved-pulse" : ""} ${locked ? "border border-slate-300 text-pine-900 hover:border-orange-400 dark:border-pine-700 dark:text-sand-100" : "bg-orange-500 text-pine-950 hover:bg-orange-400"}`}
                        >
                          {locked
                            ? pick(locale, "Débloquer avec Premium", "Unlock with Premium", "افتح مع Premium")
                            : progress >= 100
                              ? pick(locale, "Terminé — recommencer", "Done — restart", "انتهى — أعد البدء")
                              : progress > 0
                                ? `${pick(locale, "Continuer", "Continue", "تابع")} · ${progress}%`
                                : pick(locale, "Commencer", "Start", "ابدأ")}
                          <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t("resources.disclaimer")}</p>
    </PageShell>
  );
}

function PricingPage({ ctx }: { ctx: AppCtx }) {
  const { t, state, locale } = ctx;
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const faqs = [1, 2, 3, 4, 5, 6].map((i) => ({ q: t(`pricing.faq.q${i}`), a: t(`pricing.faq.a${i}`) }));
  return (
    <PageShell ctx={ctx} index="04" title={t("pricing.title")} description={t("pricing.description")}>
      <div className="mt-14">
        <PricingColumns ctx={ctx} full />
      </div>
      {state.premium && (
        <p className="mt-8 flex items-center gap-3 rounded-[1.25rem] bg-pine-900 px-6 py-5 text-sm font-semibold text-sand-100" role="status">
          <Check className="h-5 w-5 shrink-0 text-orange-400" aria-hidden />
          {t("premium.active.text")} ({t("status.demo")})
        </p>
      )}
      <div className="mt-16 grid gap-x-12 gap-y-10 md:grid-cols-2">
        <article className="border-t border-slate-200 pt-7 dark:border-pine-700">
          <h3 className="text-[1.0625rem] font-extrabold leading-snug text-pine-900 dark:text-sand-100">{t("pricing.preview.title")}</h3>
          <p className="rf-small mt-2 max-w-md text-slate-600 dark:text-slate-300">{t("pricing.preview.body")}</p>
        </article>
        <article className="border-t border-slate-200 pt-7 dark:border-pine-700">
          <h3 className="text-[1.0625rem] font-extrabold leading-snug text-pine-900 dark:text-sand-100">{t("pricing.payment.title")}</h3>
          <p className="rf-small mt-2 max-w-md text-slate-600 dark:text-slate-300">{t("pricing.payment.body")}</p>
        </article>
      </div>
      <section className="mt-16">
        <SectionHeading title={t("pricing.faq.title")} />
        <div className="mt-12 border-t border-slate-200 dark:border-pine-700">
          {faqs.map((f, i) => (
            <div key={f.q} className="border-b border-slate-200 dark:border-pine-700">
              <button
                type="button"
                aria-expanded={openFaq === i}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-start text-base font-extrabold text-pine-900 dark:text-sand-100 cursor-pointer"
              >
                {f.q}
                <ChevronDown className={`h-5 w-5 shrink-0 text-orange-500 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`} aria-hidden />
              </button>
              <div className="rf-accordion" data-open={openFaq === i}>
                <div><p className="rf-small max-w-2xl pb-7 text-slate-600 dark:text-slate-300">{f.a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <div className="mt-16">
        <CtaBlock ctx={ctx} />
        <p className="mt-4 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {pick(locale, "Mode démo : aucun paiement réel dans cet espace.", "Demo mode: no real payment in this space.", "وضع تجريبي: لا دفع حقيقي في هذا الفضاء.")}
        </p>
      </div>
    </PageShell>
  );
}

function AboutPage({ ctx }: { ctx: AppCtx }) {
  const { locale, go, t } = ctx;
  const isItems = locale === "ar"
    ? ["مسار منظم: تشخيص أولي، دليل للمدارس العليا والجامعات بالمغرب، وخطة متابعة دقيقة.", "حساب موضوعي وشفاف: معايير واضحة تقارن ملفك بمتطلبات الشعب الأكاديمية.", "رفيق توجيه ذكي: رافي، يدعمك بتشجيع ومنهجية واضحة في كل مرحلة.", "أداة صريحة وشفافة: شرح دقيق للعتبات والمباريات بدون وعود زائفة أو خيالية."]
    : locale === "en"
      ? ["A structured journey: diagnostic assessment, catalog of real Moroccan schools, roadmap & tracking.", "Deterministic scoring: clear, objective rules that match your profile to actual requirements.", "A friendly AI guide: Rafi, providing personalized guidance and encouragement.", "Complete transparency: realistic cutoffs and criteria explained without exaggerated claims."]
      : ["Un parcours structuré : diagnostic initial, catalogue d'écoles réelles au Maroc, roadmap et suivi.", "Un scoring déterministe : des règles claires et objectives qui comparent ton profil aux filières.", "Un compagnon d'orientation : Rafi, qui t'accompagne avec bienveillance et méthode.", "Un outil transparent : les seuils et critères sont expliqués sans promesses irréalistes."];
  const isNotItems = locale === "ar"
    ? ["وعد بالقبول التلقائي — مجهودك ومراجعتك هما مفتاح النجاح الأساسي.", "اختبار نفسي غامض أو غير علمي.", "مجرد لائحة عشوائية غير مصنفة للمؤسسات.", "خدمة حكومية رسمية: لا ندعي أي انتماء أو صفة رسمية."]
    : locale === "en"
      ? ["A promise of guaranteed admission — your hard work and revision remain the key.", "An opaque or pseudo-scientific psychological test.", "A generic, unqualified list of establishments.", "An official state entity: no misleading governmental affiliation is claimed."]
      : ["Une promesse d'admission automatique — ton travail et tes révisions restent la clé.", "Un test psychologique opaque ou pseudo-scientifique.", "Une simple liste non qualifiée d'établissements.", "Un service officiel étatique : aucune affiliation trompeuse n'est revendiquée."];
  return (
    <PageShell
      ctx={ctx}
      index="05"
      title={pick(locale, "Trop d'élèves choisissent leur voie par défaut.", "Too many students choose their path by default.", "يختار العديد من التلاميذ مسارهم صدفة.")}
      description={pick(locale, "Faute de repères, beaucoup suivent la voie suggérée sans savoir si elle leur correspond. Rafi9i change la donne.", "Without clear guidance, many follow the suggested track without knowing if it fits. Rafi9i changes that.", "بسبب غياب التوجيه، يسلك الكثيرون شعباً لا تعبر عن إمكانياتهم. رفيقي يغير المعادلة.")}
    >
      <Reveal variant="diagonal" className="mt-14">
      <Bend max={2.2}>
      <div className="rf-stack relative rounded-[1.25rem]">
      <div className="rf-panel relative overflow-hidden bg-pine-900">
        <div className="relative flex items-end gap-4 sm:gap-8">
        <p className="rf-h3 min-w-0 flex-1 font-extrabold text-sand-100 sm:text-[1.75rem] sm:leading-[1.3]">
          {pick(locale, "Rafi9i est une plateforme d'orientation, de soft skills et de préparation aux concours, pensée pour les lycéens et étudiants du Maroc.", "Rafi9i is a platform for orientation, soft skills and contest preparation, built for Moroccan high schoolers and students.", "رفيقي منصة للتوجيه الأكاديمي وتطوير المهارات الشخصية والتحضير للمباريات، صُممت لتلاميذ وطلاب المغرب.")}
        </p>
        <span className="pointer-events-none -mb-12 shrink-0 self-end sm:-mb-16" aria-hidden><Mascot size={224} mood="idle" alt={t("pub.mascot.alt.default")} className="h-32 w-32 sm:h-48 sm:w-48" /></span>
        </div>
      </div>
      </div>
      </Bend>
      </Reveal>
      <div className="mt-14 grid gap-x-12 gap-y-12 md:grid-cols-2">
        <article className="border-t-2 border-pine-900 pt-7 dark:border-sand-100">
          <h3 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{pick(locale, "Ce qu'est Rafi9i", "What Rafi9i is", "ما تمثله منصة رفيقي")}</h3>
          <ul className="mt-5 space-y-4">
            {isItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" strokeWidth={3} aria-hidden />{item}
              </li>
            ))}
          </ul>
        </article>
        <article className="border-t border-slate-200 pt-7 dark:border-pine-700">
          <h3 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{pick(locale, "Ce que Rafi9i n'est pas", "What Rafi9i is not", "ما ليس رفيقي")}</h3>
          <ul className="mt-5 space-y-4">
            {isNotItems.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={3} aria-hidden />{item}
              </li>
            ))}
          </ul>
        </article>
      </div>
      <PrimaryBtn className="mt-12" onClick={() => go(ctx.state.user ? "assessment" : "register")}>
        {t("cta.button")}<ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
      </PrimaryBtn>
    </PageShell>
  );
}

function LegalPage({ ctx, kind }: { ctx: AppCtx; kind: "privacy" | "terms" }) {
  const { t } = ctx;
  const sections: { title: string; paras: string[] }[] = [];
  for (let i = 1; i <= 9; i++) {
    const title = t(`pub.${kind}.s${i}.title`);
    if (title === `pub.${kind}.s${i}.title`) continue;
    const paras: string[] = [];
    for (let j = 1; j <= 5; j++) {
      const p = t(`pub.${kind}.s${i}.p${j}`);
      if (p !== `pub.${kind}.s${i}.p${j}`) paras.push(p);
    }
    sections.push({ title, paras });
  }
  return (
    <PageShell
      ctx={ctx}
      index="—"
      title={kind === "privacy" ? t("footer.privacy") : t("footer.terms")}
      description={t("pub.legal.version") === "pub.legal.version" ? undefined : t("pub.legal.version")}
    >
      <div className="mt-14 max-w-3xl">
        {sections.map((s, i) => (
          <section key={s.title} className="rf-row border-t border-slate-200 dark:border-pine-700">
            <h2 className="flex items-baseline gap-3 text-[1.0625rem] font-extrabold leading-snug text-pine-900 dark:text-sand-100">
              <span className="font-display text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400" aria-hidden>0{i + 1}</span>
              {s.title}
            </h2>
            {s.paras.map((p) => (
              <p key={p} className="rf-small mt-2 ps-8 text-slate-600 dark:text-slate-300">{p}</p>
            ))}
          </section>
        ))}
      </div>
    </PageShell>
  );
}

/* ── Auth (demo mode, like the real frontend's mock backend) ─────────── */

function AuthShell({ ctx, children }: { ctx: AppCtx; children: ReactNode }) {
  const { t, go } = ctx;
  return (
    <div className="rf-shell grid gap-12 pb-28 pt-10 lg:grid-cols-2 lg:gap-12">
      <Bend max={2.4} className="h-full">
      <div className="rf-stack relative h-full rounded-[1.25rem]">
      <div className="rf-panel relative h-full overflow-hidden bg-pine-900 lg:min-h-[34rem]">
        <span className="pointer-events-none absolute -bottom-10 -end-4" aria-hidden><Mascot size={288} mood="happy" className="h-44 w-44 sm:h-60 sm:w-60" /></span>
        <div className="relative pe-24 sm:pe-40">
          <button type="button" onClick={() => go("home")} className="inline-flex items-center gap-1.5 py-1 text-sm font-bold text-stone-300 transition-colors duration-200 hover:text-orange-300 cursor-pointer">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />{t("nav.home")}
          </button>
          <h1 className="rf-h1 mt-12 max-w-md font-extrabold text-sand-100 sm:mt-16">
            {t("auth.title")} <span className="text-orange-400">{t("auth.titleItalic")}</span>
          </h1>
          <p className="mt-6 flex items-center gap-2 text-sm font-bold text-stone-400">
            <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
            {t("auth.subtitle")} · {t("status.demo")}
          </p>
        </div>
      </div>
      </div>
      </Bend>
      <div className="rf-slide-next w-full max-w-xl self-center lg:py-6">{children}</div>
    </div>
  );
}

const inputCls =
  "w-full border-b-2 border-slate-300 bg-transparent px-0 py-3 text-base font-medium text-pine-900 outline-none transition-[border-color] duration-200 placeholder:text-slate-400 focus:border-orange-500 dark:border-pine-600 dark:text-sand-100 dark:placeholder:text-slate-500";
const labelCls = "mb-1 block text-sm font-extrabold text-pine-900 dark:text-sand-100";

function LoginPage({ ctx }: { ctx: AppCtx }) {
  const { t, go, update, locale } = ctx;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== "idle") return;
    if (!email.includes("@") || password.length < 1) {
      setError(pick(locale, "Entre un e-mail valide et ton mot de passe.", "Enter a valid email and your password.", "أدخل بريداً إلكترونياً صحيحاً وكلمة المرور."));
      return;
    }
    setError("");
    setPhase("loading");
    const name = email.split("@")[0]!.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    window.setTimeout(() => setPhase("success"), 650);
    window.setTimeout(() => { update({ user: { name, email } }); go("dashboard"); }, 1250);
  };
  return (
    <AuthShell ctx={ctx}>
      <h2 className="rf-h2 font-extrabold text-pine-900 dark:text-sand-100">{t("login.title")}</h2>
      <p className="rf-lead mt-3 text-slate-600 dark:text-slate-300">{t("login.welcomeBack")}</p>
      <form onSubmit={submit} className="mt-10 space-y-8">
        <div>
          <label htmlFor="login-email" className={labelCls}>{t("login.email")}</label>
          <input id="login-email" type="email" autoComplete="email" className={inputCls} placeholder={t("auth.emailPlaceholder")} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="login-password" className={labelCls}>{t("login.password")}</label>
          <div className="relative">
            <input id="login-password" type={show ? "text" : "password"} autoComplete="current-password" className={`${inputCls} pe-11`} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" aria-label={show ? t("auth.register.hidePassword") : t("auth.register.showPassword")} onClick={() => setShow((v) => !v)} className="absolute end-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-slate-500 transition-colors hover:text-orange-600 dark:text-slate-400 dark:hover:text-orange-300 cursor-pointer">
              <CrossfadeIcon on={show} IconA={Eye} IconB={EyeOff} className="h-5 w-5" />
            </button>
          </div>
        </div>
        {error && <p role="alert" className="rounded-[1.25rem] border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">{error}</p>}
        <SubmitButton phase={phase} className="w-full">{t("login.connect")}</SubmitButton>
      </form>
      <div className="mt-12 border-t border-slate-200 pt-8 dark:border-pine-700">
        <p className="text-sm font-extrabold text-pine-900 dark:text-sand-100">{t("login.demoAccount")}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">yassine@demo.ma — {t("login.demoText")}</p>
        <button
          type="button"
          onClick={() => { update({ user: { name: "Yassine El Amrani", email: "yassine@demo.ma" } }); go("dashboard"); }}
          className="rf-btn rf-btn-std mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-pine-900 text-sand-100 hover:bg-orange-600 dark:bg-sand-100 dark:text-pine-950 dark:hover:bg-orange-500 dark:hover:text-pine-950 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" aria-hidden />{t("login.demoButton")}
        </button>
      </div>
      <p className="mt-8 text-sm text-slate-600 dark:text-slate-300">
        {t("login.noAccount")}{" "}
        <button type="button" onClick={() => go("register")} className="font-extrabold text-orange-700 hover:underline dark:text-orange-300 cursor-pointer">
          {t("login.createAccount")}
        </button>
      </p>
    </AuthShell>
  );
}

function RegisterPage({ ctx }: { ctx: AppCtx }) {
  const { t, go, update, locale } = ctx;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const rules = [
    { ok: password.length >= 8, label: t("auth.register.pwdRule.min") },
    { ok: /[A-Za-z]/.test(password), label: t("auth.register.pwdRule.letter") },
    { ok: /\d/.test(password), label: t("auth.register.pwdRule.number") },
    { ok: password.length > 0 && password === confirm, label: t("auth.register.pwdRule.match") },
  ];
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== "idle") return;
    if (!name.trim() || !email.includes("@")) {
      setError(pick(locale, "Entre ton nom et un e-mail valide.", "Enter your name and a valid email.", "أدخل اسمك وبريداً إلكترونياً صحيحاً."));
      return;
    }
    if (rules.some((r) => !r.ok)) {
      setError(pick(locale, "Vérifie les règles du mot de passe ci-dessous.", "Check the password rules below.", "تحقق من قواعد كلمة المرور أدناه."));
      return;
    }
    setError("");
    setPhase("loading");
    window.setTimeout(() => setPhase("success"), 650);
    window.setTimeout(() => { update({ user: { name: name.trim(), email } }); go("assessment"); }, 1250);
  };
  return (
    <AuthShell ctx={ctx}>
      <h2 className="rf-h2 font-extrabold text-pine-900 dark:text-sand-100">{t("auth.register.title")}</h2>
      <p className="rf-lead mt-3 text-slate-600 dark:text-slate-300">{t("auth.register.welcome")}</p>
      <form onSubmit={submit} className="mt-10 space-y-8">
        <div>
          <label htmlFor="reg-name" className={labelCls}>{t("auth.register.name")}</label>
          <input id="reg-name" autoComplete="name" className={inputCls} placeholder={t("auth.register.namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="reg-email" className={labelCls}>{t("auth.register.email")}</label>
          <input id="reg-email" type="email" autoComplete="email" className={inputCls} placeholder={t("auth.register.emailPlaceholder")} value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="reg-password" className={labelCls}>{t("auth.register.password")}</label>
          <div className="relative">
            <input id="reg-password" type={show ? "text" : "password"} autoComplete="new-password" className={`${inputCls} pe-11`} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" aria-label={show ? t("auth.register.hidePassword") : t("auth.register.showPassword")} onClick={() => setShow((v) => !v)} className="absolute end-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-slate-500 transition-colors hover:text-orange-600 dark:text-slate-400 dark:hover:text-orange-300 cursor-pointer">
              <CrossfadeIcon on={show} IconA={Eye} IconB={EyeOff} className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-1.5">
            {rules.map((r) => (
              <li key={r.label} className={`flex items-center gap-1.5 text-xs font-semibold ${r.ok ? "text-pine-600 dark:text-sage-400" : "text-slate-500 dark:text-slate-400"}`}>
                <Check key={String(r.ok)} className={`h-3.5 w-3.5 ${r.ok ? "rf-pop-once" : ""}`} strokeWidth={3} aria-hidden />{r.label}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <label htmlFor="reg-confirm" className={labelCls}>{t("auth.register.confirm")}</label>
          <input id="reg-confirm" type={show ? "text" : "password"} autoComplete="new-password" className={inputCls} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        {error && <p role="alert" className="rounded-[1.25rem] border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">{error}</p>}
        <SubmitButton phase={phase} className="w-full">{t("auth.register.button")}</SubmitButton>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">{t("auth.register.demoNote")}</p>
      </form>
      <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
        {t("auth.register.haveAccount")}{" "}
        <button type="button" onClick={() => go("login")} className="font-extrabold text-orange-700 hover:underline dark:text-orange-300 cursor-pointer">
          {t("auth.register.signIn")}
        </button>
      </p>
    </AuthShell>
  );
}

/* ── Assessment ──────────────────────────────────────────────────────── */

function AssessmentPage({ ctx, advanced = false }: { ctx: AppCtx; advanced?: boolean }) {
  const { t, locale, go, state, update } = ctx;
  const questions = (advanced ? catalog(locale).advanced : catalog(locale).basic) as any[];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>(
    () => ({ ...((advanced ? state.advancedAnswers : state.answers) as Record<string, any>) }),
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const [maxIndex, setMaxIndex] = useState(0);
  const q = questions[index]!;
  const value = answers[q.id];
  const answered = q.type === "multi" ? Array.isArray(value) && value.length > 0 : value !== undefined && value !== "";
  const last = index === questions.length - 1;

  const choose = (v: string) => {
    if (q.type === "multi") {
      const cur: string[] = Array.isArray(value) ? value : [];
      const next = cur.includes(v) ? cur.filter((x) => x !== v) : cur.length < (q.maxSelections ?? 99) ? [...cur, v] : cur;
      setAnswers({ ...answers, [q.id]: next });
    } else {
      setAnswers({ ...answers, [q.id]: v });
    }
  };
  const finish = () => {
    if (advanced) update({ advancedAnswers: answers, advancedDone: true });
    else update({ answers, basicDone: true });
    go("results");
  };

  if (!state.user) {
    return (
      <div className="rf-focus pb-28 pt-16 text-center">
        <img src={markImg} alt="" className="rf-peek mx-auto h-28 w-28 object-contain" />
        <h1 className="rf-h2 mt-6 font-extrabold text-pine-900 dark:text-sand-100">{t("asm.basic.title")}</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-300">{t("asm.basic.intro")}</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
          <PrimaryBtn onClick={() => go("register")}>{t("hero.cta.free")}</PrimaryBtn>
          <TextAction onClick={() => go("login")}>{t("nav.login")}</TextAction>
        </div>
      </div>
    );
  }

  return (
    <div className="rf-focus rf-pagepad">
      <div className="flex items-center gap-4">
        <Mascot key={`${index}-${answered}`} size={56} mood={answered ? "happy" : "idle"} />
        <div className="min-w-0">
          <h1 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">
            {advanced ? pick(locale, "Évaluation approfondie", "In-depth assessment", "التقييم المعمق") : t("asm.basic.title")}
          </h1>
          <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {pick(locale, `Question ${index + 1} sur ${questions.length}`, `Question ${index + 1} of ${questions.length}`, `السؤال ${index + 1} من ${questions.length}`)}
            {q.type === "multi" && q.maxSelections ? ` · ${pick(locale, `jusqu'à ${q.maxSelections} choix`, `up to ${q.maxSelections} choices`, `حتى ${q.maxSelections} اختيارات`)}` : ""}
          </p>
        </div>
        <span className="font-display ms-auto text-2xl font-extrabold text-orange-600 dark:text-orange-400">
          <AnimatedNumber value={Math.round(((index + 1) / questions.length) * 100)} suffix="%" />
        </span>
      </div>
      <div className="relative mt-10">
        <span
          className="rf-trail-fox"
          style={{ left: `${ctx.dir === "rtl" ? 100 - (questions.length > 1 ? (index / (questions.length - 1)) * 100 : 0) : (questions.length > 1 ? (index / (questions.length - 1)) * 100 : 0)}%` }}
          aria-hidden
        >
          <Mascot key={index} size={34} mood="happy" />
        </span>
        <div
          className="flex items-center justify-between border-y border-slate-200 py-3 dark:border-pine-700"
          role="progressbar"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-label={pick(locale, `Question ${index + 1} sur ${questions.length}`, `Question ${index + 1} of ${questions.length}`, `السؤال ${index + 1} من ${questions.length}`)}
        >
          {questions.map((_, i) => (
            <button
              key={i}
              type="button"
              disabled={i > maxIndex}
              aria-label={pick(locale, `Question ${i + 1}`, `Question ${i + 1}`, `السؤال ${i + 1}`)}
              aria-current={i === index ? "step" : undefined}
              onClick={() => { setDirection(i < index ? -1 : 1); setIndex(i); }}
              className={`rf-paw-btn flex h-8 w-6 shrink-0 items-center justify-center sm:w-8 ${i <= maxIndex ? "cursor-pointer" : "cursor-default"}`}
            >
              <PawPrint
                aria-hidden
                className={`h-4 w-4 transition-all duration-300 sm:h-5 sm:w-5 ${i % 2 ? "rotate-12" : "-rotate-12"} ${
                  i < index ? "text-pine-600 dark:text-sage-400" : i === index ? "scale-150 text-orange-600 dark:text-orange-400" : "text-sand-200 dark:text-pine-700"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div key={index} className={`mt-12 ${direction === 1 ? "rf-slide-next" : "rf-slide-prev"}`}>
        <h2 className="rf-h2 font-extrabold text-pine-900 dark:text-sand-100">{q.question}</h2>
        {q.helper && <p className="rf-lead mt-4 text-slate-600 dark:text-slate-300">{q.helper}</p>}
        {q.type === "scale" ? (
          <div className="mt-12 px-1" dir="ltr">
            <div className="relative pt-8">
              <span
                className="rf-range-bubble flex h-10 w-10 items-center justify-center rounded-full bg-pine-900 text-base font-extrabold text-orange-400 dark:bg-orange-500 dark:text-pine-900"
                style={{
                  left: `calc((100% - 2.1rem) * ${(((typeof value === "number" ? value : 3) - 1) / 4)} + 1.05rem)`,
                  opacity: typeof value === "number" ? 1 : 0.35,
                }}
                aria-hidden
              >
                {typeof value === "number" ? value : "?"}
              </span>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                aria-label={q.question}
                value={typeof value === "number" ? value : 3}
                onChange={(e) => setAnswers({ ...answers, [q.id]: Number(e.target.value) })}
                className="rf-range"
                style={{ "--fill": `${(((typeof value === "number" ? value : 3) - 1) / 4) * 100}%` } as CSSProperties}
              />
            </div>
            <div className="mt-1 flex justify-between" role="radiogroup" aria-label={q.question}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={value === n}
                  aria-label={String(n)}
                  onClick={() => setAnswers({ ...answers, [q.id]: n })}
                  className={`rf-press flex h-10 w-10 items-center justify-center rounded-full text-base font-extrabold tabular-nums cursor-pointer ${
                    value === n
                      ? "rf-pop-once bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300"
                      : "text-slate-500 hover:bg-orange-50 hover:text-orange-600 dark:text-slate-400 dark:hover:bg-pine-800"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400" dir={ctx.dir}>
              <span>{q.scale?.minLabel}</span><span>{q.scale?.maxLabel}</span>
            </div>
          </div>
        ) : (
          <ul className="mt-10 border-t border-slate-200 dark:border-pine-700">
            {(q.options ?? []).map((o: any, oi: number) => {
              const selected = q.type === "multi" ? Array.isArray(value) && value.includes(o.value) : value === o.value;
              const atMax = q.type === "multi" && Array.isArray(value) && value.length >= (q.maxSelections ?? 99);
              const recede = !selected && (atMax || (q.type === "single" && answered));
              return (
                <li key={o.value} className="rf-rise border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${oi * 0.04}s` } as CSSProperties}>
                  <button
                    type="button"
                    data-selected={selected}
                    aria-pressed={selected}
                    aria-disabled={recede && atMax ? true : undefined}
                    onClick={() => choose(o.value)}
                    className={`rf-option flex w-full cursor-pointer items-center gap-4 px-4 py-5 text-start ${recede ? "rf-option-dim" : ""} ${
                      selected
                        ? "bg-pine-900 text-sand-100 dark:bg-orange-500 dark:text-pine-950"
                        : "text-slate-700 hover:bg-orange-50 dark:text-slate-200 dark:hover:bg-pine-800"
                    }`}
                  >
                    <span className={`font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-extrabold ${
                      selected
                        ? "border-orange-400 text-orange-400 dark:border-pine-950 dark:text-pine-950"
                        : "border-slate-300 text-slate-500 dark:border-pine-700 dark:text-slate-400"
                    }`} aria-hidden>
                      {String.fromCharCode(65 + oi)}
                    </span>
                    {o.emoji && <span className="text-xl" aria-hidden>{o.emoji}</span>}
                    <span className="flex-1 text-base font-bold">{o.label}</span>
                    {selected && <Check className="rf-pop-once h-5 w-5 shrink-0" strokeWidth={3} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {q.type === "multi" && q.maxSelections && (
          <p className="mt-5 text-sm font-extrabold text-slate-500 dark:text-slate-400" role="status">
            <span className="font-display text-orange-600 dark:text-orange-400">{Array.isArray(value) ? value.length : 0}/{q.maxSelections}</span>
            {" "}{pick(locale, "choix — moins tu hésites, plus ton profil est net.", "choices — fewer, sharper picks make a clearer profile.", "اختيارات — كلما قلّ التردد، اتضح ملفك.")}
          </p>
        )}
        <div className="rf-action-bar mt-10 flex items-center justify-between gap-4 rounded-full border border-slate-200 bg-sand-100/85 px-3 py-2.5 dark:border-pine-700 dark:bg-pine-900/85">
          <button
            type="button"
            onClick={() => { setDirection(-1); setIndex((i) => Math.max(0, i - 1)); }}
            className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold text-slate-600 transition-colors duration-200 hover:text-orange-700 dark:text-slate-300 dark:hover:text-orange-300 ${index === 0 ? "invisible" : ""}`}
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />{t("common.back")}
          </button>
          <button
            type="button"
            disabled={!answered}
            onClick={() => { if (last) finish(); else { setDirection(1); setMaxIndex((m) => Math.max(m, index + 1)); setIndex((i) => i + 1); } }}
            className={`rf-btn rf-btn-std inline-flex min-w-40 cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 enabled:hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60 ${answered ? "rf-armed" : ""}`}
          >
            {last
              ? pick(locale, "Voir mon résultat", "See my result", "عرض نتيجتي")
              : pick(locale, "Suivant", "Next", "التالي")}
            <ArrowRight className="rf-arrow h-4 w-4 rtl:rotate-180" aria-hidden />
          </button>
        </div>
      </div>
      <p className="mt-10 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t("status.demo")} · {t("footer.disclaimer")}</p>
    </div>
  );
}

/* ── Results ─────────────────────────────────────────────────────────── */

function ResultsPage({ ctx }: { ctx: AppCtx }) {
  const { t, locale, go, state, update } = ctx;
  const showSkeleton = useSavingSkeleton(ctx);
  if (showSkeleton) return <ResultsSkeleton locale={locale} />;
  const fields = scoredFields(ctx);
  const shown = state.premium || state.advancedDone ? fields : fields.slice(0, 3);
  const skills = (catalog(locale).skills as any[]).slice().sort((a, b) => a.currentLevel - b.currentLevel).slice(0, 3);
  const toggleSave = (id: string) =>
    update({ savedFields: state.savedFields.includes(id) ? state.savedFields.filter((x) => x !== id) : [...state.savedFields, id] });
  return (
    <div className="rf-shell rf-pagepad">
      <div className="rf-rise grid items-end gap-6 sm:grid-cols-[6rem_1fr] lg:gap-12">
        <Mascot size={96} mood="celebrate" alt={t("pub.mascot.alt.celebrating")} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm font-extrabold text-orange-700 dark:text-orange-300">
            <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
            {state.premium ? t("status.premium") : t("status.free")} · {t("status.demo")}
          </p>
          <h1 className="rf-h1 mt-3 font-extrabold text-pine-900 dark:text-sand-100">
            {pick(locale, "Tes domaines qui te correspondent", "The fields that match you", "المجالات التي تناسبك")}
            {state.user ? `, ${state.user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {pick(locale, "Classés par affinité, à partir de tes réponses. Des pistes pour explorer, pas des verdicts.", "Ranked by affinity, from your answers. Paths to explore, not verdicts.", "مرتبة حسب التوافق انطلاقاً من إجاباتك. مسارات للاستكشاف، لا أحكام نهائية.")}
          </p>
        </div>
      </div>

      <div className="mt-14">
        {shown.map((f, i) => (
          <article
            key={f.id}
            className={`rf-rise ${i === 0 ? "rf-stack relative rounded-[1.25rem]" : "border-b border-slate-200 py-12 dark:border-pine-700"}`}
            style={{ "--d": `${i * 0.06}s` } as CSSProperties}
          >
          <div className={i === 0 ? "rf-panel relative bg-pine-900 text-sand-100" : ""}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                {i === 0 && (
                  <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-pine-950">
                    <Trophy className="h-3.5 w-3.5" aria-hidden />{t("preview.topMatch")}
                  </span>
                )}
                <h2 className={`rf-h3 font-extrabold ${i === 0 ? "text-sand-100" : "text-pine-900 dark:text-sand-100"}`}>
                  <span className="font-display me-3 text-base font-extrabold tabular-nums text-orange-500" aria-hidden>0{i + 1}</span>
                  {f.name}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-display rf-num-xl font-extrabold ${i === 0 ? "text-orange-400" : "text-orange-600 dark:text-orange-400"}`}>
                  <AnimatedNumber value={f.score} suffix="%" />
                </span>
                <button
                  type="button"
                  aria-pressed={state.savedFields.includes(f.id)}
                  aria-label={`${pick(locale, "Enregistrer", "Save", "حفظ")} ${f.name}`}
                  onClick={() => toggleSave(f.id)}
                  className={`rf-press flex h-11 w-11 items-center justify-center rounded-full border cursor-pointer ${
                    state.savedFields.includes(f.id)
                      ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300"
                      : i === 0
                        ? "border-sand-100/30 text-stone-300 hover:border-orange-400 hover:text-orange-300"
                        : "border-slate-300 text-slate-500 hover:border-orange-400 hover:text-orange-600 dark:border-pine-700 dark:text-slate-400 dark:hover:text-orange-300"
                  }`}
                >
                  <span key={String(state.savedFields.includes(f.id))} className={state.savedFields.includes(f.id) ? "rf-saved-pulse flex rounded-full" : "flex"}>
                    <Bookmark className={`h-5 w-5 ${state.savedFields.includes(f.id) ? "rf-pop-once" : ""}`} fill={state.savedFields.includes(f.id) ? "currentColor" : "none"} aria-hidden />
                  </span>
                </button>
              </div>
            </div>
            <RateBar value={f.score} />
            <p className={`rf-small mt-4 max-w-3xl ${i === 0 ? "text-stone-300" : "text-slate-600 dark:text-slate-300"}`}>{f.explanation}</p>
            <div className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
              <div>
                <h3 className={`text-sm font-extrabold ${i === 0 ? "text-sage-400" : "text-pine-600 dark:text-sage-400"}`}>
                  {pick(locale, "Tes atouts", "Your strengths", "نقاط قوتك")}
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {f.strengths.map((s: string) => (
                    <li key={s} className={`flex items-start gap-2 text-sm ${i === 0 ? "text-sand-100" : "text-slate-700 dark:text-slate-200"}`}>
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${i === 0 ? "text-sage-400" : "text-pine-600 dark:text-sage-400"}`} strokeWidth={3} aria-hidden />{s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={`text-sm font-extrabold ${i === 0 ? "text-orange-300" : "text-orange-700 dark:text-orange-300"}`}>
                  {pick(locale, "À préparer", "To prepare for", "ما يجب تحضيره")}
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {f.potentialChallenges.map((s: string) => (
                    <li key={s} className={`flex items-start gap-2 text-sm ${i === 0 ? "text-sand-100" : "text-slate-700 dark:text-slate-200"}`}>
                      <Target className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" aria-hidden />{s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className={`rf-small mt-8 max-w-3xl font-medium ${i === 0 ? "text-sand-100" : "text-pine-900 dark:text-sand-100"}`}>
              <strong className="text-orange-600 dark:text-orange-400">{pick(locale, "Prochaine action — ", "Next action — ", "الخطوة التالية — ")}</strong>{f.nextAction}
            </p>
          </div>
          </article>
        ))}
      </div>

      {!state.premium && !state.advancedDone && (
        <div className="rf-panel relative mt-16 overflow-hidden bg-pine-900">
          <div className="relative flex items-end gap-4 sm:gap-8">
          <div className="min-w-0 flex-1">
          <h2 className="rf-h2 max-w-xl font-extrabold text-sand-100">{t("premium.title")}</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-300">{t("premium.description")}</p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => go("pricing")}
              className="rf-btn rf-btn-std inline-flex items-center justify-center gap-2 rounded-full bg-orange-500 text-pine-950 hover:bg-orange-400 cursor-pointer"
            >
              {t("pricing.home.premium.button")} · {t("premium.price")}
            </button>
            <button
              type="button"
              onClick={() => { update({ premium: true }); go("advanced"); }}
              className="group inline-flex items-center gap-2 py-2 text-sm font-extrabold text-sand-100 transition-colors duration-200 hover:text-orange-300 cursor-pointer"
            >
              <span className="border-b-2 border-orange-500 pb-0.5">{t("premium.demo.start")}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180" aria-hidden />
            </button>
          </div>
          <p className="mt-4 text-xs font-semibold text-stone-400">{t("premium.demo.note")}</p>
          </div>
          <span className="pointer-events-none -mb-12 shrink-0 self-end sm:-mb-16" aria-hidden><Mascot size={224} mood="happy" className="h-32 w-32 sm:h-48 sm:w-48" /></span>
          </div>
        </div>
      )}
      {(state.premium && !state.advancedDone) && (
        <div className="mt-12">
          <PrimaryBtn onClick={() => go("advanced")}>
            {t("premium.cta.advanced")}<ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
          </PrimaryBtn>
        </div>
      )}

      <section className="mt-16">
        <SectionHeading title={pick(locale, "Tes soft skills prioritaires", "Your priority soft skills", "مهاراتك الشخصية ذات الأولوية")} />
        <div className="mt-12 grid gap-x-12 lg:grid-cols-3">
          {skills.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.06}>
              <article className="rf-row h-full border-t border-slate-200 dark:border-pine-700">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-extrabold text-pine-900 dark:text-sand-100">{s.name}</h3>
                  <span className="font-display rf-num-md shrink-0 font-extrabold text-orange-600 dark:text-orange-400">
                    <AnimatedNumber value={s.currentLevel} suffix="%" />
                  </span>
                </div>
                <RateBar value={s.currentLevel} />
                <p className="rf-small mt-3 text-slate-600 dark:text-slate-300">{s.action}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="mt-14 flex flex-col items-start gap-3 border-t border-slate-200 pt-10 dark:border-pine-700 sm:flex-row sm:items-center sm:gap-7">
        <PrimaryBtn onClick={() => go("dashboard", "roadmap")}>
          {pick(locale, "Voir ma roadmap", "See my roadmap", "عرض خريطة طريقي")}
          <ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
        </PrimaryBtn>
        <TextAction onClick={() => go("agent")}>{t("nav.agent")}</TextAction>
        <TextAction onClick={() => go("assessment")}>{pick(locale, "Refaire l'évaluation", "Retake the assessment", "إعادة التقييم")}</TextAction>
      </div>
      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t("footer.disclaimer")}</p>
    </div>
  );
}

/* ── Rafi AI agent ───────────────────────────────────────────────────── */

function AgentPage({ ctx }: { ctx: AppCtx }) {
  const { t, locale, state, update } = ctx;
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);
  const [pendingMsg, setPendingMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const chat = state.chat.length > 0 ? state.chat : [{ role: "rafi" as const, text: t("ai.greeting") }];

  const ask = useMutation({
    mutationFn: (message: string) =>
      api.askRafi({
        message,
        locale,
        history: state.chat.slice(-12),
        profile: [
          state.user ? `Name: ${state.user.name}` : "",
          state.basicDone ? `Top field: ${scoredFields(ctx)[0]?.name ?? ""}` : "Basic assessment not done yet",
          state.premium ? "Premium" : "Free plan",
        ].filter(Boolean).join("; "),
      }),
    onSuccess: ({ reply }, message) => {
      setPendingMsg(null);
      update({ chat: [...state.chat, { role: "user", text: message }, { role: "rafi", text: reply }] });
      setError("");
    },
    onError: (_err, message) => {
      setPendingMsg(null);
      setInput(message);
      setError(pick(locale, "Rafi n'a pas pu répondre. Réessaie dans un instant.", "Rafi couldn't reply. Try again in a moment.", "لم يتمكن رافي من الرد. حاول مرة أخرى بعد لحظة."));
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat.length, ask.isPending]);

  const send = (message: string) => {
    const m = message.trim();
    if (!m || ask.isPending) return;
    setInput("");
    setPendingMsg(m); // optimistic: your words land instantly
    ask.mutate(m);
  };
  const staged = focused || input.length > 0 || ask.isPending;
  const quick = [t("ai.quick.analyze"), t("ai.quick.fields"), t("ai.quick.challenge"), t("ai.quick.quiz")];

  return (
    <div className="rf-stage rf-focus relative flex flex-col pb-16 pt-10" data-staged={staged}>
      <div className="rf-stage-glow absolute inset-0" aria-hidden />
      <header className="rf-stage-chrome relative flex items-center gap-5 border-b border-slate-200 pb-7 dark:border-pine-700">
        <span className="relative shrink-0">
          <Mascot size={64} mood={ask.isPending ? "thinking" : staged ? "happy" : "idle"} />
          <span className="absolute bottom-1 end-0 h-3 w-3 rounded-full border-2 border-sand-100 bg-sage-400 dark:border-pine-950" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-extrabold tabular-nums text-orange-600 dark:text-orange-400" aria-hidden>06</p>
          <h1 className="rf-h2 mt-1 font-extrabold text-pine-900 dark:text-sand-100">{t("ai.title")}</h1>
          <p className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-slate-400">{t("ai.online")} · {t("status.demo")}</p>
        </div>
        {state.chat.length > 0 && (
          <button
            type="button"
            onClick={() => update({ chat: [] })}
            className="shrink-0 py-2 text-sm font-extrabold text-slate-600 transition-colors duration-200 hover:text-orange-700 dark:text-slate-300 dark:hover:text-orange-300 cursor-pointer"
          >
            {pick(locale, "Nouvelle conversation", "New conversation", "محادثة جديدة")}
          </button>
        )}
      </header>

      <section className="relative flex min-h-[52vh] flex-col" aria-label={t("ai.title")}>
        <div className="flex-1 space-y-6 py-10">
          {chat.map((m, i) => (
            <div key={i} className={`rf-msg flex items-start gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              {m.role === "rafi" && <img src={markImg} alt="" className="mt-1 h-9 w-9 shrink-0 object-contain" />}
              <p className={`rf-body max-w-[85%] whitespace-pre-wrap rounded-[1.25rem] px-5 py-4 sm:max-w-[75%] ${
                m.role === "user"
                  ? "rounded-ee-md bg-pine-900 text-sand-100 dark:bg-orange-500 dark:text-pine-950"
                  : "rounded-ss-md border border-orange-200 bg-orange-100 text-pine-900 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-50"
              }`}>
                {m.text.replace(/\*\*/g, "")}
              </p>
            </div>
          ))}
          {pendingMsg && (
            <div className="rf-msg flex flex-row-reverse items-start gap-3">
              <p className="rf-body max-w-[85%] whitespace-pre-wrap rounded-[1.25rem] rounded-ee-md bg-pine-900 px-5 py-4 text-sand-100 opacity-80 dark:bg-orange-500 dark:text-pine-950 sm:max-w-[75%]">
                {pendingMsg}
              </p>
            </div>
          )}
          {ask.isPending && (
            <div className="flex items-start gap-3" role="status">
              <span className="mt-1 shrink-0"><Mascot size={36} mood="thinking" /></span>
              <div className="w-72 max-w-[85%] rounded-[1.25rem] rounded-ss-md border border-orange-200 bg-orange-50 px-5 py-4 dark:border-orange-800/70 dark:bg-orange-950/60 sm:max-w-[75%]" aria-label={t("ai.typing")}>
                <span className="sr-only">{t("ai.typing")}</span>
                <Skel className="rf-skel-line w-full" />
                <Skel className="rf-skel-line mt-2.5 w-4/5" />
                <Skel className="rf-skel-line mt-2.5 w-2/5" />
              </div>
            </div>
          )}
          {error && <p role="alert" className="rounded-[1.25rem] border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200">{error}</p>}
          <div ref={bottomRef} />
        </div>
        <div className="border-t border-slate-200 pt-5 pb-safe dark:border-pine-700">
          <div className="rf-stage-chrome mb-4 flex flex-wrap gap-2">
            {quick.map((q, i) => (
              <button key={q} type="button" disabled={ask.isPending} onClick={() => send(q)} className="rf-press rf-rise rounded-full border border-slate-300 px-4 py-2 text-xs font-extrabold text-slate-700 transition-colors hover:border-orange-400 hover:text-orange-700 disabled:opacity-60 dark:border-pine-700 dark:text-slate-200 dark:hover:border-orange-500 dark:hover:text-orange-300 cursor-pointer" style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-3"
          >
            <label htmlFor="rafi-input" className="sr-only">{t("ai.placeholder")}</label>
            <input
              id="rafi-input"
              className="min-w-0 flex-1 rounded-full border-2 border-slate-300 bg-sand-50 px-5 py-3.5 text-base font-medium text-pine-900 outline-none transition-[border-color] duration-200 placeholder:text-slate-400 focus:border-orange-500 dark:border-pine-600 dark:bg-pine-900 dark:text-sand-100 dark:placeholder:text-slate-500"
              placeholder={t("ai.placeholder")}
              value={input}
              {...FIELDS.askRafi.message}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              aria-label={t("ai.send")}
              disabled={!input.trim() || ask.isPending}
              className="group rf-press flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-orange-500 p-3.5 text-pine-950 enabled:hover:bg-orange-400 disabled:opacity-60 cursor-pointer"
            >
              <CrossfadeIcon on={ask.isPending} IconA={Send} IconB={Loader2} spinB className="h-5 w-5 rtl:-scale-x-100" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

/* ── Dashboard ───────────────────────────────────────────────────────── */

const DASH_TABS: { id: DashTab; key: string }[] = [
  { id: "home", key: "dash.home" },
  { id: "orientation", key: "dash.orientation" },
  { id: "soft", key: "dash.soft" },
  { id: "roadmap", key: "dash.roadmap" },
  { id: "progress", key: "dash.progress" },
  { id: "saved", key: "dash.saved" },
  { id: "settings", key: "dash.settings" },
];

function DashboardPage({ ctx }: { ctx: AppCtx }) {
  const { t, locale, go, state, update, dashTab, setDashTab } = ctx;
  const showSkeleton = useSavingSkeleton(ctx);
  const [armedStep, setArmedStep] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const armTimer = useRef<number | null>(null);
  useEffect(() => () => { if (armTimer.current) window.clearTimeout(armTimer.current); }, []);
  const fields = scoredFields(ctx);
  const skills = catalog(locale).skills as any[];
  const roadmap = catalog(locale).roadmap as any[];
  const resourcesDone = Object.values(state.resourceProgress).filter((v) => v >= 100).length;
  const roadmapPct = Math.round((state.roadmapDone.length / Math.max(1, roadmap.length)) * 100);
  const profilePct = (state.basicDone ? 60 : 0) + (state.advancedDone ? 40 : 0);

  if (!state.user) {
    return (
      <div className="rf-focus pb-28 pt-16 text-center">
        <img src={markImg} alt="" className="rf-peek mx-auto h-28 w-28 object-contain" />
        <h1 className="rf-h2 mt-6 font-extrabold text-pine-900 dark:text-sand-100">{t("dash.space")}</h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600 dark:text-slate-300">{t("dsh.home.noOrientation.body")}</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
          <PrimaryBtn onClick={() => go("register")}>{t("nav.start")}</PrimaryBtn>
          <TextAction onClick={() => go("login")}>{t("login.demoButton")}</TextAction>
        </div>
      </div>
    );
  }

  const stageLabel = (stage: string) =>
    stage === "explore" ? pick(locale, "Explorer", "Explore", "الاستكشاف")
    : stage === "learn" ? pick(locale, "Apprendre", "Learn", "التعلم")
    : stage === "practice" ? pick(locale, "Pratiquer", "Practice", "الممارسة")
    : pick(locale, "Préparer", "Prepare", "التحضير");

  const stats: { icon: LucideIcon; label: string; num: number; suffix: string; hint: string }[] = [
    { icon: User, label: t("dsh.home.profile"), num: profilePct, suffix: "%", hint: t("dsh.home.completed") },
    { icon: TrendingUp, label: t("dsh.home.streak"), num: state.basicDone ? 3 : 1, suffix: t("dsh.home.streakValue", { count: "" }), hint: t("dsh.home.streakHint") },
    { icon: BookOpen, label: t("dsh.home.resources"), num: resourcesDone, suffix: "", hint: t("dsh.home.resourcesHint") },
    { icon: Route, label: t("dsh.home.roadmap"), num: roadmapPct, suffix: "%", hint: t("dsh.home.roadmapHint") },
  ];

  if (showSkeleton) return <DashboardSkeleton locale={locale} />;
  return (
    <div className="rf-shell rf-pagepad">
      <div className="rf-rise flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div>
          <p className="flex items-center gap-2 text-sm font-extrabold text-orange-700 dark:text-orange-300">
            <span className="h-2 w-2 rounded-full bg-orange-500" aria-hidden />
            {t("dash.space")} · {state.premium ? t("status.premium") : t("status.free")} · {t("status.demo")}
          </p>
          <h1 className="rf-h1 mt-3 font-extrabold text-pine-900 dark:text-sand-100">
            {t("dsh.home.greeting", { name: state.user.name.split(" ")[0] ?? "" })}
          </h1>
        </div>
        <PrimaryBtn onClick={() => go("agent")}>
          <Bot className="h-5 w-5" aria-hidden />{t("nav.agent")}
        </PrimaryBtn>
      </div>

      <nav aria-label={t("dash.space")} className="mt-12 flex flex-wrap gap-x-8 gap-y-1 border-b border-slate-200 dark:border-pine-700">
        {DASH_TABS.map((tb) => (
          <button
            key={tb.id}
            type="button"
            data-active={dashTab === tb.id}
            aria-pressed={dashTab === tb.id}
            onClick={() => setDashTab(tb.id)}
            className={`rf-tab pb-3 text-sm font-extrabold cursor-pointer sm:text-base ${
              dashTab === tb.id
                ? "text-pine-900 dark:text-sand-100"
                : "text-slate-500 hover:text-orange-700 dark:text-slate-400 dark:hover:text-orange-300"
            }`}
          >
            {t(tb.key)}
          </button>
        ))}
      </nav>

      <div key={dashTab} className="rf-slide-next">
      {dashTab === "home" && (
        <div className="mt-10">
          <div className="grid grid-cols-2 gap-x-12 gap-y-10 lg:grid-cols-4" aria-label={t("dsh.home.statsLabel")}>
            {stats.map((s, i) => (
              <article key={s.label} className="rf-rise border-t-2 border-pine-900 pt-5 dark:border-sand-100" style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
                <p className="flex items-center gap-2 text-sm font-extrabold text-slate-600 dark:text-slate-300">
                  <s.icon className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden />{s.label}
                </p>
                <p className="font-display rf-num-lg mt-2 font-extrabold text-pine-900 dark:text-sand-100">
                  <AnimatedNumber value={s.num} suffix={s.suffix} />
                </p>
                <p className="mt-2 text-xs font-semibold text-slate-500 dark:text-slate-400">{s.hint}</p>
              </article>
            ))}
          </div>
          {!state.basicDone ? (
            <div className="mt-14 flex flex-col items-start gap-6 border-t border-slate-200 pt-12 dark:border-pine-700 sm:flex-row sm:items-center">
              <img src={markImg} alt="" className="rf-peek h-20 w-20 shrink-0 object-contain" />
              <div className="flex-1">
                <h2 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{t("dsh.home.noOrientation.title")}</h2>
                <p className="rf-small mt-2 max-w-xl text-slate-600 dark:text-slate-300">{t("dsh.home.noOrientation.body")}</p>
              </div>
              <PrimaryBtn onClick={() => go("assessment")}>
                {t("hero.cta.free")}<ArrowRight className="rf-arrow h-5 w-5 rtl:rotate-180" aria-hidden />
              </PrimaryBtn>
            </div>
          ) : (
            <div className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-2">
              <article className="border-t border-slate-200 pt-8 dark:border-pine-700">
                <h2 className="text-sm font-extrabold text-slate-500 dark:text-slate-400">{t("preview.topMatch")}</h2>
                <p className="rf-h3 mt-3 font-extrabold text-pine-900 dark:text-sand-100">
                  {fields[0]?.name}{" "}
                  <span className="font-display text-orange-600 dark:text-orange-400"><AnimatedNumber value={fields[0]?.score ?? 0} suffix="%" /></span>
                </p>
                <RateBar value={fields[0]?.score ?? 0} />
                <p className="rf-small mt-4 max-w-md text-slate-600 dark:text-slate-300">{fields[0]?.nextAction}</p>
                <TextAction className="mt-4" onClick={() => go("results")}>
                  {pick(locale, "Voir mon résultat complet", "See my full result", "عرض نتيجتي الكاملة")}
                </TextAction>
              </article>
              <article className="border-t border-slate-200 pt-8 dark:border-pine-700">
                <h2 className="text-sm font-extrabold text-slate-500 dark:text-slate-400">{t("dsh.home.nextAction")}</h2>
                {(() => {
                  const next = roadmap.find((r) => !state.roadmapDone.includes(r.id));
                  return next ? (
                    <>
                      <p className="mt-3 rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{next.title}</p>
                      <p className="rf-small mt-2 max-w-md text-slate-600 dark:text-slate-300">{next.description}</p>
                      <TextAction className="mt-4" onClick={() => setDashTab("roadmap")}>{t("dash.roadmap")}</TextAction>
                    </>
                  ) : (
                    <p className="mt-3 flex items-center gap-2 text-xl font-extrabold text-pine-600 dark:text-sage-400">
                      <Trophy className="h-6 w-6" aria-hidden />
                      {pick(locale, "Roadmap terminée, bravo !", "Roadmap complete, well done!", "اكتملت خريطة الطريق، أحسنت!")}
                    </p>
                  );
                })()}
              </article>
            </div>
          )}
          {state.premium && (
            <p className="mt-12 flex items-center gap-3 rounded-[1.25rem] bg-pine-900 px-6 py-5 text-sm font-semibold text-sand-100">
              <Sparkles className="h-5 w-5 shrink-0 text-orange-400" aria-hidden />
              <span><strong>{t("dsh.home.premiumActive")}.</strong> {t("dsh.home.premiumActiveBody")}</span>
            </p>
          )}
        </div>
      )}

      {dashTab === "orientation" && (
        <div>
          {fields.map((f, i) => (
            <article key={f.id} className="rf-rise rf-row border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <h2 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">
                  <span className="font-display me-3 text-base font-extrabold tabular-nums text-orange-500" aria-hidden>0{i + 1}</span>
                  {f.name}
                </h2>
                <div className="flex items-center gap-3">
                  <span className="font-display rf-num-lg font-extrabold text-orange-600 dark:text-orange-400"><AnimatedNumber value={f.score} suffix="%" /></span>
                  <button
                    type="button"
                    aria-pressed={state.savedFields.includes(f.id)}
                    aria-label={`${pick(locale, "Enregistrer", "Save", "حفظ")} ${f.name}`}
                    onClick={() => update({ savedFields: state.savedFields.includes(f.id) ? state.savedFields.filter((x) => x !== f.id) : [...state.savedFields, f.id] })}
                    className={`rf-press flex h-11 w-11 items-center justify-center rounded-full border cursor-pointer ${state.savedFields.includes(f.id) ? "border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300" : "border-slate-300 text-slate-500 hover:border-orange-400 hover:text-orange-600 dark:border-pine-700 dark:text-slate-400 dark:hover:text-orange-300"}`}
                  >
                    <Bookmark className="h-5 w-5" fill={state.savedFields.includes(f.id) ? "currentColor" : "none"} aria-hidden />
                  </button>
                </div>
              </div>
              <RateBar value={f.score} />
              <p className="rf-small mt-3 line-clamp-2 max-w-3xl text-slate-600 dark:text-slate-300">{f.explanation}</p>
            </article>
          ))}
          {!state.basicDone && (
            <PrimaryBtn className="mt-10" onClick={() => go("assessment")}>{t("hero.cta.free")}</PrimaryBtn>
          )}
        </div>
      )}

      {dashTab === "soft" && (
        <div className="grid gap-x-12 lg:grid-cols-2">
          {skills.map((s, i) => (
            <article key={s.id} className="rf-rise rf-row border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${(i % 4) * 0.04}s` } as CSSProperties}>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-[1.0625rem] font-extrabold leading-snug text-pine-900 dark:text-sand-100">{s.name}</h2>
                <span className="font-display rf-num-md shrink-0 font-extrabold text-orange-600 dark:text-orange-400"><AnimatedNumber value={s.currentLevel} suffix="%" /></span>
              </div>
              <RateBar value={s.currentLevel} />
              <p className="rf-small mt-3 line-clamp-2 max-w-2xl text-slate-600 dark:text-slate-300">{s.reason}</p>
              <p className="mt-3 text-sm font-semibold leading-relaxed text-pine-900 dark:text-sand-100">
                <span className="text-orange-600 dark:text-orange-400">{pick(locale, "Cette semaine — ", "This week — ", "هذا الأسبوع — ")}</span>
                {s.action}
              </p>
            </article>
          ))}
        </div>
      )}

      {dashTab === "roadmap" && (
        <div className="mt-10">
          <div className="flex items-baseline justify-between text-sm font-extrabold text-slate-600 dark:text-slate-300">
            <span>{t("dsh.home.stageProgress")}</span>
            <span className="font-display rf-num-md font-extrabold text-orange-600 dark:text-orange-400">
              {state.roadmapDone.length}/{roadmap.length} · <AnimatedNumber value={roadmapPct} suffix="%" />
            </span>
          </div>
          <RateBar value={roadmapPct} />
          <div className="mt-4 flex items-center gap-3">
            {celebrate > 0 && <Mascot key={celebrate} size={44} mood="celebrate" />}
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400" role={celebrate > 0 ? "status" : undefined}>
              {celebrate > 0
                ? pick(locale, "Étape validée — Rafi est fier de toi. Continue !", "Step complete — Rafi is proud of you. Keep going!", "أُنجزت الخطوة — رافي فخور بك. واصل!")
                : pick(locale, "Fais défiler : les étapes s'empilent. Pour valider, touche le numéro, puis confirme.", "Scroll: the steps stack up. To complete one, tap its number, then confirm.", "مرّر: تتراكم الخطوات. لإتمام خطوة، المس رقمها ثم أكّد.")}
            </p>
          </div>
          <ol className="mt-8 pb-10">
            {roadmap.map((r, i) => {
              const done = state.roadmapDone.includes(r.id);
              const armed = armedStep === r.id;
              const isNext = !done && roadmap.findIndex((x) => !state.roadmapDone.includes(x.id)) === i;
              return (
                <li
                  key={r.id}
                  className={`rf-stack-card mb-4 flex items-start gap-5 rounded-[1.25rem] border p-5 sm:p-7 ${
                    done
                      ? "border-pine-900 bg-pine-900 text-sand-100"
                      : isNext
                        ? "border-orange-400 bg-sand-50 dark:bg-pine-900"
                        : "border-slate-200 bg-sand-50 dark:border-pine-700 dark:bg-pine-900"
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
                    aria-label={`${r.title} — ${done ? t("preview.validated") : armed ? pick(locale, "Touche encore pour confirmer", "Tap again to confirm", "المس مرة أخرى للتأكيد") : pick(locale, "Marquer comme fait", "Mark as done", "وضع علامة منجز")}`}
                    onClick={() => {
                      if (armTimer.current) window.clearTimeout(armTimer.current);
                      if (done) {
                        update({ roadmapDone: state.roadmapDone.filter((x) => x !== r.id) });
                        setArmedStep(null);
                      } else if (armed) {
                        update({ roadmapDone: [...state.roadmapDone, r.id] });
                        setArmedStep(null);
                        setCelebrate((c) => c + 1);
                      } else {
                        setArmedStep(r.id);
                        armTimer.current = window.setTimeout(() => setArmedStep(null), 3200);
                      }
                    }}
                    className={`rf-press font-display flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 text-lg font-extrabold tabular-nums ${
                      done
                        ? "border-orange-500 bg-orange-500 text-pine-950"
                        : armed
                          ? "rf-armed border-orange-500 bg-orange-500 text-pine-950"
                          : "border-slate-300 text-slate-500 hover:border-orange-500 hover:text-orange-600 dark:border-pine-700 dark:text-slate-400 dark:hover:text-orange-300"
                    }`}
                  >
                    {done || armed
                      ? <Check key={String(done)} className="rf-check-pop h-6 w-6" strokeWidth={3} aria-hidden />
                      : i + 1}
                  </button>
                  <div className="min-w-0 flex-1 pt-1.5">
                    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className={`text-lg font-extrabold leading-snug sm:text-xl ${done ? "text-sand-100 line-through decoration-orange-500 decoration-2" : "text-pine-900 dark:text-sand-100"}`}>{r.title}</span>
                      <span className={`text-xs font-extrabold ${done ? "text-orange-400" : "text-orange-700 dark:text-orange-300"}`}>{stageLabel(r.stage)}</span>
                      {isNext && !armed && (
                        <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-pine-950">
                          {pick(locale, "À toi", "Your move", "دورك")}
                        </span>
                      )}
                    </p>
                    <p className={`rf-small mt-1.5 max-w-2xl ${done ? "text-stone-300" : "text-slate-600 dark:text-slate-300"}`}>{r.description}</p>
                    {armed && (
                      <p className="rf-msg mt-3 text-sm font-extrabold text-orange-700 dark:text-orange-300" role="status">
                        {pick(locale, "Touche encore le bouton pour confirmer — bravo d'avance.", "Tap the button once more to confirm — well done in advance.", "المس الزر مرة أخرى للتأكيد — أحسنت مسبقاً.")}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {dashTab === "progress" && (
        <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
          <article>
            <h2 className="flex items-center gap-2 rf-h3 font-extrabold text-pine-900 dark:text-sand-100">
              <BarChart3 className="h-5 w-5 text-orange-500" aria-hidden />{t("dash.progress")}
            </h2>
            <div className="mt-7 space-y-6">
              {[
                { label: t("dsh.home.profile"), value: profilePct },
                { label: t("dsh.home.roadmap"), value: roadmapPct },
                { label: t("dsh.home.resources"), value: Math.min(100, resourcesDone * 25) },
                { label: pick(locale, "Soft skills (moyenne)", "Soft skills (average)", "المهارات الشخصية (المتوسط)"), value: Math.round(skills.reduce((a, s) => a + s.currentLevel, 0) / Math.max(1, skills.length)) },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-baseline justify-between text-sm font-extrabold text-slate-700 dark:text-slate-200">
                    <span>{row.label}</span>
                    <span className="font-display rf-num-md font-extrabold text-orange-600 dark:text-orange-400"><AnimatedNumber value={row.value} suffix="%" /></span>
                  </div>
                  <RateBar value={row.value} />
                </div>
              ))}
            </div>
          </article>
          <article>
            <h2 className="flex items-center gap-2 rf-h3 font-extrabold text-pine-900 dark:text-sand-100">
              <Heart className="h-5 w-5 text-orange-500" aria-hidden />
              {pick(locale, "Message de Rafi", "A word from Rafi", "كلمة من رافي")}
            </h2>
            <div className="mt-6 flex items-start gap-4">
              <img src={markImg} alt="" className="rf-peek h-16 w-16 shrink-0 object-contain" />
              <p className="rf-body rounded-[1.25rem] rounded-ss-md border border-orange-200 bg-orange-100 px-5 py-4 font-medium text-pine-900 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-50">
                {state.basicDone
                  ? pick(locale, `Tu avances bien ! Ton domaine le plus fort est ${fields[0]?.name ?? ""}. Continue ta roadmap, une étape à la fois.`, `You're doing well! Your strongest field is ${fields[0]?.name ?? ""}. Keep going with your roadmap, one step at a time.`, `أنت تتقدم جيداً! أقوى مجال لديك هو ${fields[0]?.name ?? ""}. واصل خريطة طريقك، خطوة بخطوة.`)
                  : t("dsh.home.fallback.next")}
              </p>
            </div>
            <TextAction className="mt-6" onClick={() => go("agent")}>{t("nav.agent")}</TextAction>
          </article>
        </div>
      )}

      {dashTab === "saved" && (
        <div>
          {state.savedFields.length === 0 ? (
            <div className="border-b border-slate-200 py-20 text-center dark:border-pine-700">
              <img src={markImg} alt="" className="rf-peek mx-auto h-20 w-20 object-contain" />
              <h2 className="mt-4 rf-h3 font-extrabold text-pine-900 dark:text-sand-100">
                {pick(locale, "Aucun favori pour l'instant", "No favorites yet", "لا مفضلات بعد")}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                {pick(locale, "Enregistre les domaines qui t'intéressent depuis ton résultat ou l'onglet Orientation.", "Save the fields that interest you from your result or the Orientation tab.", "احفظ المجالات التي تهمك من نتيجتك أو من تبويب التوجيه.")}
              </p>
              <PrimaryBtn className="mt-7" onClick={() => setDashTab("orientation")}>{t("dash.orientation")}</PrimaryBtn>
            </div>
          ) : (
            fields.filter((f) => state.savedFields.includes(f.id)).map((f, i) => (
              <article key={f.id} className="rf-rise rf-row border-b border-slate-200 dark:border-pine-700" style={{ "--d": `${i * 0.05}s` } as CSSProperties}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h2 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{f.name}</h2>
                  <span className="font-display rf-num-lg font-extrabold text-orange-600 dark:text-orange-400"><AnimatedNumber value={f.score} suffix="%" /></span>
                </div>
                <RateBar value={f.score} />
                <p className="rf-small mt-3 line-clamp-2 max-w-3xl text-slate-600 dark:text-slate-300">{f.explanation}</p>
                <button
                  type="button"
                  onClick={() => update({ savedFields: state.savedFields.filter((x) => x !== f.id) })}
                  className="mt-4 py-1 text-sm font-extrabold text-slate-500 transition-colors duration-200 hover:text-red-600 cursor-pointer"
                >
                  {pick(locale, "Retirer des favoris", "Remove from favorites", "إزالة من المفضلة")}
                </button>
              </article>
            ))
          )}
        </div>
      )}

      {dashTab === "settings" && (
        <SettingsTab ctx={ctx} />
      )}
      </div>
    </div>
  );
}

function SettingsTab({ ctx }: { ctx: AppCtx }) {
  const { t, locale, go, state, update } = ctx;
  const [name, setName] = useState(state.user?.name ?? "");
  const [saved, setSaved] = useState(false);
  const [phase, setPhase] = useState<SubmitPhase>("idle");
  const langPill = useSlidingPill(locale);
  const reset = useMutation({
    mutationFn: () => api.resetState({}),
    onSuccess: () => { update({ ...DEFAULT_STATE, locale: state.locale, theme: state.theme }); go("home"); },
  });
  return (
    <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
      <article>
        <h2 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{pick(locale, "Profil", "Profile", "الملف الشخصي")}</h2>
        <form
          className="mt-7 space-y-7"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && state.user && phase === "idle") {
              setPhase("loading");
              window.setTimeout(() => {
                update({ user: { ...state.user!, name: name.trim() } });
                setSaved(true);
                setPhase("success");
                window.setTimeout(() => setPhase("idle"), 1600);
              }, 500);
            }
          }}
        >
          <div>
            <label htmlFor="set-name" className={labelCls}>{t("auth.register.name")}</label>
            <input id="set-name" className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
          </div>
          <div>
            <label htmlFor="set-email" className={labelCls}>{t("auth.register.email")}</label>
            <input id="set-email" className={`${inputCls} opacity-75`} value={state.user?.email ?? ""} disabled />
          </div>
          <SubmitButton phase={phase}>{pick(locale, "Enregistrer", "Save", "حفظ")}</SubmitButton>
          {saved && <p role="status" className="text-sm font-semibold text-pine-600 dark:text-sage-400">{pick(locale, "Profil mis à jour.", "Profile updated.", "تم تحديث الملف الشخصي.")}</p>}
        </form>
      </article>
      <article>
        <h2 className="rf-h3 font-extrabold text-pine-900 dark:text-sand-100">{t("dash.settings")}</h2>
        <div className="mt-7 space-y-8">
          <div>
            <p className="mb-3 text-sm font-extrabold text-pine-900 dark:text-sand-100">{t("lang.choose")}</p>
            <div ref={langPill.ref} className="rf-pill-track flex w-fit gap-1 rounded-full bg-sand-200/70 p-1 dark:bg-pine-800">
              <span className="rf-pill bg-pine-900 dark:bg-orange-500" style={langPill.style} aria-hidden />
              {([["fr", "Français"], ["en", "English"], ["ar", "العربية"]] as [Locale, string][]).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  data-pill={code}
                  aria-pressed={locale === code}
                  onClick={() => update({ locale: code })}
                  className={`rounded-full px-4 py-2 text-sm font-bold cursor-pointer ${locale === code ? "text-sand-100 dark:text-pine-950" : "text-slate-700 hover:text-orange-700 dark:text-slate-200 dark:hover:text-orange-300"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm font-extrabold text-pine-900 dark:text-sand-100">{pick(locale, "Thème", "Theme", "المظهر")}</p>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors duration-200 ${state.theme === "light" ? "text-orange-700 dark:text-orange-300" : "text-slate-500 dark:text-slate-400"}`}>
                <Sun className="h-4 w-4" aria-hidden />{t("theme.light")}
              </span>
              <ThemeSwitch ctx={ctx} />
              <span className={`inline-flex items-center gap-1.5 text-sm font-bold transition-colors duration-200 ${state.theme === "dark" ? "text-orange-700 dark:text-orange-300" : "text-slate-500 dark:text-slate-400"}`}>
                <Moon className="h-4 w-4" aria-hidden />{t("theme.dark")}
              </span>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-7 dark:border-pine-700">
            <div className="flex flex-wrap items-center gap-5">
              <SecondaryBtn onClick={() => { update({ user: null }); go("home"); }}>
                {pick(locale, "Se déconnecter", "Log out", "تسجيل الخروج")}
              </SecondaryBtn>
              <button
                type="button"
                disabled={reset.isPending}
                onClick={() => reset.mutate()}
                className="py-2 text-sm font-extrabold text-red-700 transition-colors duration-200 hover:text-red-500 disabled:opacity-60 dark:text-red-300 cursor-pointer"
              >
                {pick(locale, "Réinitialiser la démo", "Reset the demo", "إعادة تعيين النسخة التجريبية")}
              </button>
            </div>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {pick(locale, "Mode démo : tes données vivent dans cet espace Muse, pas sur le backend Laravel local.", "Demo mode: your data lives in this Muse space, not on the local Laravel backend.", "الوضع التجريبي: بياناتك محفوظة في هذا الفضاء، وليس على خادم Laravel المحلي.")}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}

/** Floating action button: Rafi speed-dial. */
function RafiFab({ ctx, route }: { ctx: AppCtx; route: Route }) {
  const { t, locale, go, state } = ctx;
  const [open, setOpen] = useState(false);
  if (["agent", "assessment", "advanced", "login", "register"].includes(route)) return null;
  const items: { icon: LucideIcon; label: string; action: () => void }[] = [
    { icon: Bot, label: t("nav.agent"), action: () => go("agent") },
    {
      icon: ClipboardCheck,
      label: pick(locale, "Mon évaluation", "My assessment", "تقييمي"),
      action: () => go(state.user ? "assessment" : "register"),
    },
    state.user
      ? { icon: Home, label: t("dash.space"), action: () => go("dashboard") }
      : { icon: Sparkles, label: t("nav.start"), action: () => go("register") },
  ];
  return (
    <div data-open={open} className="rf-fab fixed bottom-safe-offset-6 end-5 z-50 flex flex-col items-end gap-3">
      {open && items.map((item, i) => (
        <div key={item.label} className="rf-fab-item flex items-center gap-2.5" style={{ "--d": `${i * 0.04}s` } as CSSProperties}>
          <span className="rounded-full bg-pine-900/95 px-3 py-1.5 text-xs font-bold text-sand-100 shadow-[var(--rf-shadow-float)] dark:bg-sand-100 dark:text-pine-950">
            {item.label}
          </span>
          <button
            type="button"
            aria-label={item.label}
            onClick={() => { setOpen(false); item.action(); }}
            className="rf-press flex h-12 w-12 items-center justify-center rounded-full border border-orange-200 bg-sand-50 text-orange-700 hover:bg-orange-50 dark:border-pine-600 dark:bg-pine-800 dark:text-orange-300 cursor-pointer"
          >
            <item.icon className="h-5 w-5" aria-hidden />
          </button>
        </div>
      ))}
      <button
        type="button"
        data-open={open}
        aria-expanded={open}
        aria-label={pick(locale, "Actions rapides avec Rafi", "Quick actions with Rafi", "إجراءات سريعة مع رافي")}
        onClick={() => setOpen((v) => !v)}
        className="rf-fab-main relative flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-pine-900 shadow-[var(--rf-shadow-float)] ring-4 ring-sand-100 dark:bg-pine-800 dark:ring-pine-600 cursor-pointer"
      >
        <Mascot key={String(open)} size={56} mood={open ? "happy" : "idle"} />
        <span className={`absolute -end-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-pine-950 transition-transform duration-200 ${open ? "rotate-45" : ""}`} aria-hidden>
          <Plus className="h-4 w-4" strokeWidth={3} />
        </span>
      </button>
    </div>
  );
}

/* ── Skeleton loading ──────────────────────────────────────────────────
   Layout-shaped placeholders shown ONLY while real content loads:
   the initial demo-state fetch (hero-shaped shell below) and Rafi's
   reply pending (chat bubble). Shapes match the real layout's
   dimensions so nothing shifts when content lands; colors come from
   the theme tokens, so skeletons adapt to light/dark instantly. */

function Skel({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`rf-skeleton block ${className}`} />;
}

function HomeSkeleton({ locale }: { locale: Locale }) {
  return (
    <div
      role="status"
      aria-label={pick(locale, "Chargement de Rafi9i…", "Loading Rafi9i…", "جارٍ تحميل رفيقي…")}
      className="rf-shell pb-24 pt-14 sm:pt-20"
    >
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Skel className="rf-skel-line w-40" />
          <Skel className="mt-7 h-14 w-11/12 sm:h-16" />
          <Skel className="mt-3 h-14 w-3/4 sm:h-16" />
          <Skel className="mt-3 h-14 w-1/2 sm:h-16" />
          <Skel className="rf-skel-line mt-8 w-full max-w-md" />
          <Skel className="rf-skel-line mt-3 w-4/5 max-w-md" />
          <div className="mt-10 flex flex-wrap gap-4">
            <Skel className="rf-skel-pill h-14 w-64" />
            <Skel className="rf-skel-pill h-14 w-44" />
          </div>
          <div className="mt-10 flex gap-6 border-t border-slate-200 pt-6 dark:border-pine-700">
            <Skel className="rf-skel-line w-32" />
            <Skel className="rf-skel-line w-40" />
          </div>
        </div>
        <div>
          <Skel className="rf-skel-circle mx-auto h-64 w-64 sm:h-80 sm:w-80" />
          <Skel className="rf-skel-line mx-auto mt-8 w-48" />
          <div className="mt-8 space-y-1 border-t border-slate-200 pt-4 dark:border-pine-700">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <Skel className="rf-skel-line w-44" />
                <Skel className="rf-skel-line w-12" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-20 border-y border-slate-200 py-6 dark:border-pine-700">
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          {[0, 1, 2, 3, 4, 5].map((i) => <Skel key={i} className="rf-skel-line w-24" />)}
        </div>
      </div>
      <div className="mt-16 grid gap-12 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border-t-2 border-slate-200 pt-7 dark:border-pine-700">
            <Skel className="rf-skel-line w-16" />
            <Skel className="mt-5 h-7 w-4/5" />
            <Skel className="rf-skel-line mt-4 w-full" />
            <Skel className="rf-skel-line mt-3 w-3/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton gate for pages reached right after a state save starts
 *  (assessment finish → results, login → dashboard): shows only if
 *  the save is still in flight when the page mounts, and lifts the
 *  moment it lands. Later saves on the same page never re-trigger it. */
function useSavingSkeleton(ctx: AppCtx) {
  const [show, setShow] = useState(ctx.saving);
  useEffect(() => { if (!ctx.saving) setShow(false); }, [ctx.saving]);
  return show;
}

function ResultsSkeleton({ locale }: { locale: Locale }) {
  return (
    <div role="status" aria-label={pick(locale, "Calcul de tes résultats…", "Computing your results…", "جارٍ حساب نتائجك…")} className="rf-shell rf-pagepad">
      <div className="grid items-end gap-6 sm:grid-cols-[6rem_1fr] lg:gap-12">
        <Skel className="rf-skel-circle h-24 w-24" />
        <div>
          <Skel className="rf-skel-line w-40" />
          <Skel className="mt-4 h-12 w-4/5" />
          <Skel className="rf-skel-line mt-4 w-3/5" />
        </div>
      </div>
      <div className="rf-panel mt-14 bg-[var(--rf-panel)]">
        <Skel className="rf-skel-pill h-7 w-36" />
        <div className="mt-6 flex items-start justify-between gap-4">
          <Skel className="h-8 w-2/5" />
          <Skel className="h-14 w-28" />
        </div>
        <Skel className="rf-skel-pill mt-6 h-1.5 w-full" />
        <Skel className="rf-skel-line mt-6 w-full" />
        <Skel className="rf-skel-line mt-3 w-4/5" />
        <div className="mt-8 grid gap-x-12 gap-y-6 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i}>
              <Skel className="rf-skel-line w-32" />
              <Skel className="rf-skel-line mt-4 w-full" />
              <Skel className="rf-skel-line mt-3 w-3/4" />
            </div>
          ))}
        </div>
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="border-b border-slate-200 py-12 dark:border-pine-700">
          <div className="flex items-start justify-between gap-4">
            <Skel className="h-8 w-1/3" />
            <Skel className="h-14 w-28" />
          </div>
          <Skel className="rf-skel-pill mt-6 h-1.5 w-full" />
          <Skel className="rf-skel-line mt-6 w-4/5" />
        </div>
      ))}
    </div>
  );
}

function DashboardSkeleton({ locale }: { locale: Locale }) {
  return (
    <div role="status" aria-label={pick(locale, "Chargement de ton espace…", "Loading your space…", "جارٍ تحميل فضائك…")} className="rf-shell rf-pagepad">
      <Skel className="rf-skel-line w-40" />
      <Skel className="mt-4 h-12 w-3/5" />
      <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-b border-slate-200 pb-3 dark:border-pine-700">
        {[0, 1, 2, 3, 4].map((i) => <Skel key={i} className="rf-skel-line w-24" />)}
      </div>
      <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border-t-2 border-slate-200 pt-5 dark:border-pine-700">
            <Skel className="rf-skel-line w-32" />
            <Skel className="mt-4 h-12 w-24" />
            <Skel className="rf-skel-line mt-3 w-40" />
          </div>
        ))}
      </div>
      <div className="mt-14 space-y-1 border-t border-slate-200 pt-4 dark:border-pine-700">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-4">
            <Skel className="rf-skel-line w-56" />
            <Skel className="h-8 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── App root ────────────────────────────────────────────────────────── */

type WipePhase = "cover" | "hold" | "reveal";

export function App() {
  const [route, setRoute] = useState<Route>("home");
  const [dashTab, setDashTab] = useState<DashTab>("home");
  const [wipe, setWipe] = useState<{ label: string; phase: WipePhase } | null>(null);
  const [state, setState] = useState<DemoState>(() => {
    try {
      const locale = (localStorage.getItem("rafi_locale") as Locale) || "fr";
      const theme = localStorage.getItem("rafi_theme") === "dark"
        || (!localStorage.getItem("rafi_theme") && window.matchMedia("(prefers-color-scheme: dark)").matches)
        ? "dark" : "light";
      return { ...DEFAULT_STATE, locale: ["fr", "en", "ar"].includes(locale) ? locale : "fr", theme };
    } catch {
      return DEFAULT_STATE;
    }
  });
  const loadedRef = useRef(false);
  const routeRef = useRef(route);
  routeRef.current = route;
  const localeRef = useRef(state.locale);
  localeRef.current = state.locale;
  const wipeTimers = useRef<number[]>([]);
  const mainRef = useRef<HTMLElement>(null);

  const stored = useQuery({ queryKey: ["rafi9i-state"], queryFn: () => api.getState({}) });
  useEffect(() => {
    if (stored.data && !loadedRef.current) {
      loadedRef.current = true;
      if (stored.data.state) {
        setState((prev) => ({ ...DEFAULT_STATE, ...(stored.data.state as Partial<DemoState>), locale: prev.locale, theme: prev.theme }));
      }
    }
  }, [stored.data]);

  const save = useMutation({ mutationFn: (s: DemoState) => api.saveState({ state: s as unknown as Record<string, unknown> }) });
  const saveRef = useRef(save.mutate);
  saveRef.current = save.mutate;

  const update = useCallback((patch: Partial<DemoState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem("rafi_locale", next.locale);
        localStorage.setItem("rafi_theme", next.theme);
      } catch { /* private mode */ }
      if (loadedRef.current) saveRef.current(next);
      return next;
    });
  }, []);

  useEffect(() => () => { wipeTimers.current.forEach((id) => window.clearTimeout(id)); }, []);

  // Smooth theme cross-fade: every surface/border/glyph transitions
  // together for ~350ms, then the class lifts so normal motion
  // timings are untouched. Skipped on first paint and reduced-motion.
  const firstThemeRef = useRef(true);
  useEffect(() => {
    if (firstThemeRef.current) { firstThemeRef.current = false; return; }
    if (prefersReducedMotion()) return;
    const el = document.documentElement;
    el.classList.add("rf-theming");
    const id = window.setTimeout(() => el.classList.remove("rf-theming"), 360);
    return () => { window.clearTimeout(id); el.classList.remove("rf-theming"); };
  }, [state.theme]);

  const go = useCallback((r: Route, tab?: DashTab, opts?: { fromDrawer?: boolean; noScroll?: boolean }) => {
    if (tab) setDashTab(tab);
    const swap = () => {
      setRoute(r);
      instantScrollToTop(mainRef.current);
    };
    if (r === routeRef.current) {
      if (!opts?.noScroll) smoothScrollToTop(mainRef.current);
      return;
    }
    if (prefersReducedMotion()) { swap(); return; }
    wipeTimers.current.forEach((id) => window.clearTimeout(id));
    wipeTimers.current = [];
    const label = routeLabel(makeT(localeRef.current), localeRef.current, r);
    const later = (ms: number, fn: () => void) => {
      wipeTimers.current.push(window.setTimeout(fn, ms));
    };
    if (opts?.fromDrawer) {
      // The drawer is already ink: the chapter card appears seamlessly
      // in its place, holds the destination name, then lifts away.
      setWipe({ label, phase: "hold" });
      swap();
      later(340, () => setWipe({ label, phase: "reveal" }));
      later(820, () => setWipe(null));
    } else {
      setWipe({ label, phase: "cover" });
      later(280, () => { swap(); setWipe({ label, phase: "hold" }); });
      later(440, () => setWipe({ label, phase: "reveal" }));
      later(920, () => setWipe(null));
    }
    later(60, () => mainRef.current?.focus({ preventScroll: true }));
  }, []);

  const ctx: AppCtx = useMemo(() => ({
    t: makeT(state.locale),
    locale: state.locale,
    dir: state.locale === "ar" ? "rtl" : "ltr",
    state,
    update,
    go,
    dashTab,
    setDashTab,
    saving: save.isPending,
  }), [state, update, go, dashTab, save.isPending]);

  return (
    <div dir={ctx.dir} lang={state.locale} className={`${state.theme === "dark" ? "dark" : ""} flex min-h-screen flex-col overflow-x-clip bg-[var(--bg)] text-[var(--text)]`}>
      <Navigation ctx={ctx} route={route} />
      <main ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        {stored.isLoading ? (
          <HomeSkeleton locale={state.locale} />
        ) : (
        <div key={route} className="rf-page">
        {route === "home" && <HomePage ctx={ctx} />}
        {route === "orientation" && <OrientationPage ctx={ctx} />}
        {route === "soft" && <SoftSkillsPage ctx={ctx} />}
        {route === "resources" && <ResourcesPage ctx={ctx} />}
        {route === "pricing" && <PricingPage ctx={ctx} />}
        {route === "about" && <AboutPage ctx={ctx} />}
        {route === "agent" && <AgentPage ctx={ctx} />}
        {route === "login" && <LoginPage ctx={ctx} />}
        {route === "register" && <RegisterPage ctx={ctx} />}
        {route === "assessment" && <AssessmentPage ctx={ctx} />}
        {route === "advanced" && <AssessmentPage ctx={ctx} advanced />}
        {route === "results" && <ResultsPage ctx={ctx} />}
        {route === "dashboard" && <DashboardPage ctx={ctx} />}
        {route === "privacy" && <LegalPage ctx={ctx} kind="privacy" />}
        {route === "terms" && <LegalPage ctx={ctx} kind="terms" />}
        </div>
        )}
      </main>
      {!stored.isLoading && <Footer ctx={ctx} />}
      {!stored.isLoading && <RafiFab ctx={ctx} route={route} />}
      {wipe && (
        <>
          <div className="rf-wipe rf-wipe-orange" data-phase={wipe.phase} aria-hidden />
          <div className="rf-wipe rf-wipe-ink" data-phase={wipe.phase} aria-hidden>
            <div className="rf-wipe-label flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
              <span className="rf-cover-mark">
                <img src={markImg} alt="" className="h-20 w-20 object-contain" />
              </span>
              <p className="font-display rf-display font-extrabold text-sand-100">
                {wipe.label}
                <span className="text-orange-500">.</span>
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
