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
    return <p className="py-16 text-center text-[var(--fg-dim)]">Loading…</p>;
  }

  const filteredOrders = statusFilter ? orders.filter((o) => o.status === statusFilter) : orders;
  const lowStock = products.filter(
    (p) => p.type === 'NEW' && p.newDetail && p.newDetail.stockQuantity <= p.newDetail.reorderThreshold,
  );
  const paidRevenue = orders.filter((o) => o.paymentStatus === 'PAID').reduce((s, o) => s + o.total, 0);

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="reveal mb-8 border-b border-[var(--border)] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Admin</p>
        <h1 className="section-title mt-2 text-[var(--fg)]">Dashboard</h1>
      </div>

      {/* Tabs */}
      <div className="reveal flex gap-1 border-b border-[var(--border)]">
        {(['overview', 'products', 'orders'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-200 ${
              tab === t
                ? 'border-b-2 border-[var(--accent)] text-[var(--accent)]'
                : 'text-[var(--fg-dim)] hover:text-[var(--accent)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="reveal-stagger mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="reveal card p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-faint)]">Products</p>
            <p className="stat-num mt-1 text-[var(--accent)]">{products.length}</p>
          </div>
          <div className="reveal card p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-faint)]">Orders</p>
            <p className="stat-num mt-1 text-[var(--accent)]">{orders.length}</p>
          </div>
          <div className="reveal card p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-faint)]">Revenue (paid)</p>
            <p className="stat-num mt-1 text-[var(--accent)]">{formatPrice(paidRevenue)}</p>
          </div>
          <div className="reveal card col-span-full p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Low stock alerts</p>
            {lowStock.length === 0 ? (
              <p className="mt-2 text-sm text-[var(--fg-dim)]">All new products are above reorder threshold.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between">
                    <span className="text-[var(--fg)]">{p.name}</span>
                    <span className="font-semibold text-amber-600">{p.newDetail!.stockQuantity} left (reorder ≤ {p.newDetail!.reorderThreshold})</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="mt-6">
          <div className="reveal mb-4 flex justify-end">
            <Link href="/admin/products/new" className="btn-primary text-[10px]">+ Add product</Link>
          </div>
          <div className="reveal overflow-x-auto card" style={{ transitionDelay: '80ms' }}>
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--bg-elevated)] text-[10px] uppercase tracking-[0.14em] text-[var(--fg-dim)]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock / Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {products.map((p) => (
                  <tr key={p.id} className="transition-colors duration-150 hover:bg-[var(--bg-elevated)]">
                    <td className="px-4 py-3 font-semibold text-[var(--fg)]">{p.name}</td>
                    <td className="px-4 py-3">
                      {p.type === 'PRE_OWNED' ? (
                        <span className="badge border border-[var(--accent)]/30 bg-[var(--accent-glow)] text-[var(--accent)]">Pre-owned</span>
                      ) : (
                        <span className="badge border border-[var(--green)]/30 bg-[var(--green-glow)] text-[var(--green)]">New</span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-[var(--fg-dim)]">
                      {p.type === 'NEW' ? `${p.newDetail?.stockQuantity ?? 0} units` : p.preownedDetail?.isSold ? 'Sold' : 'Available'}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/products/${p.id}`} className="underline-anim text-[var(--accent)]">Manage</Link>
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
          <div className="reveal mb-4">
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
          <div className="reveal-stagger space-y-3">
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

function OrderRow({ order, onChanged }: { order: OrderView; onChanged: (id: string, status: OrderView['status']) => void }) {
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
    <div className="reveal card flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <Link href={`/orders/${order.id}`} className="underline-anim font-bold text-[var(--fg)]">{order.orderNumber}</Link>
        <p className="text-[11px] text-[var(--fg-faint)]">{formatDate(order.createdAt)}</p>
      </div>
      <span className={`badge ${orderStatusColor(status)}`}>{status}</span>
      <span className="font-bold text-[var(--fg)] tabular">{formatPrice(order.total)}</span>
      <div className="flex items-center gap-2">
        {error && <span className="text-[10px] text-red-600">{error}</span>}
        <select
          className="input max-w-[10rem] text-[11px]"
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
        {saving && <span className="text-[10px] text-[var(--fg-faint)]">saving…</span>}
      </div>
    </div>
  );
}
