"use client";

/**
 * Rafi9i — Theme toggle (Space ThemeSwitch): sliding sun/moon knob
 * with crossfade-blur icons, theme cross-fade via .qe-theming.
 */
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useI18n();
  void compact;

  const onToggle = () => {
    const root = document.documentElement;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.classList.add("qe-theming");
      window.setTimeout(() => root.classList.remove("qe-theming"), 360);
    }
    toggleTheme();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      data-on={isDark}
      aria-label={isDark ? t("theme.light") : t("theme.dark")}
      title={isDark ? t("theme.light") : t("theme.dark")}
      onClick={onToggle}
      className="qe-switch"
    >
      <span className="qe-knob" aria-hidden>
        <span className="qe-xfade h-3.5 w-3.5">
          <Sun data-show={!isDark} className="h-full w-full" />
          <Moon data-show={isDark} className="h-full w-full" />
        </span>
      </span>
    </button>
  );
}
