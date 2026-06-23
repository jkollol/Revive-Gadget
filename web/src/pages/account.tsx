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
    if (user) {
      api.listOrders().then((r) => setOrders(r.data)).catch(() => setOrders([]));
    }
  }, [user]);

  if (loading || !user) return <p className="py-16 text-center text-slate-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Account</h1>

      <div className="mt-4 card p-5">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <Field label="Name" value={user.fullName} />
          <Field label="Email" value={user.email} />
          <Field label="Role" value={user.role} />
          <Field label="Phone" value={user.phone ?? '—'} />
        </div>
        {user.role === 'ADMIN' && (
          <Link href="/admin" className="btn-secondary mt-4">
            Go to admin panel
          </Link>
        )}
      </div>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Order history</h2>
      {orders.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">No orders yet.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/orders/${o.id}`}
              className="card flex items-center justify-between p-4 hover:shadow-md"
            >
              <div>
                <p className="font-semibold text-slate-900">{o.orderNumber}</p>
                <p className="text-xs text-slate-500">{formatDate(o.createdAt)}</p>
              </div>
              <div className="text-right">
                <span className={`badge ${orderStatusColor(o.status)}`}>{o.status}</span>
                <p className="mt-1 text-sm font-semibold text-slate-900">{formatPrice(o.total)}</p>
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
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="font-medium text-slate-800">{value}</p>
    </div>
  );
}
