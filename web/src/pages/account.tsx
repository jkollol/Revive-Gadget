import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import type { OrderView } from '../lib/types';
import { formatPrice, formatDate, orderStatusColor } from '../lib/format';

export default function AccountPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderView[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push('/login?next=/account');
  }, [loading, user, router]);

  useEffect(() => {
    if (user) api.listOrders().then((r) => setOrders(r.data)).catch(() => setOrders([]));
  }, [user]);

  if (loading || !user) return <p className="py-16 text-center text-[var(--fg-dim)]">Loading…</p>;

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <div className="reveal mb-8 border-b border-[var(--border)] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Account</p>
        <h1 className="section-title mt-2 text-[var(--fg)]">{user.fullName}</h1>
      </div>

      <div className="reveal card p-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)] mb-4">Profile</p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <Field label="Name" value={user.fullName} />
          <Field label="Email" value={user.email} />
          <Field label="Role" value={user.role} />
          <Field label="Phone" value={user.phone ?? '—'} />
        </div>
        {user.role === 'ADMIN' && (
          <Link href="/admin" className="btn-secondary mt-4 text-[10px]">Go to admin panel →</Link>
        )}
      </div>

      <div className="reveal mt-10" style={{ transitionDelay: '80ms' }}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Orders</p>
        <h2 className="section-title mt-2 text-[var(--fg)]">Order history</h2>
      </div>

      {orders.length === 0 ? (
        <div className="reveal mt-4 card p-6 text-center" style={{ transitionDelay: '120ms' }}>
          <p className="text-sm text-[var(--fg-dim)]">No orders yet.</p>
          <Link href="/catalog" className="btn-secondary mt-3 inline-flex text-[10px]">Browse catalog</Link>
        </div>
      ) : (
        <div className="reveal-stagger mt-4 space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="reveal card-hover block flex items-center justify-between p-4"
            >
              <div>
                <p className="font-bold text-[var(--fg)]">{o.orderNumber}</p>
                <p className="text-[11px] text-[var(--fg-faint)]">{formatDate(o.createdAt)}</p>
              </div>
              <div className="text-right">
                <span className={`badge ${orderStatusColor(o.status)}`}>{o.status}</span>
                <p className="mt-1 text-sm font-bold text-[var(--fg)] tabular">{formatPrice(o.total)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--fg-faint)]">{label}</p>
      <p className="font-semibold text-[var(--fg)]">{value}</p>
    </div>
  );
}
