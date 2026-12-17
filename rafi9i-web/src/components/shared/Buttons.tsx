/**
 * Rafi9i — Action buttons (Space PrimaryBtn / SecondaryBtn /
 * TextAction / SubmitButton, App.tsx). Primary is ink on porcelain
 * (porcelain on ink in dark, orange on hover); tone="orange" is the
 * orange-on-ink CTA used on ink panels and in the Index drawer.
 * lg is the Space rf-btn-std (min-h-14, px-5/7, 0.9375rem/800).
 */
import Link from "next/link";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Size = "sm" | "md" | "lg";

const SIZES: Record<Size, string> = {
  sm: "min-h-9 px-4 text-xs font-extrabold gap-1.5",
  md: "min-h-11 px-5 text-sm font-extrabold gap-2",
  lg: "min-h-14 px-5 text-[0.9375rem] font-extrabold leading-[1.2] gap-2 sm:px-7",
};

const BASE =
  "qe-btn inline-flex select-none items-center justify-center whitespace-nowrap rounded-full text-center disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

const PRIMARY_INK =
  "bg-[#111613] text-[#f5f6f3] hover:bg-orange-600 dark:bg-[#eef1ea] dark:text-[#0e130f] dark:hover:bg-orange-500 dark:hover:text-[#0e130f]";
const PRIMARY_ORANGE = "bg-orange-500 text-[#0b0f0d] hover:bg-orange-400 dark:text-[#0e130f]";
const SECONDARY =
  "border border-[#7d8a72] bg-transparent text-foreground hover:border-[#111613] dark:border-[#64755a] dark:hover:border-[#eef1ea]";

interface CommonProps {
  href?: string;
  size?: Size;
  /** Primary only: "ink" (Space PrimaryBtn) or "orange" (on ink panels). */
  tone?: "ink" | "orange";
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children" | "type"> & {
    type?: "button" | "submit";
  };

export function PrimaryButton({
  href,
  size = "md",
  tone = "ink",
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const cls = `${BASE} ${tone === "orange" ? PRIMARY_ORANGE : PRIMARY_INK} ${SIZES[size]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} aria-label={rest["aria-label"]} {...rest}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  href,
  size = "md",
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const cls = `${BASE} ${SECONDARY} ${SIZES[size]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={rest["aria-label"]}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} aria-label={rest["aria-label"]} {...rest}>
      {children}
    </button>
  );
}

/** Space TextAction: quiet text action with a travelling arrow. */
export function TextAction({
  href,
  onClick,
  className = "",
  children,
}: {
  href?: string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const cls = `group inline-flex items-center gap-2 py-2 text-sm font-extrabold text-foreground transition-colors duration-200 hover:text-orange-700 dark:hover:text-orange-300 cursor-pointer ${className}`;
  const inner = (
    <>
      <span className="border-b-2 border-orange-500 pb-0.5">{children}</span>
      <ArrowRight
        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
        aria-hidden
      />
    </>
  );
  if (href) {
    return (
      <Link href={href} onClick={onClick} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export type SubmitPhase = "idle" | "loading" | "success";

/** Space SubmitButton: label -> spinner -> success check morph. */
export function SubmitButton({
  phase,
  className = "",
  children,
  disabled,
}: {
  phase: SubmitPhase;
  className?: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      data-phase={phase}
      aria-busy={phase === "loading"}
      disabled={disabled}
      className={`${BASE} ${SIZES.lg} min-w-44 cursor-pointer ${
        phase === "success"
          ? "bg-[#1a211d] text-[#f5f6f3] shadow-[inset_0_0_0_1px_#7d8a72] dark:bg-[#263126] dark:text-[#eef1ea] dark:shadow-[inset_0_0_0_1px_#64755a]"
          : "bg-orange-600 text-orange-50 hover:bg-orange-700"
      } ${phase === "loading" ? "pointer-events-none" : ""} ${className}`}
    >
      {phase === "loading" ? (
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      ) : phase === "success" ? (
        <Check className="h-5 w-5" strokeWidth={3} aria-hidden />
      ) : (
        children
      )}
    </button>
  );
}
