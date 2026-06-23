import Link from 'next/link';
import type { Product } from '../lib/types';
import { formatPrice, conditionColor } from '../lib/format';

export default function ProductCard({ product }: { product: Product }) {
  const isPreowned = product.type === 'PRE_OWNED';
  const image = product.images[0];
  const grade = product.preownedDetail?.conditionGrade;

  return (
    <Link href={`/product/${product.slug}`} className="card-hover group flex flex-col overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-[var(--bg-elevated)] img-reveal">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="grid h-full w-full place-items-center">
            <div className="dot-bg flex h-20 w-20 items-center justify-center rounded-lg opacity-60">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--fg-faint)]">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </div>
          </div>
        )}
        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {isPreowned ? (
            <span className="badge border border-[var(--accent)]/30 bg-[var(--accent-glow)] text-[var(--accent)] backdrop-blur-sm">
              Pre-owned
            </span>
          ) : (
            <span className="badge border border-[var(--green)]/30 bg-[var(--green-glow)] text-[var(--green)] backdrop-blur-sm">
              New
            </span>
          )}
          {grade && (
            <span className={`badge backdrop-blur-sm ${conditionColor(grade)}`}>{grade}</span>
          )}
        </div>
        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            View details →
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--fg-faint)] transition-colors duration-200 group-hover:text-[var(--accent)]">
          {product.brand}
        </p>
        <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-[var(--fg)] transition-colors duration-200 group-hover:text-[var(--accent)]">
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <span className="text-lg font-extrabold text-[var(--fg)] tabular">
              {formatPrice(product.price, product.currency)}
            </span>
            {isPreowned && product.preownedDetail && (
              <span className="ml-2 text-xs text-[var(--fg-faint)] line-through tabular">
                {formatPrice(product.preownedDetail.originalRetail)}
              </span>
            )}
          </div>
          {isPreowned && product.preownedDetail?.isSold ? (
            <span className="badge border border-red-300 bg-red-50 text-red-700">Sold</span>
          ) : (
            <span className="badge border border-[var(--green)]/30 bg-[var(--green-glow)] text-[var(--green)]">
              In stock
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
