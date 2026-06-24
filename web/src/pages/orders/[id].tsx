import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { api, ApiError } from '../../lib/api';
import type { OrderView } from '../../lib/types';
import { formatPrice, formatDate, orderStatusColor } from '../../lib/format';

export default function OrderDetail({ order, placed }: { order: OrderView; placed?: boolean }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      {placed && (
        <div className="reveal mb-6 rounded-sm border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-700">Order confirmed</p>
          <h2 className="mt-1 text-lg font-bold text-emerald-800">Order placed 🎉</h2>
          <p className="mt-1 text-sm text-emerald-700">
            Your order <span className="font-bold">{order.orderNumber}</span> is confirmed and awaiting payment.
          </p>
        </div>
      )}

      <Link
        href="/account"
        className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]"
      >
        <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span> Back to account
      </Link>

      <div className="reveal mt-6 card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[var(--fg)]">{order.orderNumber}</h1>
            <p className="text-[11px] text-[var(--fg-faint)]">Placed {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={`badge ${orderStatusColor(order.status)}`}>{order.status}</span>
            <span className="text-[10px] text-[var(--fg-faint)]">Payment: {order.paymentStatus}</span>
          </div>
        </div>

        <div className="mt-6 divide-y divide-[var(--border)]">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-semibold text-[var(--fg)]">{item.productName}</p>
                <p className="text-[11px] text-[var(--fg-faint)]">
                  {item.productType === 'PRE_OWNED' ? 'Pre-owned' : 'New'} · Qty {item.quantity}
                  {item.conditionSnapshot && ` · ${item.conditionSnapshot}`}
                  {item.warrantySelected && ` · +${item.warrantySelected.months}-mo warranty`}
                </p>
              </div>
              <p className="font-bold text-[var(--fg)] tabular">{formatPrice(item.lineTotal)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1 border-t border-[var(--border)] pt-4 text-sm">
          <Row label="Subtotal" value={formatPrice(order.subtotal)} />
          <Row label="Tax" value={formatPrice(order.tax)} />
          <Row label="Shipping" value={formatPrice(order.shipping)} />
          <div className="pt-2">
            <Row label="Total" value={formatPrice(order.total)} bold />
          </div>
        </div>
      </div>

      <div className="reveal mt-4 card p-5" style={{ transitionDelay: '80ms' }}>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Shipping to</p>
        <div className="mt-2 text-sm space-y-0.5">
          <p className="font-semibold text-[var(--fg)]">{order.shippingAddress.fullName}</p>
          <p className="text-[var(--fg-dim)]">{order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}</p>
          <p className="text-[var(--fg-dim)]">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
          <p className="text-[var(--fg-dim)]">{order.shippingAddress.country}</p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={bold ? 'text-base font-extrabold text-[var(--fg)]' : 'text-[var(--fg-dim)]'}>{label}</span>
      <span className={bold ? 'text-base font-extrabold text-[var(--accent)] tabular' : 'font-semibold text-[var(--fg)] tabular'}>{value}</span>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ params, query }) => {
  const id = params?.id as string;
  try {
    const res = await api.getOrder(id);
    return { props: { order: res.data, placed: query.placed === '1' ? true : null } };
  } catch (err) {
    return { props: { order: null, error: err instanceof ApiError ? err.message : 'Failed to load order' } };
  }
};
