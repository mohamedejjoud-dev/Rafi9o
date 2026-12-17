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
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

/**
 * Space :focus-visible (theme.css): 2px accent-text outline, 2px
 * offset, 4px radius — globals.css only rings links/buttons in
 * --ring orange, so owned controls carry the exact Space ring.
 */
export const focusCls =
  "focus-visible:[outline:2px_solid_#b8430a] focus-visible:[outline-offset:2px] focus-visible:rounded-[4px] dark:focus-visible:[outline-color:#f79a63]";

/** Space inputCls: underline field, no box, accent caret. */
export const inputCls =
  `w-full rounded-none border-b-2 border-[#7d8a72] bg-transparent px-0 py-3 text-base font-medium text-[#111613] caret-[#b8430a] outline-none transition-[border-color] duration-200 placeholder:text-[#67735e] focus:border-orange-500 dark:border-[#64755a] dark:text-[#eef1ea] dark:caret-[#f79a63] dark:placeholder:text-[#8b9780] ${focusCls}`;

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
  `font-extrabold text-orange-700 hover:underline dark:text-orange-300 ${focusCls}`;

/** Space error banner. */
export const errorBannerCls =
  "rounded-[1.25rem] border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-200";

/** Field-level error under an underline input (web-only element,
 *  styled in the same language). */
export const fieldErrorCls =
  "mt-2 text-xs font-semibold text-red-700 dark:text-red-300";

/**
 * Space rf-btn shine sweep, shared by the auth pills: fine pointers
 * only (theme.css gates the hover sweep), RTL mirrored, and under
 * reduced motion it still sweeps but in .01ms, like the Space.
 */
export const shineCls =
  "relative isolate overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:-translate-x-[130%] after:bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.28)_50%,transparent_65%)] after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.23,1,0.32,1)] rtl:after:translate-x-[130%] [@media(hover:hover)_and_(pointer:fine)]:hover:after:translate-x-[130%] rtl:[@media(hover:hover)_and_(pointer:fine)]:hover:after:-translate-x-[130%] motion-reduce:after:duration-[0.01ms]";

/** Space rf-pop / rf-check-pop keyframes, scoped to the auth screens
 *  (globals.css has no equivalents). Rendered once by AuthShell. */
export function AuthMotionStyle() {
  return (
    <style>{`
@keyframes rf9-pop{from{transform:scale(.7)}to{transform:scale(1)}}
@keyframes rf9-check-pop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes rf9-fade{from{opacity:0}to{opacity:1}}
.rf9-pop-once{animation:rf9-pop .22s cubic-bezier(0.34,1.25,0.64,1) both}
.rf9-check-pop{animation:rf9-check-pop .24s cubic-bezier(0.23,1,0.32,1) both}
@media(prefers-reduced-motion:reduce){.rf9-pop-once,.rf9-check-pop{animation:rf9-fade .18s ease both!important;animation-delay:0s!important}}
`}</style>
  );
}

/**
 * Space SubmitButton: orange pill (rf-btn-std, rf-submit min-width
 * 11rem), label morphs to a spinner while busy, then to a success
 * check on the ink panel tone before the real redirect/step change.
 * While busy/success the pill stays at full opacity (the Space
 * loading phase is pointer-events:none, never dimmed); only a
 * genuinely disabled idle button dims.
 */
export function AuthSubmitButton({
  busy = false,
  success = false,
  disabled = false,
  children,
  className = "",
}: {
  busy?: boolean;
  success?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const phase = success ? "success" : busy ? "loading" : "idle";
  return (
    <button
      type="submit"
      data-phase={phase}
      aria-busy={busy}
      disabled={disabled || busy || success}
      className={`${RF.btnStd} ${shineCls} ${focusCls} min-w-44 cursor-pointer ${
        success
          ? "bg-[#1a211d] text-[#f5f6f3] shadow-[inset_0_0_0_1px_#7d8a72] dark:bg-[#263126] dark:text-[#eef1ea] dark:shadow-[inset_0_0_0_1px_#64755a]"
          : "bg-orange-600 text-orange-50 hover:bg-orange-700"
      } ${disabled && !busy && !success ? "cursor-not-allowed opacity-60" : ""} ${className}`}
    >
      <span className="relative z-[2] inline-flex items-center justify-center gap-2">
        {success ? (
          <Check className="rf9-check-pop h-5 w-5" strokeWidth={3} aria-hidden />
        ) : busy ? (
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
    "absolute inset-0 h-full w-full transition-[opacity,filter,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:duration-[0.01ms]";
  const hiddenCls = "scale-[0.72] -rotate-[14deg] opacity-0 blur-[4px]";
  const shownCls = "scale-100 rotate-0 opacity-100 blur-0";
  return (
    <button
      type="button"
      aria-label={
        show ? t("auth.register.hidePassword") : t("auth.register.showPassword")
      }
      onClick={onToggle}
      className={`absolute end-0 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-[#5b6654] transition-colors hover:text-orange-600 dark:text-[#a9b59e] dark:hover:text-orange-300 ${focusCls}`}
    >
      <span className="relative inline-flex h-5 w-5 flex-none" aria-hidden>
        <Eye className={`${iconCls} ${show ? hiddenCls : shownCls}`} />
        <EyeOff className={`${iconCls} ${show ? shownCls : hiddenCls}`} />
      </span>
    </button>
  );
}
