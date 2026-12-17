/**
 * Rafi9i — Public resources explorer.
 * Tilted fan filter (straightens when chosen), expanding search, and
 * expand-in-place ruled rows. Filters the static demo resources.
 */
"use client";

import { useMemo, useRef, useState } from "react";
import { PackageOpen, Search, X } from "lucide-react";
import type { PublicResourceType } from "@/components/shared/ResourceCard";
import EmptyState from "@/components/shared/EmptyState";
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

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: t("resources.all") },
    { value: "cours", label: t("resources.courses") },
    { value: "podcast", label: t("resources.podcasts") },
    { value: "ebook", label: t("resources.ebooks") },
  ];
  const resources = useMemo(() => getPublicResources(locale), [locale]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter(
      (r) =>
        (filter === "all" || r.type === filter) &&
        (!q || `${r.title} ${r.description} ${r.topic}`.toLowerCase().includes(q))
    );
  }, [filter, query, resources]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        {/* Tilted fan filter */}
        <div role="group" aria-label={t("resources.filterLabel")} className="flex flex-wrap items-center">
          {filters.map((f, i) => {
            const active = filter === f.value;
            const count = f.value === "all" ? resources.length : resources.filter((r) => r.type === f.value).length;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={active}
                style={{ transform: active ? "rotate(0deg) translateY(-2px)" : `rotate(${(i - 1.5) * 3}deg)`, zIndex: active ? 2 : 1 }}
                className={`qe-press -ms-2 min-h-11 rounded-full border px-5 py-2.5 text-sm font-bold first:ms-0 ${
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-[var(--qe-hairline)] bg-card text-muted-foreground hover:border-orange-500 hover:text-foreground"
                }`}
              >
                {f.label}
                <span className="qe-numeral ms-1.5 text-xs opacity-70" aria-hidden>{count}</span>
              </button>
            );
          })}
        </div>

        {/* Expanding search */}
        <div className="ms-auto flex items-center">
          {searchOpen ? (
            <span className="flex items-center gap-2 rounded-full border border-[var(--qe-hairline)] px-4 py-1">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") { setQuery(""); setSearchOpen(false); }
                }}
                placeholder={t("resources.all")}
                aria-label={t("resources.filterLabel")}
                className="min-h-11 w-40 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:w-56"
              />
              <button
                type="button"
                aria-label={locale === "ar" ? "إغلاق" : locale === "en" ? "Close" : "Fermer"}
                onClick={() => { setQuery(""); setSearchOpen(false); }}
                className="qe-press flex h-9 w-9 items-center justify-center rounded-full hover:text-orange-600"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </span>
          ) : (
            <button
              type="button"
              aria-label={t("resources.filterLabel")}
              onClick={() => { setSearchOpen(true); requestAnimationFrame(() => searchRef.current?.focus()); }}
              className="qe-press flex h-11 w-11 items-center justify-center rounded-full border border-[var(--qe-hairline)] hover:border-orange-500"
            >
              <Search className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="mt-10" aria-live="polite">
          {visible.map((resource, i) => {
            const isOpen = expanded === resource.title;
            return (
              <li key={resource.title} className="border-b border-[var(--qe-hairline)]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : resource.title)}
                  className="qe-press grid w-full items-baseline gap-3 py-5 text-start sm:grid-cols-[4rem_1fr_auto] sm:gap-6"
                >
                  <span className="qe-numeral text-sm text-orange-600 dark:text-orange-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-display text-xl font-bold text-foreground sm:text-2xl">{resource.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {resource.topic} · {resource.duration}
                    </span>
                  </span>
                  <span aria-hidden className={`text-2xl font-light text-orange-600 transition-transform duration-200 dark:text-orange-400 ${isOpen ? "rotate-45" : ""}`}>+</span>
                </button>
                {isOpen && (
                  <div className="qe-sweep pb-6 ps-0 sm:ps-24">
                    <p className="max-w-2xl leading-relaxed text-muted-foreground">{resource.description}</p>
                    <p className="mt-3 text-sm font-bold text-orange-700 dark:text-orange-300">
                      {resource.access === "free" ? t("pub.price.free") : t("pricing.premium.name")}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-10">
          <EmptyState icon={PackageOpen} title={t("resources.empty")}>
            {t("resources.emptyBody")}
          </EmptyState>
        </div>
      )}

      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">{t("resources.disclaimer")}</p>
    </div>
  );
}
