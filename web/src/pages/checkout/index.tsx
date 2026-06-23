import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useCart } from '../../lib/cart';
import { useAuth } from '../../lib/auth';
import { api, ApiError } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import type { OrderView } from '../../lib/types';

export default function CheckoutPage() {
  const { cart, loading } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        fullName: user.fullName,
        phone: user.phone ?? '',
      }));
    }
  }, [user]);

  if (!user) {
    return (
      <p className="py-16 text-center">
        <Link href="/login?next=/checkout" className="text-brand-600 hover:underline">
          Please sign in to check out.
        </Link>
      </p>
    );
  }

  if (loading) return <p className="py-16 text-center text-slate-500">Loading…</p>;
  if (!cart || cart.items.length === 0) {
    return (
      <p className="py-16 text-center">
        Cart is empty.{' '}
        <Link href="/catalog" className="text-brand-600 hover:underline">
          Browse products
        </Link>
      </p>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const order = await api.createOrder({
        shippingAddress: form,
        warrantySelections: undefined,
      });
      router.push(`/orders/${(order as { data: OrderView }).data.id}?placed=1`);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Checkout failed';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Checkout</h1>

      <form onSubmit={submit} className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-4">
          <div className="card p-5">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Shipping address</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Full name" value={form.fullName}
                onChange={(v) => setForm({ ...form, fullName: v })} required />
              <Input label="Phone" value={form.phone}
                onChange={(v) => setForm({ ...form, phone: v })} />
              <Input label="Address line 1" value={form.line1}
                onChange={(v) => setForm({ ...form, line1: v })} required className="sm:col-span-2" />
              <Input label="Address line 2 (optional)" value={form.line2}
                onChange={(v) => setForm({ ...form, line2: v })} className="sm:col-span-2" />
              <Input label="City" value={form.city}
                onChange={(v) => setForm({ ...form, city: v })} required />
              <Input label="State / Province" value={form.state}
                onChange={(v) => setForm({ ...form, state: v })} />
              <Input label="Postal code" value={form.postalCode}
                onChange={(v) => setForm({ ...form, postalCode: v })} required />
              <Input label="Country" value={form.country}
                onChange={(v) => setForm({ ...form, country: v })} required />
            </div>
          </div>

          <div className="card p-5">
            <h2 className="mb-2 text-lg font-semibold text-slate-900">Payment</h2>
            <p className="text-sm text-slate-500">
              Demo mode — no real charge. Orders are created in <code>PENDING_PAYMENT</code> and
              an admin can flip them to <code>PAID</code> from the admin panel.
            </p>
          </div>
        </div>

        <aside className="lg:w-96">
          <div className="card sticky top-20 space-y-3 p-5">
            <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium text-slate-900">{formatPrice(item.lineTotal)}</span>
              </div>
            ))}
            <div className="border-t border-slate-200 pt-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal</span>
                <span>{formatPrice(cart.summary.subtotal)}</span>
              </div>
              <div className="mt-2 flex justify-between text-base font-bold">
                <span>Estimated total</span>
                <span>{formatPrice(cart.summary.total + 9.99 + cart.summary.subtotal * 0.08)}</span>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Placing order…' : 'Place order'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  required,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`block ${className ?? ''}`}>
      <span className="label">{label}</span>
      <input
        className="input"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
