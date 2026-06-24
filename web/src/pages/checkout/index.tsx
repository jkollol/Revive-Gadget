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
    fullName: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'US', phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, fullName: user.fullName, phone: user.phone ?? '' }));
  }, [user]);

  if (!user) {
    return (
      <div className="py-16 text-center">
        <Link href="/login?next=/checkout" className="btn-primary">Sign in to checkout</Link>
      </div>
    );
  }
  if (loading) return <p className="py-16 text-center text-[var(--fg-dim)]">Loading…</p>;
  if (!cart || cart.items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-[var(--fg-dim)]">Cart is empty. <Link href="/catalog" className="underline-anim text-[var(--accent)]">Browse products</Link></p>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const order = await api.createOrder({ shippingAddress: form, warrantySelections: undefined });
      router.push(`/orders/${(order as { data: OrderView }).data.id}?placed=1`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="reveal mb-8 border-b border-[var(--border)] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Checkout</p>
        <h1 className="section-title mt-2 text-[var(--fg)]">Complete your order</h1>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-4">
          <div className="reveal card p-5">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Shipping address</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CheckoutInput label="Full name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} required />
              <CheckoutInput label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
              <CheckoutInput label="Address line 1" value={form.line1} onChange={(v) => setForm({ ...form, line1: v })} required className="sm:col-span-2" />
              <CheckoutInput label="Address line 2 (optional)" value={form.line2} onChange={(v) => setForm({ ...form, line2: v })} className="sm:col-span-2" />
              <CheckoutInput label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} required />
              <CheckoutInput label="State / Province" value={form.state} onChange={(v) => setForm({ ...form, state: v })} />
              <CheckoutInput label="Postal code" value={form.postalCode} onChange={(v) => setForm({ ...form, postalCode: v })} required />
              <CheckoutInput label="Country" value={form.country} onChange={(v) => setForm({ ...form, country: v })} required />
            </div>
          </div>

          <div className="reveal card p-5" style={{ transitionDelay: '80ms' }}>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Payment</h2>
            <p className="mt-2 text-sm text-[var(--fg-dim)]">
              Demo mode — no real charge. Orders are created in <code className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[var(--accent)]">PENDING_PAYMENT</code> and
              an admin can flip them to <code className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[var(--accent)]">PAID</code> from the admin panel.
            </p>
          </div>
        </div>

        <aside className="lg:w-96">
          <div className="reveal card sticky top-20 space-y-4 p-5" style={{ transitionDelay: '160ms' }}>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Order summary</h2>
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-[var(--fg-dim)]">{item.name} × {item.quantity}</span>
                <span className="font-semibold text-[var(--fg)] tabular">{formatPrice(item.lineTotal)}</span>
              </div>
            ))}
            <div className="border-t border-[var(--border)] pt-3">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--fg-dim)]">Subtotal</span>
                <span className="tabular">{formatPrice(cart.summary.subtotal)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm">
                <span className="text-[var(--fg-dim)]">Shipping</span>
                <span className="tabular">$9.99</span>
              </div>
              <div className="mt-1 flex justify-between text-sm">
                <span className="text-[var(--fg-dim)]">Tax (est.)</span>
                <span className="tabular">{formatPrice(cart.summary.subtotal * 0.08)}</span>
              </div>
              <div className="mt-3 flex justify-between text-base font-extrabold">
                <span className="text-[var(--fg)]">Estimated total</span>
                <span className="text-[var(--accent)] tabular">{formatPrice(cart.summary.total + 9.99 + cart.summary.subtotal * 0.08)}</span>
              </div>
            </div>
            {error && (
              <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
              {submitting ? 'Placing order…' : 'Place order →'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

function CheckoutInput({ label, value, onChange, required, className }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean; className?: string;
}) {
  return (
    <label className={`block ${className ?? ''}`}>
      <span className="label">{label}</span>
      <input className="input" value={value} required={required} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
