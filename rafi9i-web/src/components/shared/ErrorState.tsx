"use client";

/**
 * Rafi9i — Shared error state: ruled editorial block (Space system:
 * border-t-2 ink rule, rf-h3 title, rf-small body, pill actions).
 * Retry is the ink primary; the optional fallback stays a quiet
 * outline. No red card, no demo badge.
 */
import { RotateCcw, Sparkles } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "./Buttons";
import { RF } from "@/components/design/space";
import { useI18n } from "@/lib/i18n";

export interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  onDemoFallback?: () => void;
  fallbackLabel?: string;
  className?: string;
}

export default function ErrorState({
  title,
  description,
  onRetry,
  retryLabel,
  onDemoFallback,
  fallbackLabel,
  className = "",
}: ErrorStateProps) {
  const { t } = useI18n();
  return (
    <div
      className={`border-t-2 border-foreground pt-7 ${className}`}
      role="alert"
    >
      <h3 className={`${RF.h3} text-foreground`}>{title ?? t("pub.errorState.title")}</h3>
      <p className={`${RF.small} mt-2 max-w-xl text-[#414c3d] dark:text-[#c9d2c0]`}>
        {description}
      </p>
      {(onRetry || onDemoFallback) && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {onRetry && (
            <PrimaryButton size="md" onClick={onRetry}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              {retryLabel ?? t("pub.common.retry")}
            </PrimaryButton>
          )}
          {onDemoFallback && (
            <SecondaryButton size="md" onClick={onDemoFallback}>
              <Sparkles className="h-4 w-4" aria-hidden />
              {fallbackLabel ?? t("pub.errorState.fallback")}
            </SecondaryButton>
          )}
        </div>
      )}
    </div>
  );
}
