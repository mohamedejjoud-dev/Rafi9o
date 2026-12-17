"use client";

/**
 * Rafi9i — PageLoader (Space DashboardSkeleton shape): layout-shaped
 * skeleton shown ONLY while real content loads. No visible message
 * or mascot — the message is the status label, as in the Space.
 */
import { useI18n } from "@/lib/i18n";

function Skel({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`qe-skeleton block ${className}`} />;
}

export default function PageLoader({ message }: { message?: string }) {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-label={message ?? t("pub.pageLoader.default")}
      className="qe-shell pb-28 pt-12 sm:pt-16"
    >
      <Skel className="qe-skel-line w-40" />
      <Skel className="mt-4 h-12 w-3/5" />
      <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-b border-[#bcc7ae] pb-3 dark:border-[#4f6049]">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skel key={i} className="qe-skel-line w-24" />
        ))}
      </div>
      <div className="mt-10 grid gap-x-12 gap-y-10 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border-t-2 border-[#bcc7ae] pt-5 dark:border-[#4f6049]">
            <Skel className="qe-skel-line w-32" />
            <Skel className="mt-4 h-12 w-24" />
            <Skel className="qe-skel-line mt-3 w-40" />
          </div>
        ))}
      </div>
      <div className="mt-14 space-y-1 border-t border-[#bcc7ae] pt-4 dark:border-[#4f6049]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-4">
            <Skel className="qe-skel-line w-56" />
            <Skel className="h-8 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}
