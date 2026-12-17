/**
 * Rafi9i — Public resources explorer (space ResourcesPage).
 * Tilted fan of three type sheets (straightens when chosen), All pill +
 * expanding search, expand-in-place ruled rows with tilt tags.
 * Filters the public resources.
 */
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Bookmark, ChevronDown, Clock, Headphones, Lock, Search, X } from "lucide-react";
import type { PublicResourceType } from "@/components/shared/ResourceCard";
import RafiLogo from "@/components/ui/RafiLogo";
import { RF } from "@/components/design/space";
import { getPublicResources } from "@/lib/demo-content";
import { useI18n } from "@/lib/i18n";
import { usePremium } from "@/lib/premium";
import { SpaceMotionStyles } from "@/components/marketing/space-motion";

type Filter = "all" | PublicResourceType;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Space RateBar: fill grows from 0 on mount (sand-200 / pine-700 track). */
function RateBar({ value }: { value: number }) {
  const [width, setWidth] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    const raf = requestAnimationFrame(() => setWidth(value));
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div
      className="qe-progress mt-2.5 h-1.5 rounded-full bg-[#d8ded0] dark:bg-[#4f6049]"
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="qe-progress-fill" style={{ width: `${Math.min(100, Math.max(0, width))}%` }} />
    </div>
  );
}

