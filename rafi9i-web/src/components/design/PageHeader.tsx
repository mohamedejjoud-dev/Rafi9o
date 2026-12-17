import { RF } from "./space";

/**
 * Numbered editorial page header — space PageShell: index + hairline
 * trail, rf-h1 title (max-w-3xl, line-mask), rf-lead description
 * (max-w-xl). `eyebrow` is accepted for call-site compatibility; the
 * space header carries no eyebrow, so it is not rendered.
 */
export default function PageHeader({
  index, title, description,
}: { index: string; eyebrow?: string; title: string; description?: string }) {
  return (
    <header>
      <p className="flex items-center gap-4" aria-hidden>
        <span className="qe-numeral text-sm text-orange-600 dark:text-orange-400">{index}</span>
        <span className="h-px flex-1 bg-[var(--qe-hairline)]" />
      </p>
      <h1 className={`${RF.h1} mt-7 max-w-3xl text-foreground`}>
        <span className="qe-line-mask"><span>{title}</span></span>
      </h1>
      {description && (
        <p className={`${RF.lead} mt-5 max-w-xl text-muted-foreground`}>{description}</p>
      )}
    </header>
  );
}
