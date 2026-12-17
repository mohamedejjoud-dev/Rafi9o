"use client";

/**
 * Rafi9i — Language segmented control FR / EN / AR (Space Index
 * drawer control, on porcelain/ink instead of drawer tokens).
 * Switching is immediate and persists via the i18n provider; Arabic
 * flips the document to RTL.
 */
import { useI18n, LOCALES, type Locale } from "@/lib/i18n";

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  void compact;

  return (
    <div
      role="group"
      aria-label={t("lang.choose")}
      className="flex overflow-hidden rounded-full border border-[rgb(17_22_19/0.34)] dark:border-[rgb(238_241_234/0.34)]"
    >
      {LOCALES.map((loc) => (
        <button
          key={loc.code}
          type="button"
          aria-pressed={locale === loc.code}
          aria-label={loc.nativeName}
          onClick={() => setLocale(loc.code as Locale)}
          className={`min-h-11 cursor-pointer px-4 py-2.5 text-sm font-extrabold transition-colors duration-200 ${
            locale === loc.code
              ? "bg-[#111613] text-[#f5f6f3] dark:bg-[#eef1ea] dark:text-[#0e130f]"
              : "text-[#414c3d] hover:text-[#9c3809] dark:text-[#c9d2c0] dark:hover:text-[#f79a63]"
          }`}
        >
          {loc.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
