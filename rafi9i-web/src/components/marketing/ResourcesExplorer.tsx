/**
 * Rafi9i — Public resources explorer (space ResourcesPage).
 * Tilted fan of three type sheets (straightens when chosen), All pill +
 * expanding search, expand-in-place ruled rows with tilt tags.
 * Filters the static demo resources.
 */
"use client";

import { useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Bookmark, ChevronDown, Clock, Headphones, Lock, Search, X } from "lucide-react";
import type { PublicResourceType } from "@/components/shared/ResourceCard";
import RafiLogo from "@/components/ui/RafiLogo";
import { RF } from "@/components/design/space";
import { getPublicResources } from "@/lib/demo-content";
import { useI18n } from "@/lib/i18n";

type Filter = "all" | PublicResourceType;

export default function ResourcesExplorer() {
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const fan: { value: PublicResourceType; label: string; icon: typeof BookOpen }[] = [
    { value: "cours", label: t("resources.courses"), icon: BookOpen },
    { value: "podcast", label: t("resources.podcasts"), icon: Headphones },
    { value: "ebook", label: t("resources.ebooks"), icon: Bookmark },
  ];
  const typeLabel = (type: PublicResourceType) =>
    fan.find((f) => f.value === type)?.label ?? type;
  const resources = useMemo(() => getPublicResources(locale), [locale]);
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
              className={`w-[31%] max-w-60 rounded-[1.25rem] border p-4 text-start transition-[transform,background-color,color,border-color] duration-[380ms] [transform-origin:50%_115%] motion-reduce:transition-none sm:p-6 ${
                active
                  ? "border-[#111613] bg-[#111613] text-[#f5f6f3] [transform:rotate(0deg)_translateY(-10px)] dark:border-orange-500 dark:bg-orange-500 dark:text-[#111613]"
                  : `${RF.hairline} bg-card text-foreground [transform:rotate(var(--tilt))_translateY(var(--lift))] hover:border-orange-300 hover:[transform:rotate(0deg)_translateY(-8px)] active:[transform:rotate(0deg)_translateY(-4px)_scale(0.98)]`
              }`}
            >
              <f.icon
                className={`h-6 w-6 ${
                  active ? "text-orange-400 dark:text-[#111613]" : "text-orange-600 dark:text-orange-400"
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
          className={`qe-press min-h-11 rounded-full px-5 py-2.5 text-sm font-extrabold transition-colors duration-200 ${
            filter === "all"
              ? "bg-[#111613] text-[#f5f6f3] dark:bg-orange-500 dark:text-[#111613]"
              : `border ${RF.hairline} text-foreground/80 hover:border-orange-400 hover:text-orange-700 dark:hover:text-orange-300`
          }`}
        >
          {t("resources.all")}
        </button>
        <div
          data-open={searchOpen}
          className={`flex h-11 items-center overflow-hidden rounded-full border transition-[width,background-color,border-color] duration-300 ${
            searchOpen
              ? "w-full border-orange-400 bg-card sm:w-80"
              : `w-11 ${RF.hairline} bg-card hover:border-orange-300`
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
                requestAnimationFrame(() => searchRef.current?.focus());
              }
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-orange-600 dark:hover:text-orange-300"
          >
            {searchOpen ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Search className="h-5 w-5" aria-hidden />
            )}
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
            className={`min-w-0 flex-1 bg-transparent pe-4 text-sm font-medium text-foreground outline-none transition-opacity duration-200 placeholder:text-muted-foreground ${
              searchOpen ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
        {needle && (
          <span
            className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 dark:bg-orange-950/60 dark:text-orange-200"
            role="status"
          >
            {visible.length}{" "}
            {pick(visible.length > 1 ? "résultats" : "résultat", visible.length === 1 ? "result" : "results", "نتيجة")}
          </span>
        )}
      </div>

      {visible.length > 0 ? (
        <ul className={`mt-10 border-t ${RF.hairline}`} aria-live="polite">
          {visible.map((resource) => {
            const isOpen = expanded === resource.title;
            const locked = resource.access !== "free";
            return (
              <li key={resource.title} data-open={isOpen} className={`group border-b ${RF.hairline}`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : resource.title)}
                  className="flex w-full items-center gap-4 py-6 text-start sm:gap-6"
                >
                  <span className="shrink-0 -rotate-[2.5deg] rounded-full bg-orange-100 px-3 py-1.5 text-xs font-extrabold text-orange-800 transition-transform duration-300 group-hover:rotate-0 dark:bg-orange-950/60 dark:text-orange-200">
                    {typeLabel(resource.type)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-snug text-foreground sm:text-xl">
                      {resource.title}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted-foreground">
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
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-orange-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                <div
                  className="grid transition-[grid-template-rows] duration-[340ms]"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="pb-7">
                      <div className="grid items-start gap-x-12 gap-y-5 lg:grid-cols-[1fr_auto]">
                        <p className={`${RF.body} max-w-2xl text-muted-foreground`}>
                          {resource.description}
                        </p>
                        {locked ? (
                          <Link href="/pricing" className={`${RF.btnStd} ${RF.btnOutline} shrink-0`}>
                            {pick("Débloquer avec Premium", "Unlock with Premium", "افتح مع Premium")}
                            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                          </Link>
                        ) : (
                          <span className={`${RF.btnStd} ${RF.btnOrange} shrink-0`}>
                            {t("pub.price.free")}
                            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
                          </span>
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
        <div className={`mt-14 border-t ${RF.hairline} py-16 text-center`}>
          <span className="mx-auto block w-fit" aria-hidden>
            <RafiLogo iconOnly size={80} className="h-20 w-20 object-contain" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-foreground">{t("resources.empty")}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {t("resources.emptyBody")}
          </p>
        </div>
      )}

      <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted-foreground">
        {t("resources.disclaimer")}
      </p>
    </div>
  );
}
