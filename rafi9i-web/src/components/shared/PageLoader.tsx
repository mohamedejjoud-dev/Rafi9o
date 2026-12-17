"use client";
import FoxGuide from "@/components/fox/FoxGuide";
import { useI18n } from "@/lib/i18n";
/** Skeleton shell shown only while real content is loading. */
export default function PageLoader({ message }: { message?: string }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10" role="status" aria-live="polite" aria-label={message ?? t("pub.pageLoader.default")}>
      <div aria-hidden className="space-y-8">
        <div className="space-y-3 border-t-2 border-foreground pt-8">
          <div className="qe-skeleton h-4 w-32" />
          <div className="qe-skeleton h-12 w-3/4" />
          <div className="qe-skeleton h-4 w-1/2" />
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          {[0,1,2].map((i)=>(<div key={i} className="space-y-3 border-t border-[var(--qe-hairline)] pt-5">
            <div className="qe-skeleton h-10 w-16" /><div className="qe-skeleton h-4 w-full" /><div className="qe-skeleton h-4 w-2/3" />
          </div>))}
        </div>
        <div className="space-y-3">
          {[0,1,2,3].map((i)=>(<div key={i} className="qe-skeleton h-14 w-full" />))}
        </div>
      </div>
      <div className="mt-8 flex justify-center">
        <FoxGuide stage="dashboard" mood="thinking" message={message ?? t("pub.pageLoader.default")} compact />
      </div>
    </div>
  );
}
