import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api, ApiError } from '../../../lib/api';

type Type = 'NEW' | 'PRE_OWNED';

export default function NewProductPage() {
  const router = useRouter();
  const [type, setType] = useState<Type>('NEW');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [base, setBase] = useState({ name: '', slug: '', brand: '', model: '', category: '', description: '', basePrice: '', imageUrl: '' });
  const [newFields, setNewFields] = useState({ sku: '', stockQuantity: '0', reorderThreshold: '5', warrantyMonths: '12', msrp: '' });
  const [preFields, setPreFields] = useState({ imeiOrSerial: '', conditionGrade: 'EXCELLENT', conditionScore: '8.5', originalRetail: '', gradedBy: '', gradingNotes: '' });

  const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = {
        type, name: base.name, slug: base.slug || slugify(base.name), brand: base.brand, model: base.model,
        category: base.category, description: base.description, basePrice: Number(base.basePrice),
        status: 'ACTIVE', images: base.imageUrl ? [base.imageUrl] : [], tags: [],
      };
      if (type === 'NEW') {
        payload.newDetail = { sku: newFields.sku, stockQuantity: Number(newFields.stockQuantity), reorderThreshold: Number(newFields.reorderThreshold), warrantyMonths: Number(newFields.warrantyMonths), msrp: newFields.msrp ? Number(newFields.msrp) : undefined, warrantyOptions: [] };
      } else {
        payload.preownedDetail = { imeiOrSerial: preFields.imeiOrSerial, conditionGrade: preFields.conditionGrade, conditionScore: Number(preFields.conditionScore), originalRetail: Number(preFields.originalRetail), gradedBy: preFields.gradedBy || undefined, gradingNotes: preFields.gradingNotes || undefined };
      }
      const res = await api.createProduct(payload);
      router.push(`/admin/products/${res.data.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <Link href="/admin" className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]">
        <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span> Back to admin
      </Link>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Admin · Products</p>
      <h1 className="section-title mt-2 text-[var(--fg)]">Add product</h1>

      <form onSubmit={submit} className="mt-6 space-y-6">
        <div className="reveal card p-5">
          <div className="mb-4 flex gap-2">
            {(['NEW', 'PRE_OWNED'] as Type[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-sm border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                  type === t
                    ? 'border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg-dim)] hover:border-[var(--accent)]'
                }`}
              >
                {t === 'NEW' ? 'New' : 'Pre-owned'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AdminField label="Name" value={base.name} onChange={(v) => setBase({ ...base, name: v })} required />
            <AdminField label="Slug (auto from name)" value={base.slug} onChange={(v) => setBase({ ...base, slug: slugify(v) })} />
            <AdminField label="Brand" value={base.brand} onChange={(v) => setBase({ ...base, brand: v })} required />
            <AdminField label="Model" value={base.model} onChange={(v) => setBase({ ...base, model: v })} required />
            <AdminField label="Category" value={base.category} onChange={(v) => setBase({ ...base, category: v })} required />
            <AdminField label="Image URL" value={base.imageUrl} onChange={(v) => setBase({ ...base, imageUrl: v })} />
            <AdminField label={type === 'NEW' ? 'Base price (USD)' : 'Initial asking price (USD)'} value={base.basePrice} onChange={(v) => setBase({ ...base, basePrice: v })} required />
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input min-h-[100px]" required value={base.description} onChange={(e) => setBase({ ...base, description: e.target.value })} />
            </div>
          </div>
        </div>

        {type === 'NEW' ? (
          <div className="reveal card p-5" style={{ transitionDelay: '80ms' }}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">New product details</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="SKU" value={newFields.sku} onChange={(v) => setNewFields({ ...newFields, sku: v })} required />
              <AdminField label="Stock quantity" value={newFields.stockQuantity} onChange={(v) => setNewFields({ ...newFields, stockQuantity: v })} required />
              <AdminField label="Reorder threshold" value={newFields.reorderThreshold} onChange={(v) => setNewFields({ ...newFields, reorderThreshold: v })} required />
              <AdminField label="Warranty (months)" value={newFields.warrantyMonths} onChange={(v) => setNewFields({ ...newFields, warrantyMonths: v })} required />
              <AdminField label="MSRP (optional)" value={newFields.msrp} onChange={(v) => setNewFields({ ...newFields, msrp: v })} />
            </div>
          </div>
        ) : (
          <div className="reveal card p-5" style={{ transitionDelay: '80ms' }}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">Pre-owned details</p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="IMEI / Serial" value={preFields.imeiOrSerial} onChange={(v) => setPreFields({ ...preFields, imeiOrSerial: v })} required />
              <AdminField label="Original retail (USD)" value={preFields.originalRetail} onChange={(v) => setPreFields({ ...preFields, originalRetail: v })} required />
              <div>
                <span className="label">Condition grade</span>
                <select className="input" value={preFields.conditionGrade} onChange={(e) => setPreFields({ ...preFields, conditionGrade: e.target.value })}>
                  <option value="MINT">Mint</option>
                  <option value="EXCELLENT">Excellent</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                </select>
              </div>
              <AdminField label="Condition score (0-10)" value={preFields.conditionScore} onChange={(v) => setPreFields({ ...preFields, conditionScore: v })} required />
              <AdminField label="Graded by" value={preFields.gradedBy} onChange={(v) => setPreFields({ ...preFields, gradedBy: v })} />
              <div className="sm:col-span-2">
                <label className="label">Grading notes</label>
                <textarea className="input" value={preFields.gradingNotes} onChange={(e) => setPreFields({ ...preFields, gradingNotes: e.target.value })} />
              </div>
            </div>
          </div>
        )}

        {error && <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Creating…' : 'Create product →'}
        </button>
      </form>
    </div>
  );
}

function AdminField({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" required={required} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
