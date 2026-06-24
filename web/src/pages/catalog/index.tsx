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
      <div className="reveal mb-8 border-b border-[var(--border)] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
          ◆ Catalog
        </p>
        <h1 className="section-title mt-2 text-[var(--fg)]">
          {filters.type === 'PRE_OWNED'
            ? 'Pre-owned gadgets'
            : filters.type === 'NEW'
              ? 'New gadgets'
              : 'All products'}
        </h1>
        <p className="mt-1 text-sm text-[var(--fg-dim)]">
          <span className="tabular font-semibold text-[var(--fg)]">{data.pagination.total}</span> items
        </p>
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
            <p className="py-16 text-center text-[var(--fg-dim)]">
              <span className="inline-block h-5 w-5 align-middle border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin-slow mr-2" />
              Loading…
            </p>
          ) : data.data.length === 0 ? (
            <p className="py-16 text-center text-[var(--fg-dim)]">No products match these filters.</p>
          ) : (
            <>
              <div className="reveal-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.data.map((p: Product) => (
                  <div key={p.id} className="reveal">
                    <ProductCard product={p} />
                  </div>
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
          <label
            key={opt.value}
            className="group flex cursor-pointer items-center gap-2.5 text-sm transition-colors duration-200 hover:text-[var(--accent)]"
          >
            <input
              type="radio"
              name={title}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="accent-[var(--accent)]"
            />
            <span className={value === opt.value ? 'font-semibold text-[var(--accent)]' : 'text-[var(--fg-dim)]'}>
              {opt.label}
            </span>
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
    <div className="mt-10 flex items-center justify-center gap-2">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onNavigate(p)}
          className={`grid h-9 w-9 place-items-center rounded-sm text-sm font-bold tabular transition-all duration-200 ${
            p === page
              ? 'bg-[var(--accent)] text-white shadow-glow'
              : 'border border-[var(--border)] bg-[var(--bg-card)] text-[var(--fg-dim)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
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
