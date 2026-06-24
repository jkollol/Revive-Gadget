import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import type {
  Product,
  TestingRecordView,
  PriceHistoryView,
} from '../../lib/types';
import {
  conditionColor,
  formatPrice,
  testResultColor,
  formatDate,
} from '../../lib/format';
import RatingBar from '../../components/RatingBar';
import { useCart } from '../../lib/cart';
import { useAuth } from '../../lib/auth';

interface ProductPageProps {
  product: Product;
  testing: TestingRecordView[];
  priceHistory: PriceHistoryView[];
}

export default function ProductPage({ product, testing, priceHistory }: ProductPageProps) {
  const isPreowned = product.type === 'PRE_OWNED';
  const [selectedImage, setSelectedImage] = useState(0);
  const [warranty, setWarranty] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const handleAdd = async () => {
    if (!user) {
      router.push('/login?next=' + encodeURIComponent(router.asPath));
      return;
    }
    setAdding(true);
    try {
      await add(product.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  const soldOut =
    (isPreowned && product.preownedDetail?.isSold) ||
    (!isPreowned && (product.newDetail?.stockQuantity ?? 0) === 0);

  const warrantyOption = product.newDetail?.warrantyOptions.find((w) => w.months === warranty);

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <Link
        href="/catalog"
        className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]"
      >
        <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span> Back to catalog
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="reveal">
          <div className="card overflow-hidden img-reveal">
            <div className="aspect-square bg-[var(--bg-elevated)]">
              {product.images[selectedImage] ? (
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="dot-bg grid h-full place-items-center">
                  <span className="text-xs uppercase tracking-[0.18em] text-[var(--fg-faint)]">No image</span>
                </div>
              )}
            </div>
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded-sm border-2 transition-all duration-200 hover:border-[var(--accent)] ${
                    selectedImage === i ? 'border-[var(--accent)]' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="reveal" style={{ transitionDelay: '80ms' }}>
          <div className="flex flex-wrap items-center gap-2">
            {isPreowned ? (
              <span className="badge border border-[var(--accent)]/30 bg-[var(--accent-glow)] text-[var(--accent)]">
                Pre-owned
              </span>
            ) : (
              <span className="badge border border-[var(--green)]/30 bg-[var(--green-glow)] text-[var(--green)]">
                New
              </span>
            )}
            <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--fg-faint)]">{product.brand}</span>
            <span className="text-[var(--fg-faint)]">·</span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--fg-faint)]">{product.category}</span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-[var(--fg)]">{product.name}</h1>

          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-extrabold text-[var(--fg)] tabular">
              {formatPrice(product.price, product.currency)}
            </span>
            {isPreowned && product.preownedDetail && (
              <span className="text-sm text-[var(--fg-faint)] line-through tabular">
                {formatPrice(product.preownedDetail.originalRetail)}
              </span>
            )}
            {!isPreowned && product.newDetail?.msrp && (
              <span className="text-sm text-[var(--fg-faint)] line-through tabular">
                {formatPrice(product.newDetail.msrp)}
              </span>
            )}
          </div>

          {isPreowned && product.preownedDetail && (
            <div className="mt-6 space-y-4 rounded-lg border border-[var(--accent)]/20 bg-[var(--accent-glow)]/40 p-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-dim)]">Condition grade</span>
                <span className={`badge ${conditionColor(product.preownedDetail.conditionGrade)}`}>
                  {product.preownedDetail.conditionGrade}
                </span>
              </div>
              <RatingBar score={product.preownedDetail.conditionScore} />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Field label="Serial / IMEI" value={product.preownedDetail.imeiOrSerial} />
                <Field label="Original retail" value={formatPrice(product.preownedDetail.originalRetail)} />
                <Field label="Depreciation" value={`${(product.preownedDetail.depreciationFactor * 100).toFixed(0)}% of retail`} />
                <Field label="Graded by" value={product.preownedDetail.gradedBy ?? '—'} />
              </div>
              {product.preownedDetail.gradingNotes && (
                <p className="border-t border-[var(--border)] pt-3 text-sm text-[var(--fg-dim)]">
                  {product.preownedDetail.gradingNotes}
                </p>
              )}
            </div>
          )}

          {!isPreowned && product.newDetail && (
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-sm">
              <Field label="In stock" value={`${product.newDetail.stockQuantity} units`} />
              <Field label="Warranty" value={`${product.newDetail.warrantyMonths} months`} />
              <Field label="SKU" value={product.newDetail.sku} />
              <Field label="Featured" value={product.newDetail.isFeatured ? 'Yes' : 'No'} />
            </div>
          )}

          {!isPreowned && product.newDetail && product.newDetail.warrantyOptions.length > 0 && (
            <div className="mt-6">
              <p className="label">Extended warranty</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setWarranty(null)}
                  className={`rounded-sm border px-3 py-2 text-sm transition-all duration-200 ${
                    warranty === null
                      ? 'border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg-dim)] hover:border-[var(--accent)]'
                  }`}
                >
                  None
                </button>
                {product.newDetail.warrantyOptions.map((w) => (
                  <button
                    key={w.months}
                    onClick={() => setWarranty(w.months)}
                    className={`rounded-sm border px-3 py-2 text-sm transition-all duration-200 ${
                      warranty === w.months
                        ? 'border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent)]'
                        : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg-dim)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {w.months} mo · +{formatPrice(w.priceUsd)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-3">
            {!isPreowned && (
              <input
                type="number"
                min={1}
                max={product.newDetail?.stockQuantity ?? 1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="input w-20 text-center"
              />
            )}
            <button onClick={handleAdd} disabled={soldOut || adding} className="btn-primary flex-1 py-3.5">
              {added ? '✓ Added' : soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>

          <p className="mt-6 leading-relaxed text-[var(--fg-dim)]">{product.description}</p>
        </div>
      </div>

      {isPreowned && testing.length > 0 && (
        <section className="reveal mt-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Verification</p>
          <h2 className="section-title mt-2 text-[var(--fg)]">Testing history</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-[var(--border)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--bg-elevated)] text-[10px] uppercase tracking-[0.14em] text-[var(--fg-dim)]">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Test</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Measured</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {testing.map((t) => (
                  <tr key={t.id} className="transition-colors duration-150 hover:bg-[var(--bg-elevated)]">
                    <td className="px-4 py-3 font-semibold text-[var(--fg)]">{t.category}</td>
                    <td className="px-4 py-3 text-[var(--fg-dim)]">{t.testName}</td>
                    <td className="px-4 py-3"><span className={`badge ${testResultColor(t.result)}`}>{t.result}</span></td>
                    <td className="px-4 py-3 text-[var(--fg-dim)]">{t.measuredValue ?? '—'}</td>
                    <td className="px-4 py-3 text-[var(--fg-faint)]">{formatDate(t.testedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isPreowned && priceHistory.length > 0 && (
        <section className="reveal mt-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Pricing</p>
          <h2 className="section-title mt-2 text-[var(--fg)]">Price history</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-[var(--border)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--bg-elevated)] text-[10px] uppercase tracking-[0.14em] text-[var(--fg-dim)]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Previous</th>
                  <th className="px-4 py-3">New</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {priceHistory.map((h) => (
                  <tr key={h.id} className="transition-colors duration-150 hover:bg-[var(--bg-elevated)]">
                    <td className="px-4 py-3 text-[var(--fg-faint)]">{formatDate(h.changedAt)}</td>
                    <td className="px-4 py-3 text-[var(--fg-dim)] tabular">{formatPrice(h.previousPrice)}</td>
                    <td className="px-4 py-3 font-bold text-[var(--accent)] tabular">{formatPrice(h.newPrice)}</td>
                    <td className="px-4 py-3 text-[var(--fg-dim)]">{h.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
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

export const getServerSideProps: GetServerSideProps<ProductPageProps> = async ({ params }) => {
  const slug = params?.slug as string;
  try {
    const [productRes, testingRes, priceRes] = await Promise.all([
      api.getProduct(slug),
      api.getTestingHistory(slug),
      api.getPriceHistory(slug),
    ]);
    const product = productRes.data;
    let testing = testingRes.data;
    if (!testing.length) {
      try { testing = (await api.getTestingHistory(product.id)).data; } catch { testing = []; }
    }
    let priceHistory = priceRes.data;
    if (!priceHistory.length) {
      try { priceHistory = (await api.getPriceHistory(product.id)).data; } catch { priceHistory = []; }
    }
    return { props: { product, testing, priceHistory } };
  } catch {
    return { notFound: true };
  }
};
