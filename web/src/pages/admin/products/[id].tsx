import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { api, ApiError } from '../../../lib/api';
import type { Product, TestingRecordView } from '../../../lib/types';
import { formatPrice, testResultColor, formatDate } from '../../../lib/format';

export default function ManageProductPage({ id }: { id: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [testing, setTesting] = useState<TestingRecordView[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Reprice controls
  const [reason, setReason] = useState('manual_review');
  const [marketSignal, setMarketSignal] = useState('0');
  const [repricing, setRepricing] = useState(false);
  const [repriceMsg, setRepriceMsg] = useState<string | null>(null);

  // Add testing record
  const [test, setTest] = useState({
    category: '',
    testName: '',
    result: 'PASS',
    measuredValue: '',
    notes: '',
  });
  const [addingTest, setAddingTest] = useState(false);

  useEffect(() => {
    Promise.all([api.getProduct(id), api.getTestingHistory(id)])
      .then(([p, t]) => {
        setProduct(p.data);
        setTesting(t.data);
      })
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Failed to load'));
  }, [id]);

  // We resolve by slug, but admin links use product id. Try both.
  useEffect(() => {
    if (product) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'}/products?limit=100`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('gh_access_token') ?? ''}` },
    })
      .then((r) => r.json())
      .then((r) => {
        const match = r.data?.find((p: Product) => p.id === id);
        if (match) setProduct(match);
      })
      .catch(() => {});
  }, [id, product]);

  const reprice = async () => {
    setRepricing(true);
    setRepriceMsg(null);
    try {
      await api.reprice(id, {
        reason,
        marketSignal: Number(marketSignal),
      });
      setRepriceMsg('Repriced. Engine updated currentPrice and logged PriceHistory.');
    } catch (err) {
      setRepriceMsg(err instanceof ApiError ? err.message : 'Reprice failed');
    } finally {
      setRepricing(false);
    }
  };

  const addTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingTest(true);
    try {
      const res = await api.addTestingRecord(id, {
        ...test,
        testedBy: 'admin',
      });
      setTesting([res.data, ...testing]);
      setTest({ category: '', testName: '', result: 'PASS', measuredValue: '', notes: '' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to add record');
    } finally {
      setAddingTest(false);
    }
  };

  if (error) {
    return (
      <p className="py-16 text-center text-red-600">
        {error}{' '}
        <Link href="/admin" className="text-brand-600 hover:underline">
          Back
        </Link>
      </p>
    );
  }
  if (!product) return <p className="py-16 text-center text-slate-500">Loading…</p>;

  const isPreowned = product.type === 'PRE_OWNED';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/admin" className="text-sm font-medium text-brand-600 hover:underline">
        ← Back to admin
      </Link>

      <h1 className="mt-2 text-2xl font-bold text-slate-900">{product.name}</h1>
      <p className="text-sm text-slate-500">
        {product.brand} · {product.type === 'NEW' ? 'New' : 'Pre-owned'} ·{' '}
        {formatPrice(product.price)}
      </p>

      {isPreowned && (
        <div className="mt-6 card p-5">
          <h2 className="font-semibold text-slate-900">Dynamic pricing</h2>
          <p className="text-sm text-slate-500">
            Runs the pricing engine and records a PriceHistory entry.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="label">Reason</span>
              <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Market signal (-0.5..0.5)</span>
              <input
                type="number"
                step="0.05"
                min="-0.5"
                max="0.5"
                className="input"
                value={marketSignal}
                onChange={(e) => setMarketSignal(e.target.value)}
              />
            </label>
            <div className="flex items-end">
              <button onClick={reprice} disabled={repricing} className="btn-primary w-full">
                {repricing ? 'Repricing…' : 'Run reprice'}
              </button>
            </div>
          </div>
          {repriceMsg && (
            <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">
              {repriceMsg}
            </p>
          )}
        </div>
      )}

      {isPreowned && (
        <div className="mt-6 card p-5">
          <h2 className="font-semibold text-slate-900">Testing history</h2>
          <form onSubmit={addTest} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              className="input"
              placeholder="Category"
              required
              value={test.category}
              onChange={(e) => setTest({ ...test, category: e.target.value })}
            />
            <input
              className="input"
              placeholder="Test name"
              required
              value={test.testName}
              onChange={(e) => setTest({ ...test, testName: e.target.value })}
            />
            <select
              className="input"
              value={test.result}
              onChange={(e) => setTest({ ...test, result: e.target.value })}
            >
              <option value="PASS">PASS</option>
              <option value="WARN">WARN</option>
              <option value="FAIL">FAIL</option>
              <option value="NOT_APPLICABLE">N/A</option>
            </select>
            <input
              className="input"
              placeholder="Measured value"
              value={test.measuredValue}
              onChange={(e) => setTest({ ...test, measuredValue: e.target.value })}
            />
            <input
              className="input sm:col-span-2"
              placeholder="Notes"
              value={test.notes}
              onChange={(e) => setTest({ ...test, notes: e.target.value })}
            />
            <button type="submit" disabled={addingTest} className="btn-secondary">
              {addingTest ? 'Adding…' : '+ Add record'}
            </button>
          </form>

          <div className="mt-4 divide-y divide-slate-100">
            {testing.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <span className="font-medium text-slate-900">{t.category}</span>{' '}
                  <span className="text-slate-500">· {t.testName}</span>
                  {t.measuredValue && (
                    <span className="text-slate-600"> · {t.measuredValue}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">{formatDate(t.testedAt)}</span>
                  <span className={`badge ${testResultColor(t.result)}`}>{t.result}</span>
                </div>
              </div>
            ))}
            {testing.length === 0 && (
              <p className="py-3 text-sm text-slate-500">No testing records yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export async function getServerSideProps({
  params,
}: {
  params: { id: string };
}) {
  return { props: { id: params.id } };
}
