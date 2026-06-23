/** A 0-10 progress bar for condition score — animated fill on scroll reveal. */
export default function RatingBar({
  score,
  label = 'Condition score',
}: {
  score: number;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, (score / 10) * 100));
  const color =
    score >= 9 ? 'bg-[var(--green)]' : score >= 7 ? 'bg-emerald-500' : score >= 5 ? 'bg-amber-500' : 'bg-[var(--accent)]';

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)]">
        <span>{label}</span>
        <span className="tabular text-[var(--fg)]">{score.toFixed(1)} <span className="text-[var(--fg-faint)]">/ 10</span></span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)] border border-[var(--border)]">
        <div
          className={`h-full rounded-full ${color} transition-all duration-1000 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
