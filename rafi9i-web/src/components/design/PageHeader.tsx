/** Numbered editorial page header matching The Index (01–06). */
export default function PageHeader({
  index, eyebrow, title, description,
}: { index: string; eyebrow?: string; title: string; description?: string }) {
  return (
    <header className="border-t-2 border-foreground pt-8">
      <div className="flex items-baseline gap-5">
        <span className="qe-numeral text-lg text-orange-600 dark:text-orange-400">{index}</span>
        {eyebrow && <span className="text-sm font-bold text-muted-foreground">{eyebrow}</span>}
      </div>
      <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl sm:leading-[1.05]">
        <span className="qe-line-mask"><span>{title}</span></span>
      </h1>
      {description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{description}</p>}
    </header>
  );
}
