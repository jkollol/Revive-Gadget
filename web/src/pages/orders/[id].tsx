import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { api, ApiError } from '../../lib/api';
import type { OrderView } from '../../lib/types';
import {
  formatPrice,
  formatDate,
  orderStatusColor,
} from '../../lib/format';

export default function OrderDetail({
  order,
  placed,
}: {
  order: OrderView;
  placed?: boolean;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {placed && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <h2 className="font-semibold text-emerald-800">Order placed 🎉</h2>
          <p className="text-sm text-emerald-700">
            Your order <strong>{order.orderNumber}</strong> is confirmed and awaiting payment.
          </p>
        </div>
      )}

      <Link href="/account" className="text-sm font-medium text-brand-600 hover:underline">
        ← Back to account
      </Link>

      <div className="mt-4 card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{order.orderNumber}</h1>
            <p className="text-sm text-slate-500">Placed {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className={`badge ${orderStatusColor(order.status)}`}>{order.status}</span>
            <span className="text-xs text-slate-500">Payment: {order.paymentStatus}</span>
          </div>
        </div>

        <div className="mt-6 divide-y divide-slate-100">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium text-slate-900">{item.productName}</p>
                <p className="text-xs text-slate-500">
                  {item.productType === 'PRE_OWNED' ? 'Pre-owned' : 'New'} · Qty {item.quantity}
                  {item.conditionSnapshot && ` · ${item.conditionSnapshot}`}
                  {item.warrantySelected && ` · +${item.warrantySelected.months}-mo warranty`}
                </p>
              </div>
              <p className="font-semibold text-slate-900">{formatPrice(item.lineTotal)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-1 border-t border-slate-200 pt-4 text-sm">
          <Row label="Subtotal" value={formatPrice(order.subtotal)} />
          <Row label="Tax" value={formatPrice(order.tax)} />
          <Row label="Shipping" value={formatPrice(order.shipping)} />
          <div className="pt-2">
            <Row label="Total" value={formatPrice(order.total)} bold />
          </div>
        </div>
      </div>

      <div className="mt-4 card p-5 text-sm">
        <p className="font-semibold text-slate-900">Shipping to</p>
        <p className="text-slate-700">{order.shippingAddress.fullName}</p>
        <p className="text-slate-700">
          {order.shippingAddress.line1}
          {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
        </p>
        <p className="text-slate-700">
          {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
          {order.shippingAddress.postalCode}
        </p>
        <p className="text-slate-700">{order.shippingAddress.country}</p>
      </div>
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={bold ? 'text-base font-bold text-slate-900' : 'text-slate-600'}>{label}</span>
      <span className={bold ? 'text-base font-bold text-slate-900' : 'font-medium text-slate-800'}>
        {value}
      </span>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ params, query }) => {
  const id = params?.id as string;
  try {
    const res = await api.getOrder(id);
    return { props: { order: res.data, placed: query.placed === '1' ? true : null } };
  } catch (err) {
    return {
      props: {
        order: null,
        error: err instanceof ApiError ? err.message : 'Failed to load order',
      },
    };
  }
};
