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

  const [reason, setReason] = useState('manual_review');
  const [marketSignal, setMarketSignal] = useState('0');
  const [repricing, setRepricing] = useState(false);
  const [repriceMsg, setRepriceMsg] = useState<string | null>(null);

  const [test, setTest] = useState({ category: '', testName: '', result: 'PASS', measuredValue: '', notes: '' });
  const [addingTest, setAddingTest] = useState(false);

  useEffect(() => {
    Promise.all([api.getProduct(id), api.getTestingHistory(id)])
      .then(([p, t]) => { setProduct(p.data); setTesting(t.data); })
      .catch((e) => setError(e instanceof ApiError ? e.message : 'Failed to load'));
  }, [id]);

  useEffect(() => {
    if (product) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'}/products?limit=100`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('gh_access_token') ?? ''}` },
    })
      .then((r) => r.json())
      .then((r) => { const match = r.data?.find((p: Product) => p.id === id); if (match) setProduct(match); })
      .catch(() => {});
  }, [id, product]);

  const reprice = async () => {
    setRepricing(true);
    setRepriceMsg(null);
    try {
      await api.reprice(id, { reason, marketSignal: Number(marketSignal) });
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
      const res = await api.addTestingRecord(id, { ...test, testedBy: 'admin' });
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
        {error} <Link href="/admin" className="underline-anim text-[var(--accent)]">Back</Link>
      </p>
    );
  }
  if (!product) return <p className="py-16 text-center text-[var(--fg-dim)]">Loading…</p>;

  const isPreowned = product.type === 'PRE_OWNED';

  return (
    <div className="mx-auto max-w-4xl px-5 py-8">
      <Link href="/admin" className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]">
        <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span> Back to admin
      </Link>

      <div className="mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Admin · Product</p>
        <h1 className="section-title mt-2 text-[var(--fg)]">{product.name}</h1>
        <p className="text-sm text-[var(--fg-dim)]">
          {product.brand} · {product.type === 'NEW' ? 'New' : 'Pre-owned'} · {formatPrice(product.price)}
        </p>
      </div>

      {isPreowned && (
        <div className="reveal mt-6 card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Dynamic pricing</p>
          <p className="mt-1 text-sm text-[var(--fg-dim)]">Runs the pricing engine and records a PriceHistory entry.</p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="label">Reason</span>
              <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Market signal (-0.5..0.5)</span>
              <input type="number" step="0.05" min="-0.5" max="0.5" className="input" value={marketSignal} onChange={(e) => setMarketSignal(e.target.value)} />
            </label>
            <div className="flex items-end">
              <button onClick={reprice} disabled={repricing} className="btn-primary w-full py-2.5">
                {repricing ? 'Repricing…' : 'Run reprice'}
              </button>
            </div>
          </div>
          {repriceMsg && (
            <div className="mt-3 rounded-sm border border-[var(--accent)]/20 bg-[var(--accent-glow)] px-4 py-3 text-sm text-[var(--accent)]">
              {repriceMsg}
            </div>
          )}
        </div>
      )}

      {isPreowned && (
        <div className="reveal mt-6 card p-5" style={{ transitionDelay: '80ms' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Testing history</p>
          <form onSubmit={addTest} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input className="input" placeholder="Category" required value={test.category} onChange={(e) => setTest({ ...test, category: e.target.value })} />
            <input className="input" placeholder="Test name" required value={test.testName} onChange={(e) => setTest({ ...test, testName: e.target.value })} />
            <select className="input" value={test.result} onChange={(e) => setTest({ ...test, result: e.target.value })}>
              <option value="PASS">PASS</option>
              <option value="WARN">WARN</option>
              <option value="FAIL">FAIL</option>
              <option value="NOT_APPLICABLE">N/A</option>
            </select>
            <input className="input" placeholder="Measured value" value={test.measuredValue} onChange={(e) => setTest({ ...test, measuredValue: e.target.value })} />
            <input className="input sm:col-span-2" placeholder="Notes" value={test.notes} onChange={(e) => setTest({ ...test, notes: e.target.value })} />
            <button type="submit" disabled={addingTest} className="btn-secondary py-2.5">
              {addingTest ? 'Adding…' : '+ Add record'}
            </button>
          </form>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {testing.map((t) => (
              <div key={t.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <span className="font-semibold text-[var(--fg)]">{t.category}</span>{' '}
                  <span className="text-[var(--fg-dim)]">· {t.testName}</span>
                  {t.measuredValue && <span className="text-[var(--fg-dim)]"> · {t.measuredValue}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[var(--fg-faint)]">{formatDate(t.testedAt)}</span>
                  <span className={`badge ${testResultColor(t.result)}`}>{t.result}</span>
                </div>
              </div>
            ))}
            {testing.length === 0 && <p className="py-3 text-sm text-[var(--fg-dim)]">No testing records yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export async function getServerSideProps({ params }: { params: { id: string } }) {
  return { props: { id: params.id } };
}
