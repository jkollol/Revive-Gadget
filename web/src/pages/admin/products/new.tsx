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

  const [base, setBase] = useState({
    name: '',
    slug: '',
    brand: '',
    model: '',
    category: '',
    description: '',
    basePrice: '',
    imageUrl: '',
  });

  const [newFields, setNewFields] = useState({
    sku: '',
    stockQuantity: '0',
    reorderThreshold: '5',
    warrantyMonths: '12',
    msrp: '',
  });

  const [preFields, setPreFields] = useState({
    imeiOrSerial: '',
    conditionGrade: 'EXCELLENT',
    conditionScore: '8.5',
    originalRetail: '',
    gradedBy: '',
    gradingNotes: '',
  });

  const slugify = (s: string) =>
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = {
        type,
        name: base.name,
        slug: base.slug || slugify(base.name),
        brand: base.brand,
        model: base.model,
        category: base.category,
        description: base.description,
        basePrice: Number(base.basePrice),
        status: 'ACTIVE',
        images: base.imageUrl ? [base.imageUrl] : [],
        tags: [],
      };

      if (type === 'NEW') {
        payload.newDetail = {
          sku: newFields.sku,
          stockQuantity: Number(newFields.stockQuantity),
          reorderThreshold: Number(newFields.reorderThreshold),
          warrantyMonths: Number(newFields.warrantyMonths),
          msrp: newFields.msrp ? Number(newFields.msrp) : undefined,
          warrantyOptions: [],
        };
      } else {
        payload.preownedDetail = {
          imeiOrSerial: preFields.imeiOrSerial,
          conditionGrade: preFields.conditionGrade,
          conditionScore: Number(preFields.conditionScore),
          originalRetail: Number(preFields.originalRetail),
          gradedBy: preFields.gradedBy || undefined,
          gradingNotes: preFields.gradingNotes || undefined,
        };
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
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/admin" className="text-sm font-medium text-brand-600 hover:underline">
        ← Back to admin
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Add product</h1>

      <form onSubmit={submit} className="mt-6 space-y-6">
        <div className="card p-5">
          <div className="mb-4 flex gap-2">
            {(['NEW', 'PRE_OWNED'] as Type[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                  type === t
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-300 bg-white text-slate-600'
                }`}
              >
                {t === 'NEW' ? 'New' : 'Pre-owned'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" value={base.name} onChange={(v) => setBase({ ...base, name: v })} required />
            <Field label="Slug (optional — auto from name)" value={base.slug}
              onChange={(v) => setBase({ ...base, slug: slugify(v) })} />
            <Field label="Brand" value={base.brand} onChange={(v) => setBase({ ...base, brand: v })} required />
            <Field label="Model" value={base.model} onChange={(v) => setBase({ ...base, model: v })} required />
            <Field label="Category" value={base.category} onChange={(v) => setBase({ ...base, category: v })} required />
            <Field label="Image URL" value={base.imageUrl} onChange={(v) => setBase({ ...base, imageUrl: v })} />
            <Field label={type === 'NEW' ? 'Base price (USD)' : 'Initial asking price (USD)'}
              value={base.basePrice}
              onChange={(v) => setBase({ ...base, basePrice: v })} required />
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea
                className="input min-h-[100px]"
                required
                value={base.description}
                onChange={(e) => setBase({ ...base, description: e.target.value })}
              />
            </div>
          </div>
        </div>

        {type === 'NEW' ? (
          <div className="card p-5">
            <h2 className="mb-4 font-semibold text-slate-900">New product details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="SKU" value={newFields.sku} onChange={(v) => setNewFields({ ...newFields, sku: v })} required />
              <Field label="Stock quantity" value={newFields.stockQuantity}
                onChange={(v) => setNewFields({ ...newFields, stockQuantity: v })} required />
              <Field label="Reorder threshold" value={newFields.reorderThreshold}
                onChange={(v) => setNewFields({ ...newFields, reorderThreshold: v })} required />
              <Field label="Warranty (months)" value={newFields.warrantyMonths}
                onChange={(v) => setNewFields({ ...newFields, warrantyMonths: v })} required />
              <Field label="MSRP (optional)" value={newFields.msrp}
                onChange={(v) => setNewFields({ ...newFields, msrp: v })} />
            </div>
          </div>
        ) : (
          <div className="card p-5">
            <h2 className="mb-4 font-semibold text-slate-900">Pre-owned details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="IMEI / Serial" value={preFields.imeiOrSerial}
                onChange={(v) => setPreFields({ ...preFields, imeiOrSerial: v })} required />
              <Field label="Original retail (USD)" value={preFields.originalRetail}
                onChange={(v) => setPreFields({ ...preFields, originalRetail: v })} required />
              <div>
                <span className="label">Condition grade</span>
                <select
                  className="input"
                  value={preFields.conditionGrade}
                  onChange={(e) => setPreFields({ ...preFields, conditionGrade: e.target.value })}
                >
                  <option value="MINT">Mint</option>
                  <option value="EXCELLENT">Excellent</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                </select>
              </div>
              <Field label="Condition score (0-10)" value={preFields.conditionScore}
                onChange={(v) => setPreFields({ ...preFields, conditionScore: v })} required />
              <Field label="Graded by" value={preFields.gradedBy}
                onChange={(v) => setPreFields({ ...preFields, gradedBy: v })} />
              <div className="sm:col-span-2">
                <label className="label">Grading notes</label>
                <textarea
                  className="input"
                  value={preFields.gradingNotes}
                  onChange={(e) => setPreFields({ ...preFields, gradingNotes: e.target.value })}
                />
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          {submitting ? 'Creating…' : 'Create product'}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        className="input"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
