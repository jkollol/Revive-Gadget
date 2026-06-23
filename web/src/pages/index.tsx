import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { api } from '../lib/api';
import type { Product } from '../lib/types';
import ProductCard from '../components/ProductCard';

export default function Home({
  featured,
  preowned,
}: {
  featured: Product[];
  preowned: Product[];
}) {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Premium gadgets, new &amp; expertly refurbished.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-brand-50">
            Every pre-owned device is graded, tested across 30+ checkpoints, and dynamically
            priced for fair value.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/catalog?type=NEW" className="btn bg-white text-brand-700 hover:bg-brand-50">
              Shop new
            </Link>
            <Link
              href="/catalog?type=PRE_OWNED"
              className="btn border border-white/40 bg-transparent text-white hover:bg-white/10"
            >
              Shop pre-owned
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12">
        <section>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Featured</h2>
            <Link href="/catalog" className="text-sm font-semibold text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Certified pre-owned</h2>
            <Link
              href="/catalog?type=PRE_OWNED"
              className="text-sm font-semibold text-brand-600 hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {preowned.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  try {
    const [featuredRes, preownedRes] = await Promise.all([
      api.listProducts({ featured: 'true', limit: 4 }),
      api.listProducts({ type: 'PRE_OWNED', limit: 4 }),
    ]);
    return { props: { featured: featuredRes.data, preowned: preownedRes.data } };
  } catch {
    return { props: { featured: [], preowned: [] } };
  }
};
