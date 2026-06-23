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

export function conditionColor(grade: string): string {
  switch (grade) {
    case 'MINT':
      return 'bg-emerald-100 text-emerald-800';
    case 'EXCELLENT':
      return 'bg-green-100 text-green-800';
    case 'GOOD':
      return 'bg-amber-100 text-amber-800';
    case 'FAIR':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

export function testResultColor(result: string): string {
  switch (result) {
    case 'PASS':
      return 'bg-emerald-100 text-emerald-800';
    case 'WARN':
      return 'bg-amber-100 text-amber-800';
    case 'FAIL':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

export function orderStatusColor(status: string): string {
  switch (status) {
    case 'DELIVERED':
    case 'PAID':
      return 'bg-emerald-100 text-emerald-800';
    case 'PROCESSING':
    case 'SHIPPED':
      return 'bg-blue-100 text-blue-800';
    case 'CANCELLED':
    case 'REFUNDED':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-amber-100 text-amber-800';
  }
}
