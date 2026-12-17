/**
 * Rafi9i — Auth form primitives, ported 1:1 from the Space auth
 * screens (rafi9i-space/client/src/App.tsx: inputCls / labelCls /
 * SubmitButton / CrossfadeIcon eye toggle / error banner).
 * Colors are the Space pine/sand/slate values as arbitrary hexes:
 * the web pine/slate scales differ from the Space ones, and
 * globals.css force-recolors slate/stone text utilities in light
 * mode. The web orange scale already matches the Space one.
 */
"use client";

import type { ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

/** Space inputCls: underline field, no box. */
export const inputCls =
  "w-full rounded-none border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-[#111613] outline-none transition-[border-color] duration-200 placeholder:text-[#67735e] focus:border-orange-500 dark:border-[#64755a] dark:text-[#eef1ea] dark:placeholder:text-[#8b9780]";

/** Space labelCls. */
export const labelCls =
  "mb-1 block text-sm font-extrabold text-[#111613] dark:text-[#eef1ea]";

/** Space rf-h2 form heading (pine-900 / sand-100). The `!` beats the
 *  light-mode heading color forced by globals.css. */
export const headingCls = `${RF.h2} !text-[#111613] dark:!text-[#eef1ea]`;

/** Space rf-lead welcome line (slate-600 / slate-300). */
export const leadCls = `${RF.lead} mt-3 text-[#414c3d] dark:text-[#c9d2c0]`;

/** Space body text on the form column (slate-600 / slate-300). */
export const bodyCls = "text-[#414c3d] dark:text-[#c9d2c0]";

/** Space muted small text (slate-500 / slate-400). */
export const mutedCls = "text-[#5b6654] dark:text-[#a9b59e]";

/** Space hairline (slate-200 / pine-700). */
export const hairlineCls = "border-[#bcc7ae] dark:border-[#4f6049]";

/** Space inline orange link (orange-700 / orange-300). */
export const linkCls =
  "font-extrabold text-orange-700 hover:underline dark:text-orange-300";

/** Space error banner. */
export const errorBannerCls =
  "rounded-[1.25rem] border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200";

/** Field-level error under an underline input (web-only element,
 *  styled in the same language). */
export const fieldErrorCls =
  "mt-2 text-xs font-semibold text-red-700 dark:text-red-300";

/** Space rf-btn shine sweep + press, shared by the auth pills. */
const shineCls =
  "relative isolate overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:-translate-x-[130%] after:bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.28)_50%,transparent_65%)] after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.23,1,0.32,1)] hover:after:translate-x-[130%] rtl:after:translate-x-[130%] rtl:hover:after:-translate-x-[130%] motion-reduce:after:hidden";

/**
 * Space SubmitButton: orange pill (rf-btn-std), label morphs to a
 * spinner while busy. The Space success-check phase is not ported:
 * the real flow redirects on success instead.
 */
export function AuthSubmitButton({
  busy = false,
  disabled = false,
  children,
  className = "",
}: {
  busy?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      aria-busy={busy}
      disabled={disabled || busy}
      className={`${RF.btnStd} ${shineCls} min-w-44 cursor-pointer bg-orange-600 text-orange-50 hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <span className="relative z-[2] inline-flex items-center justify-center gap-2">
        {busy ? (
          <Loader2
            className="h-5 w-5 animate-spin"
            style={{ animationDuration: "0.65s" }}
            aria-hidden
          />
        ) : (
          children
        )}
      </span>
    </button>
  );
}

/**
 * Space password eye toggle with the CrossfadeIcon blur swap:
 * Eye while hidden, EyeOff while shown.
 */
export function EyeToggle({
  show,
  onToggle,
}: {
  show: boolean;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  const iconCls =
    "absolute inset-0 h-full w-full transition-[opacity,filter,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";
  const hiddenCls = "scale-[0.72] -rotate-[14deg] opacity-0 blur-[4px]";
  const shownCls = "scale-100 rotate-0 opacity-100 blur-0";
  return (
    <button
      type="button"
      aria-label={
        show ? t("auth.register.hidePassword") : t("auth.register.showPassword")
      }
      onClick={onToggle}
      className="absolute end-0 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-[#5b6654] transition-colors hover:text-orange-600 dark:text-[#a9b59e] dark:hover:text-orange-300"
    >
      <span className="relative inline-flex h-5 w-5 flex-none" aria-hidden>
        <Eye className={`${iconCls} ${show ? hiddenCls : shownCls}`} />
        <EyeOff className={`${iconCls} ${show ? shownCls : hiddenCls}`} />
      </span>
    </button>
  );
}
