export default function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card mx-auto max-w-md p-10 text-center reveal">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border)]">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--fg-faint)]">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v4m0 4h.01"/>
        </svg>
      </div>
      <h3 className="text-lg font-bold text-[var(--fg)]">{title}</h3>
      {description && <p className="mt-2 text-sm text-[var(--fg-dim)]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
