import Link from 'next/link';
import { useCart } from '../../lib/cart';
import { useAuth } from '../../lib/auth';
import { formatPrice } from '../../lib/format';
import EmptyState from '../../components/EmptyState';

export default function CartPage() {
  const { cart, loading, update, remove } = useCart();
  const { user, loading: authLoading } = useAuth();

  if (authLoading || loading) {
    return (
      <div className="py-16 text-center text-[var(--fg-dim)]">
        <span className="inline-block h-5 w-5 align-middle border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin-slow mr-2" />
        Loading cart…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-16">
        <EmptyState
          title="Sign in to view your cart"
          description="Your cart is tied to your account."
          action={<Link href="/login?next=/cart" className="btn-primary">Sign in</Link>}
        />
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-5 py-16">
        <EmptyState
          title="Your cart is empty"
          description="Browse our new and pre-owned gadgets."
          action={<Link href="/catalog" className="btn-primary">Browse catalog</Link>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="reveal mb-8 border-b border-[var(--border)] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Cart</p>
        <h1 className="section-title mt-2 text-[var(--fg)]">Your cart</h1>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-4">
          {cart.items.map((item) => {
            const soldOut =
              item.stockOrAvailability === 'sold' ||
              (typeof item.stockOrAvailability === 'number' && item.stockOrAvailability === 0);
            return (
              <div key={item.id} className="reveal card-hover flex gap-4 p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-[var(--bg-elevated)] img-reveal">
                  {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--fg-faint)]">{item.brand}</p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="underline-anim text-sm font-bold text-[var(--fg)] hover:text-[var(--accent)]"
                      >
                        {item.name}
                      </Link>
                      {item.type === 'PRE_OWNED' && (
                        <span className="ml-2 badge border border-[var(--accent)]/30 bg-[var(--accent-glow)] text-[var(--accent)]">Pre-owned</span>
                      )}
                    </div>
                    <p className="font-bold text-[var(--fg)] tabular">{formatPrice(item.lineTotal)}</p>
                  </div>

                  <div className="mt-auto flex items-center gap-3 pt-2">
                    {item.type === 'NEW' ? (
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) => update(item.productId, Number(e.target.value))}
                        className="input w-20 text-center"
                      />
                    ) : (
                      <span className="text-xs text-[var(--fg-faint)]">Unique unit · qty 1</span>
                    )}
                    <button
                      onClick={() => remove(item.productId)}
                      className="btn-ghost text-[10px] px-2 py-1 text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                    {soldOut && (
                      <span className="ml-auto badge border border-red-300 bg-red-50 text-red-700">No longer available</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="lg:w-80">
          <div className="card sticky top-20 space-y-4 p-5">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Summary</h2>
            <Row label={`Subtotal (${cart.summary.itemCount} items)`} value={formatPrice(cart.summary.subtotal)} />
            <Row label="Estimated tax" value={formatPrice(cart.summary.tax)} />
            <Row label="Shipping" value="Calculated at checkout" muted />
            <div className="border-t border-[var(--border)] pt-3">
              <Row label="Total" value={formatPrice(cart.summary.total)} bold />
            </div>
            <Link href="/checkout" className="btn-primary w-full py-3 text-center">
              Checkout →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, bold, muted }: { label: string; value: string; bold?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={muted ? 'text-[var(--fg-faint)]' : 'text-[var(--fg-dim)]'}>{label}</span>
      <span className={bold ? 'text-base font-bold text-[var(--fg)] tabular' : 'font-semibold text-[var(--fg)] tabular'}>
        {value}
      </span>
    </div>
  );
}
