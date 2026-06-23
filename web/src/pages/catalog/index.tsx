import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import type { Product, ProductListResponse } from '../../lib/types';
import ProductCard from '../../components/ProductCard';

interface CatalogProps {
  initial: ProductListResponse;
  filters: {
    type?: 'NEW' | 'PRE_OWNED';
    category?: string;
    brand?: string;
    condition?: string;
    minPrice?: string;
    maxPrice?: string;
    q?: string;
    sort?: string;
  };
}

export default function Catalog({ initial, filters }: CatalogProps) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);

  const updateQuery = (patch: Record<string, string | undefined>) => {
    const q = { ...router.query, ...patch };
    Object.keys(patch).forEach((k) => {
      if (patch[k] === undefined || patch[k] === '') delete q[k];
    });
    router.push({ pathname: router.pathname, query: q }, undefined, { shallow: true });
  };

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.listProducts(router.query as Record<string, string>);
        if (active) setData(res);
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [router.query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {filters.type === 'PRE_OWNED'
            ? 'Pre-owned gadgets'
            : filters.type === 'NEW'
              ? 'New gadgets'
              : 'All products'}
        </h1>
        <p className="text-sm text-slate-600">{data.pagination.total} items</p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Filters */}
        <aside className="lg:w-64 lg:shrink-0">
          <div className="card space-y-4 p-4 lg:sticky lg:top-20">
            <FilterGroup
              title="Type"
              options={[
                { value: '', label: 'All' },
                { value: 'NEW', label: 'New' },
                { value: 'PRE_OWNED', label: 'Pre-owned' },
              ]}
              value={(filters.type as string) ?? ''}
              onChange={(v) => updateQuery({ type: v || undefined })}
            />

            <FilterGroup
              title="Condition"
              options={[
                { value: '', label: 'Any' },
                { value: 'MINT', label: 'Mint' },
                { value: 'EXCELLENT', label: 'Excellent' },
                { value: 'GOOD', label: 'Good' },
                { value: 'FAIR', label: 'Fair' },
              ]}
              value={(filters.condition as string) ?? ''}
              onChange={(v) => updateQuery({ condition: v || undefined })}
            />

            <div>
              <p className="label">Search</p>
              <input
                className="input"
                placeholder="Search…"
                defaultValue={(filters.q as string) ?? ''}
                onBlur={(e) => updateQuery({ q: e.target.value || undefined })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="label">Min $</p>
                <input
                  type="number"
                  className="input"
                  placeholder="0"
                  defaultValue={(filters.minPrice as string) ?? ''}
                  onBlur={(e) => updateQuery({ minPrice: e.target.value || undefined })}
                />
              </div>
              <div>
                <p className="label">Max $</p>
                <input
                  type="number"
                  className="input"
                  placeholder="5000"
                  defaultValue={(filters.maxPrice as string) ?? ''}
                  onBlur={(e) => updateQuery({ maxPrice: e.target.value || undefined })}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-end">
            <select
              className="input max-w-[14rem]"
              value={(filters.sort as string) ?? 'newest'}
              onChange={(e) => updateQuery({ sort: e.target.value })}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name_asc">Name A–Z</option>
            </select>
          </div>

          {loading ? (
            <p className="py-16 text-center text-slate-500">Loading…</p>
          ) : data.data.length === 0 ? (
            <p className="py-16 text-center text-slate-500">No products match these filters.</p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.data.map((p: Product) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              <Pagination
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                onNavigate={(page) => updateQuery({ page: String(page) })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="label">{title}</p>
      <div className="space-y-1">
        {options.map((opt) => (
          <label key={opt.value} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="radio"
              name={title}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
            <span className="text-slate-700">{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onNavigate,
}: {
  page: number;
  totalPages: number;
  onNavigate: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onNavigate(p)}
          className={`grid h-9 w-9 place-items-center rounded-lg text-sm font-medium ${
            p === page ? 'bg-brand-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
}

export const getServerSideProps: GetServerSideProps<CatalogProps> = async ({ query }) => {
  const filters: CatalogProps['filters'] = {
    type: (query.type as 'NEW' | 'PRE_OWNED') || null,
    category: (query.category as string) || null,
    brand: (query.brand as string) || null,
    condition: (query.condition as string) || null,
    minPrice: (query.minPrice as string) || null,
    maxPrice: (query.maxPrice as string) || null,
    q: (query.q as string) || null,
    sort: (query.sort as string) || null,
  };
  try {
    const initial = await api.listProducts(query as Record<string, string>);
    return { props: { initial, filters } };
  } catch {
    return {
      props: {
        initial: { data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false, hasPrev: false } },
        filters,
      },
    };
  }
}

// Re-export for shallow routing link to /catalog with no query.
export const LinkToCatalog = () => <Link href="/catalog">Catalog</Link>;