export default function ResourcesExplorer() {
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [progressById, setProgressById] = useState<Record<string, number>>({});
  const { isPremium } = usePremium();
  const searchRef = useRef<HTMLInputElement>(null);

  const fan: { value: PublicResourceType; label: string; icon: typeof BookOpen }[] = [
    { value: "cours", label: t("resources.courses"), icon: BookOpen },
    { value: "podcast", label: t("resources.podcasts"), icon: Headphones },
    { value: "ebook", label: t("resources.ebooks"), icon: Bookmark },
  ];
  const typeLabel = (type: PublicResourceType) =>
    type === "cours"
      ? t("resources.courseLabel")
      : type === "podcast"
        ? t("resources.podcastLabel")
        : t("resources.ebookLabel");
  const resources = useMemo(() => getPublicResources(locale).map((r, i) => ({ ...r, id: `pub-res-${i}` })), [locale]);
  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      resources.filter(
        (r) =>
          (filter === "all" || r.type === filter) &&
          (!needle || `${r.title} ${r.description} ${r.topic}`.toLowerCase().includes(needle)),
      ),
    [filter, needle, resources],
  );
  const pick = (fr: string, en: string, ar: string) =>
    locale === "ar" ? ar : locale === "en" ? en : fr;

  return (
    <div>
      <SpaceMotionStyles />
      <div
        className="flex items-stretch justify-center gap-3 px-1 pb-4 pt-3 sm:gap-6"
        role="group"
        aria-label={t("resources.filterLabel")}
      >
        {fan.map((f, i) => {
          const active = filter === f.value;
          const count = resources.filter((r) => r.type === f.value).length;
          return (
            <button
              key={f.value}
              type="button"
              data-active={active}
              aria-pressed={active}
              onClick={() => setFilter(active ? "all" : f.value)}
              style={
                {
                  "--tilt": `${(i - 1) * 5}deg`,
                  "--lift": `${Math.abs(i - 1) * 10}px`,
                } as CSSProperties
              }
              className={`hrp-fan-card w-[31%] max-w-60 cursor-pointer rounded-[1.25rem] border p-4 text-start sm:p-6 ${
                active
                  ? "border-[#111613] bg-[#111613] text-[#f5f6f3] dark:border-orange-500 dark:bg-orange-500 dark:text-[#0e130f]"
                  : "border-[#bcc7ae] bg-white text-foreground hover:border-orange-300 dark:border-[#4f6049] dark:bg-[#1d271e]"
              }`}
            >
              <f.icon
                className={`h-6 w-6 ${
                  active ? "text-orange-400 dark:text-[#0e130f]" : "text-orange-600 dark:text-orange-400"
                }`}
                aria-hidden
              />
              <span className={`${RF.numLg} mt-4 block`}>{count}</span>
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
          className={`qe-press min-h-11 cursor-pointer rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors duration-200 ${
            filter === "all"
              ? "bg-[#111613] text-[#f5f6f3] dark:bg-orange-500 dark:text-[#0e130f]"
              : "border border-[#7d8a72] text-[#333b31] hover:border-orange-400 hover:text-orange-700 dark:border-[#4f6049] dark:text-[#dde1d8] dark:hover:text-orange-300"
          }`}
        >
          {t("resources.all")}
        </button>
        <div
          data-open={searchOpen}
          className={`flex h-11 items-center overflow-hidden rounded-full border transition-[width,background-color,border-color] duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] ${
            searchOpen
              ? "w-full border-orange-400 bg-white dark:bg-[#263126] sm:w-80"
              : "w-11 border-[#d8ded0] bg-[#d8ded0]/70 hover:border-orange-300 dark:border-[#4f6049] dark:bg-[#263126]"
          }`}
        >
          <button
            type="button"
            aria-label={pick("Rechercher une ressource", "Search resources", "ابحث في الموارد")}
            aria-expanded={searchOpen}
            onClick={() => {
              if (searchOpen) {
                setQuery("");
                setSearchOpen(false);
              } else {
                setSearchOpen(true);
                requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
              }
            }}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-[#414c3d] transition-colors hover:text-orange-600 dark:text-[#c9d2c0] dark:hover:text-orange-300"
          >
            <span className="hrp-xfade h-5 w-5" aria-hidden>
              <Search data-show={!searchOpen} className="h-full w-full" />
              <X data-show={searchOpen} className="h-full w-full" />
            </span>
          </button>
          <input
            ref={searchRef}
            type="search"
            value={query}
            tabIndex={searchOpen ? 0 : -1}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setQuery("");
                setSearchOpen(false);
              }
            }}
            aria-label={pick("Rechercher une ressource", "Search resources", "ابحث في الموارد")}
            placeholder={pick("CPGE, oral, organisation…", "CPGE, speaking, planning…", "CPGE، التحدث، التنظيم…")}
            className={`min-w-0 flex-1 bg-transparent pe-4 text-sm font-medium text-[#141914] outline-none dark:text-[#eef1ea] [transition:opacity_.18s_ease_.08s] placeholder:text-[#5b6654] dark:placeholder:text-[#a9b59e] ${
              searchOpen ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
        {needle && (
          <span
            className="hrp-pop rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200"
            role="status"
          >
            {visible.length}{" "}
            {pick(visible.length > 1 ? "résultats" : "résultat", visible.length === 1 ? "result" : "results", "نتيجة")}
          </span>
        )}
      </div>

      {visible.length > 0 ? (
        <ul key={`${filter}-${needle}`} className="mt-10 border-t border-[#bcc7ae] dark:border-[#4f6049]" aria-live="polite">
          {visible.map((resource, i) => {
            const isOpen = expanded === resource.id;
            const locked = resource.access !== "free" && !isPremium;
            const progress = progressById[resource.id] ?? 0;
            return (
              <li key={resource.id} data-open={isOpen} className="group qe-rise border-b border-[#bcc7ae] dark:border-[#4f6049]" style={{ "--d": `${(i % 6) * 0.04}s` } as CSSProperties}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : resource.id)}
                  className="flex w-full cursor-pointer items-center gap-4 py-6 text-start sm:gap-6"
                >
                  <span className="hrp-tilt-tag shrink-0 rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200">
                    {typeLabel(resource.type)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-snug text-foreground sm:text-xl">
                      {resource.title}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#5b6654] dark:text-[#a9b59e]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {resource.duration}
                      </span>
                      <span>{resource.topic}</span>
                      {locked && (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-3 w-3" aria-hidden />
                          Premium
                        </span>
                      )}
                      {progress > 0 && (
                        <span className="font-extrabold text-orange-700 dark:text-orange-300">{progress}%</span>
                      )}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-orange-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                <div className="hrp-expand" data-open={isOpen}>
                  <div>
                    <div className="hrp-expand-inner pb-7">
                      <div className="grid items-start gap-x-12 gap-y-5 lg:grid-cols-[1fr_auto]">
                        <div className="min-w-0 max-w-2xl">
                          <p className={`${RF.body} text-[#414c3d] dark:text-[#c9d2c0]`}>
                            {resource.description}
                          </p>
                          {progress > 0 && (
                            <div className="max-w-xs"><RateBar value={progress} /></div>
                          )}
                        </div>
                        {locked ? (
                          <Link
                            href="/pricing"
                            className={`${RF.btnStd} hrp-btn shrink-0 border border-[#7d8a72] text-foreground hover:border-orange-400 dark:border-[#4f6049]`}
                          >
                            {pick("Débloquer avec Premium", "Unlock with Premium", "افتح مع Premium")}
                            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            key={progress}
                            onClick={() =>
                              setProgressById((prev) => ({
                                ...prev,
                                [resource.id]: progress >= 100 ? 0 : Math.min(100, progress + 25),
                              }))
                            }
                            className={`${RF.btnStd} ${RF.btnOrange} hrp-btn shrink-0 cursor-pointer text-[#0b0f0d] dark:text-[#0e130f] ${progress > 0 && progress < 100 ? "hrp-saved-pulse" : ""}`}
                          >
                            {progress >= 100
                              ? pick("Terminé — recommencer", "Done — restart", "انتهى — أعد البدء")
                              : progress > 0
                                ? `${pick("Continuer", "Continue", "تابع")} · ${progress}%`
                                : pick("Commencer", "Start", "ابدأ")}
                            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-14 border-t border-[#bcc7ae] py-16 text-center dark:border-[#4f6049]">
          <span className="hrp-peek mx-auto block w-fit" aria-hidden>
            <RafiLogo iconOnly size={80} className="h-20 w-20 object-contain" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-foreground">{t("resources.empty")}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#414c3d] dark:text-[#a9b59e]">
            {t("resources.emptyBody")}
          </p>
        </div>
      )}

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-[#5b6654] dark:text-[#a9b59e]">
        {t("resources.disclaimer")}
      </p>
    </div>
  );
}
