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
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link href="/catalog" className="text-sm font-medium text-brand-600 hover:underline">
        ← Back to catalog
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="card overflow-hidden">
            <div className="aspect-square bg-slate-100">
              {product.images[selectedImage] ? (
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-slate-400">No image</div>
              )}
            </div>
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    selectedImage === i ? 'border-brand-600' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {isPreowned ? (
              <span className="badge bg-purple-100 text-purple-800">Pre-owned</span>
            ) : (
              <span className="badge bg-brand-100 text-brand-800">New</span>
            )}
            <span className="text-sm text-slate-500">{product.brand}</span>
            <span className="text-slate-300">·</span>
            <span className="text-sm text-slate-500">{product.category}</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">{product.name}</h1>

          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-bold text-slate-900">
              {formatPrice(product.price, product.currency)}
            </span>
            {isPreowned && product.preownedDetail && (
              <span className="text-sm text-slate-500 line-through">
                {formatPrice(product.preownedDetail.originalRetail)}
              </span>
            )}
            {!isPreowned && product.newDetail?.msrp && (
              <span className="text-sm text-slate-500 line-through">
                {formatPrice(product.newDetail.msrp)}
              </span>
            )}
          </div>

          {/* Pre-owned specifics */}
          {isPreowned && product.preownedDetail && (
            <div className="mt-6 space-y-4 rounded-xl border border-purple-100 bg-purple-50/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Condition grade</span>
                <span className={`badge ${conditionColor(product.preownedDetail.conditionGrade)}`}>
                  {product.preownedDetail.conditionGrade}
                </span>
              </div>
              <RatingBar score={product.preownedDetail.conditionScore} />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <Field label="Serial / IMEI" value={product.preownedDetail.imeiOrSerial} />
                <Field label="Original retail" value={formatPrice(product.preownedDetail.originalRetail)} />
                <Field
                  label="Depreciation"
                  value={`${(product.preownedDetail.depreciationFactor * 100).toFixed(0)}% of retail`}
                />
                <Field label="Graded by" value={product.preownedDetail.gradedBy ?? '—'} />
              </div>
              {product.preownedDetail.gradingNotes && (
                <p className="text-sm text-slate-700">{product.preownedDetail.gradingNotes}</p>
              )}
            </div>
          )}

          {/* New specifics */}
          {!isPreowned && product.newDetail && (
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <Field label="In stock" value={`${product.newDetail.stockQuantity} units`} />
              <Field label="Warranty" value={`${product.newDetail.warrantyMonths} months`} />
              <Field label="SKU" value={product.newDetail.sku} />
              <Field label="Featured" value={product.newDetail.isFeatured ? 'Yes' : 'No'} />
            </div>
          )}

          {/* Warranty options */}
          {!isPreowned &&
            product.newDetail &&
            product.newDetail.warrantyOptions.length > 0 && (
              <div className="mt-6">
                <p className="label">Extended warranty</p>
                <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setWarranty(null)}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    warranty === null
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  None
                </button>
                  {product.newDetail.warrantyOptions.map((w) => (
                    <button
                      key={w.months}
                      onClick={() => setWarranty(w.months)}
                      className={`rounded-lg border px-3 py-2 text-sm ${
                        warranty === w.months
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {w.months} mo · +{formatPrice(w.priceUsd)}
                    </button>
                  ))}
                </div>
              </div>
            )}

          {/* Add to cart */}
          <div className="mt-6 flex items-center gap-3">
            {!isPreowned && (
              <input
                type="number"
                min={1}
                max={product.newDetail?.stockQuantity ?? 1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="input w-20"
              />
            )}
            <button
              onClick={handleAdd}
              disabled={soldOut || adding}
              className="btn-primary flex-1 py-3"
            >
              {added ? '✓ Added' : soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
            </button>
            {warrantyOption && (
              <span className="text-xs text-slate-500">
                includes {warrantyOption.months}-mo warranty
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-slate-700">{product.description}</p>
        </div>
      </div>

      {/* Testing history */}
      {isPreowned && testing.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-slate-900">Testing history</h2>
          <p className="text-sm text-slate-600">
            Verified across {testing.length} checkpoints before listing.
          </p>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Test</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Measured</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {testing.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-medium text-slate-800">{t.category}</td>
                    <td className="px-4 py-3 text-slate-700">{t.testName}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${testResultColor(t.result)}`}>{t.result}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.measuredValue ?? '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(t.testedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Price history */}
      {isPreowned && priceHistory.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-900">Price history</h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Previous</th>
                  <th className="px-4 py-3">New</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {priceHistory.map((h) => (
                  <tr key={h.id}>
                    <td className="px-4 py-3 text-slate-500">{formatDate(h.changedAt)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatPrice(h.previousPrice)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {formatPrice(h.newPrice)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{h.reason}</td>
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
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="font-medium text-slate-800">{value}</p>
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
    // getTestingHistory expects an id, but our route also exposes history by slug-lookup id;
    // fall back to fetching history by product id if the slug lookup 404s.
    const product = productRes.data;
    let testing = testingRes.data;
    if (!testing.length) {
      try {
        testing = (await api.getTestingHistory(product.id)).data;
      } catch {
        testing = [];
      }
    }
    let priceHistory = priceRes.data;
    if (!priceHistory.length) {
      try {
        priceHistory = (await api.getPriceHistory(product.id)).data;
      } catch {
        priceHistory = [];
      }
    }
    return { props: { product, testing, priceHistory } };
  } catch {
    return { notFound: true };
  }
};
