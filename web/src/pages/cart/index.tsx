import Link from 'next/link';
import { useCart } from '../../lib/cart';
import { useAuth } from '../../lib/auth';
import { formatPrice } from '../../lib/format';
import EmptyState from '../../components/EmptyState';

export default function CartPage() {
  const { cart, loading, update, remove } = useCart();
  const { user, loading: authLoading } = useAuth();

  if (authLoading || loading) {
    return <p className="py-16 text-center text-slate-500">Loading cart…</p>;
  }

  if (!user) {
    return (
      <EmptyState
        title="Sign in to view your cart"
        description="Your cart is tied to your account."
        action={
          <Link href="/login?next=/cart" className="btn-primary">
            Sign in
          </Link>
        }
      />
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Browse our new and pre-owned gadgets."
        action={
          <Link href="/catalog" className="btn-primary">
            Browse catalog
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Your cart</h1>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-3">
          {cart.items.map((item) => {
            const soldOut =
              item.stockOrAvailability === 'sold' ||
              (typeof item.stockOrAvailability === 'number' && item.stockOrAvailability === 0);
            return (
              <div key={item.id} className="card flex gap-4 p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs uppercase text-slate-500">{item.brand}</p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-semibold text-slate-900 hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.type === 'PRE_OWNED' && (
                        <span className="ml-2 badge bg-purple-100 text-purple-800">Pre-owned</span>
                      )}
                    </div>
                    <p className="font-semibold text-slate-900">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center gap-3 pt-2">
                    {item.type === 'NEW' ? (
                      <input
                        type="number"
                        min={0}
                        value={item.quantity}
                        onChange={(e) => update(item.productId, Number(e.target.value))}
                        className="input w-20"
                      />
                    ) : (
                      <span className="text-sm text-slate-500">Unique unit · qty 1</span>
                    )}
                    <button
                      onClick={() => remove(item.productId)}
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                    {soldOut && (
                      <span className="ml-auto badge bg-red-100 text-red-700">No longer available</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="lg:w-80">
          <div className="card sticky top-20 space-y-3 p-5">
            <h2 className="text-lg font-bold text-slate-900">Summary</h2>
            <Row label={`Subtotal (${cart.summary.itemCount} items)`} value={formatPrice(cart.summary.subtotal)} />
            <Row label="Estimated tax" value={formatPrice(cart.summary.tax)} />
            <Row label="Shipping" value="Calculated at checkout" muted />
            <div className="border-t border-slate-200 pt-3">
              <Row label="Total" value={formatPrice(cart.summary.total)} bold />
            </div>
            <Link href="/checkout" className="btn-primary w-full py-3">
              Checkout
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  bold,
  muted,
}: {
  label: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={muted ? 'text-slate-400' : 'text-slate-600'}>{label}</span>
      <span className={`${bold ? 'text-base font-bold text-slate-900' : 'font-medium text-slate-800'}`}>
        {value}
      </span>
    </div>
  );
}
