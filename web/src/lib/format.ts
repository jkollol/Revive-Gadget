export function formatPrice(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Condition badge classes — white/orange Revive theme. */
export function conditionColor(grade: string): string {
  switch (grade) {
    case 'MINT':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'EXCELLENT':
      return 'bg-green-50 text-green-700 border border-green-200';
    case 'GOOD':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    case 'FAIR':
      return 'bg-orange-50 text-orange-700 border border-orange-200';
    default:
      return 'bg-[var(--bg-elevated)] text-[var(--fg-dim)] border border-[var(--border)]';
  }
}

export function testResultColor(result: string): string {
  switch (result) {
    case 'PASS':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'WARN':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    case 'FAIL':
      return 'bg-red-50 text-red-700 border border-red-200';
    default:
      return 'bg-[var(--bg-elevated)] text-[var(--fg-dim)] border border-[var(--border)]';
  }
}

export function orderStatusColor(status: string): string {
  switch (status) {
    case 'DELIVERED':
    case 'PAID':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'PROCESSING':
    case 'SHIPPED':
      return 'bg-blue-50 text-blue-700 border border-blue-200';
    case 'CANCELLED':
    case 'REFUNDED':
      return 'bg-red-50 text-red-700 border border-red-200';
    default:
      return 'bg-amber-50 text-amber-700 border border-amber-200';
  }
}
