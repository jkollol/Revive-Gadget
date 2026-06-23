import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import type { OrderView, Product } from '../../lib/types';
import { formatPrice, formatDate, orderStatusColor } from '../../lib/format';

type Tab = 'overview' | 'products' | 'orders';

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!loading) {
      if (!user) router.push('/login?next=/admin');
      else if (user.role !== 'ADMIN') router.push('/');
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      api.listProducts({ limit: 100 }).then((r) => setProducts(r.data)).catch(() => {});
      api.listOrders().then((r) => setOrders(r.data)).catch(() => {});
    }
  }, [user]);

  if (loading || !user || user.role !== 'ADMIN') {
    return <p className="py-16 text-center text-slate-500">Loading…</p>;
  }

  const filteredOrders = statusFilter
    ? orders.filter((o) => o.status === statusFilter)
    : orders;
  const lowStock = products.filter(
    (p) =>
      p.type === 'NEW' &&
      p.newDetail &&
      p.newDetail.stockQuantity <= p.newDetail.reorderThreshold,
  );
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'PAID')
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin panel</h1>

      <div className="mt-6 flex gap-2 border-b border-slate-200">
        {(['overview', 'products', 'orders'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm font-medium capitalize ${
              tab === t
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat label="Products" value={String(products.length)} />
          <Stat label="Orders" value={String(orders.length)} />
          <Stat label="Revenue (paid)" value={formatPrice(paidRevenue)} />
          <div className="card col-span-full p-5">
            <h2 className="font-semibold text-slate-900">Low stock alerts</h2>
            {lowStock.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                All new products are above reorder threshold.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <span className="text-slate-700">{p.name}</span>
                    <span className="font-medium text-amber-700">
                      {p.newDetail!.stockQuantity} left (reorder ≤ {p.newDetail!.reorderThreshold})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-6">
          <div className="mb-4 flex justify-end">
            <Link href="/admin/products/new" className="btn-primary">
              + Add product
            </Link>
          </div>
          <div className="overflow-x-auto card">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock / Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                    <td className="px-4 py-3">
                      {p.type === 'PRE_OWNED' ? (
                        <span className="badge bg-purple-100 text-purple-800">Pre-owned</span>
                      ) : (
                        <span className="badge bg-brand-100 text-brand-800">New</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.type === 'NEW'
                        ? `${p.newDetail?.stockQuantity ?? 0} units`
                        : p.preownedDetail?.isSold
                          ? 'Sold'
                          : 'Available'}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/products/${p.id}`} className="text-brand-600 hover:underline">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="mt-6">
          <div className="mb-4">
            <select
              className="input max-w-xs"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="PENDING_PAYMENT">Pending payment</option>
              <option value="PAID">Paid</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div className="space-y-2">
            {filteredOrders.map((o) => (
              <OrderRow key={o.id} order={o} onChanged={(id, status) =>
                setOrders((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)))
              } />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function OrderRow({
  order,
  onChanged,
}: {
  order: OrderView;
  onChanged: (id: string, status: OrderView['status']) => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = async (next: OrderView['status']) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'}/orders/${order.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('gh_access_token')}`,
          },
          credentials: 'include',
          body: JSON.stringify({ status: next }),
        },
      );
      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.error?.message ?? 'Update failed');
      }
      setStatus(next);
      onChanged(order.id, next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <Link href={`/orders/${order.id}`} className="font-semibold text-slate-900 hover:underline">
          {order.orderNumber}
        </Link>
        <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
      </div>
      <span className={`badge ${orderStatusColor(status)}`}>{status}</span>
      <span className="font-semibold text-slate-900">{formatPrice(order.total)}</span>
      <div className="flex items-center gap-2">
        {error && <span className="text-xs text-red-600">{error}</span>}
        <select
          className="input max-w-[10rem]"
          value={status}
          disabled={saving}
          onChange={(e) => update(e.target.value as OrderView['status'])}
        >
          <option value="PENDING_PAYMENT">Pending payment</option>
          <option value="PAID">Paid</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        {saving && <span className="text-xs text-slate-500">…</span>}
      </div>
    </div>
  );
}
