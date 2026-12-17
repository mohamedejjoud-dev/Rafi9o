/**
 * Layout-matching skeleton lines (Space rf-skel-line); render only
 * while real content loads.
 */
export default function LoadingSkeleton({
  lines = 3,
  className = "",
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`} aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <span
          key={i}
          className="qe-skeleton qe-skel-line block"
          style={{ width: `${100 - ((i * 13) % 40)}%` }}
        />
      ))}
    </div>
  );
}
