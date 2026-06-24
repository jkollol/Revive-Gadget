import { GetServerSideProps } from 'next';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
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
    <div className="overflow-hidden">
      <Hero />
      <Marquee />
      <StatsBand />
      <FeaturedSection products={featured} />
      <PreownedSection products={preowned} />
      <ValueProps />
      <CtaBanner />
    </div>
  );
}

/* ---------------------------------------------------------------
   HERO — giant 50pt+ "REVIVE GADGET" dot-matrix branding
   --------------------------------------------------------------- */
function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--px', String(x));
        el.style.setProperty('--py', String(y));
      });
    };
    el.addEventListener('mousemove', onMove);
    return () => el.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative isolate overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]"
      style={{ '--px': 0, '--py': 0 } as React.CSSProperties}
    >
      {/* Layered dot grid backgrounds with parallax */}
      <div
        className="absolute inset-0 dot-bg-accent opacity-60 pointer-events-none"
        style={{ transform: 'translate(calc(var(--px) * -12px), calc(var(--py) * -12px))' }}
      />
      <div
        className="absolute inset-0 grid-bg opacity-70 pointer-events-none"
        style={{ transform: 'translate(calc(var(--px) * 20px), calc(var(--py) * 20px))' }}
      />
      {/* Floating orange blobs */}
      <div className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-[var(--accent-glow-strong)] blur-3xl animate-float" />
      <div
        className="pointer-events-none absolute right-0 bottom-10 h-80 w-80 rounded-full bg-[var(--accent-glow)] blur-3xl animate-float"
        style={{ animationDelay: '1.5s' }}
      />

      <div className="relative mx-auto max-w-7xl px-5 pt-20 pb-24 sm:pt-28 sm:pb-32">
        {/* Eyebrow */}
        <div className="animate-fade-up flex items-center gap-3 mb-8">
          <span className="inline-flex h-2 w-2 rounded-full bg-[var(--accent)] pulse-dot" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--fg-dim)]">
            New · Pre-owned · Certified
          </span>
        </div>

        {/* MEGA BRAND — 50pt base, scales to ~136px on wide screens */}
        <h1 className="hero-mega animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <span className="block hero-outline">REVIVE</span>
          <span className="block hero-stroke-accent">
            GADGET<span className="text-[var(--fg)]">.</span>
          </span>
        </h1>

        <p
          className="animate-fade-up mt-8 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--fg-dim)]"
          style={{ animationDelay: '0.25s' }}
        >
          Premium gadgets, reborn. Every pre-owned device is graded across{' '}
          <span className="font-semibold text-[var(--fg)]">30+ checkpoints</span>, dynamically priced,
          and backed by our revive guarantee. New gear? Handpicked and warrantied.
        </p>

        <div className="animate-fade-up mt-10 flex flex-wrap items-center gap-3" style={{ animationDelay: '0.4s' }}>
          <Link href="/catalog?type=PRE_OWNED" className="btn-primary px-7 py-3.5 text-[11px]">
            Shop Pre-owned →
          </Link>
          <Link href="/catalog?type=NEW" className="btn-secondary px-7 py-3.5 text-[11px]">
            Shop New
          </Link>
          <Link href="/catalog" className="btn-ghost px-5 py-3.5 text-[11px]">
            Browse all
          </Link>
        </div>

        {/* Floating spec chips */}
        <div className="animate-fade-up mt-14 flex flex-wrap gap-3" style={{ animationDelay: '0.55s' }}>
          {[
            { k: '30+', v: 'Test checkpoints' },
            { k: 'A–F', v: 'Condition grades' },
            { k: '∞', v: 'Price history' },
            { k: '12mo', v: 'Warranty avail.' },
          ].map((c) => (
            <div
              key={c.v}
              className="tilt-card group flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 shadow-sm transition-all duration-300 hover:border-[var(--accent)] hover:-translate-y-0.5"
            >
              <span className="text-xl font-extrabold text-[var(--accent)] tabular transition-transform duration-300 group-hover:scale-110">
                {c.k}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)]">
                {c.v}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom edge sweep */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent" />
    </section>
  );
}

/* ---------------------------------------------------------------
   MARQUEE — endless ticker of brand names
   --------------------------------------------------------------- */
function Marquee() {
  const items = [
    'SONY', 'APPLE', 'ACER', 'LOGITECH', 'SAMSUNG', 'BOSE', 'JBL', 'SENNHEISER',
    'SONY', 'APPLE', 'ACER', 'LOGITECH', 'SAMSUNG', 'BOSE', 'JBL', 'SENNHEISER',
  ];
  return (
    <section className="border-b border-[var(--border)] bg-[var(--bg)] py-6 overflow-hidden">
      <div className="flex w-max animate-marquee gap-12">
        {items.map((b, i) => (
          <span key={i} className="ticker text-[var(--fg-faint)] hover:text-[var(--accent)] transition-colors duration-300">
            {b} <span className="text-[var(--accent)] mx-4">●</span>
          </span>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   STATS BAND — animated counters
   --------------------------------------------------------------- */
function StatsBand() {
  const stats = [
    { target: 2, suffix: '+', label: 'Devices revived' },
    { target: 30, suffix: '+', label: 'Checkpoints' },
    { target: 100, suffix: '%', label: 'Tested' },
    { target: 12, suffix: 'mo', label: 'Warranty' },
  ];
  return (
    <section className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="reveal-stagger grid grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="reveal text-center">
              <p className="stat-num text-[var(--accent)]">
                <Counter target={s.target} />
                {s.suffix}
              </p>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-dim)]">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Counter({ target }: { target: number }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1200;
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setN(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      });
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);
  return <span ref={ref} className="tabular">{n}</span>;
}

/* ---------------------------------------------------------------
   FEATURED SECTION
   --------------------------------------------------------------- */
function FeaturedSection({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="reveal mb-10 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
            ◆ Featured
          </p>
          <h2 className="section-title mt-2 text-[var(--fg)]">New arrivals</h2>
        </div>
        <Link href="/catalog?type=NEW" className="btn-secondary text-[10px] whitespace-nowrap">
          View all →
        </Link>
      </div>
      {products.length === 0 ? (
        <p className="reveal text-sm text-[var(--fg-dim)]">No new products yet.</p>
      ) : (
        <div className="reveal-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <div key={p.id} className="reveal">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------
   PRE-OWNED SECTION
   --------------------------------------------------------------- */
function PreownedSection({ products }: { products: Product[] }) {
  return (
    <section className="relative border-y border-[var(--border)] bg-[var(--bg-elevated)]">
      <div className="absolute inset-0 dot-bg opacity-50 pointer-events-none" />
      <div className="relative mx-auto max-w-7xl px-5 py-20">
        <div className="reveal mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
              ◆ Certified Pre-owned
            </p>
            <h2 className="section-title mt-2 text-[var(--fg)]">Revived &amp; ready</h2>
            <p className="mt-2 max-w-lg text-sm text-[var(--fg-dim)]">
              Each unit is one-of-a-kind — graded, tested, and dynamically priced. When it&apos;s gone, it&apos;s gone.
            </p>
          </div>
          <Link href="/catalog?type=PRE_OWNED" className="btn-secondary text-[10px] whitespace-nowrap">
            View all →
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="reveal text-sm text-[var(--fg-dim)]">No pre-owned products yet.</p>
        ) : (
          <div className="reveal-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <div key={p.id} className="reveal">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   VALUE PROPS
   --------------------------------------------------------------- */
function ValueProps() {
  const props = [
    {
      title: 'Tested across 30+ checkpoints',
      body: 'Battery, screen, sensors, buttons, audio — every subsystem verified before listing.',
      icon: <path d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" />,
    },
    {
      title: 'Dynamic, fair pricing',
      body: 'Our engine blends condition × age × market signal. Every adjustment is logged.',
      icon: <path d="M3 3v18h18M7 14l4-4 4 4 5-5" />,
    },
    {
      title: 'Order snapshots',
      body: 'Your receipt never changes — we freeze name, price, and condition at checkout.',
      icon: <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16l7-3 7 3z" />,
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-20">
      <div className="reveal mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Why Revive</p>
        <h2 className="section-title mt-2 text-[var(--fg)]">Built on trust</h2>
      </div>
      <div className="reveal-stagger grid grid-cols-1 gap-6 md:grid-cols-3">
        {props.map((p) => (
          <div key={p.title} className="reveal card-hover p-6">
            <div className="mb-5 inline-grid h-12 w-12 place-items-center rounded-lg bg-[var(--accent-glow)] text-[var(--accent)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {p.icon}
              </svg>
            </div>
            <h3 className="text-base font-bold text-[var(--fg)]">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--fg-dim)]">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   CTA BANNER
   --------------------------------------------------------------- */
function CtaBanner() {
  return (
    <section className="border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto max-w-7xl px-5 py-20">
        <div className="reveal relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 sm:p-16">
          <div className="absolute inset-0 dot-bg-accent opacity-50 pointer-events-none" />
          <div className="pointer-events-none absolute -right-10 -top-10 h-60 w-60 rounded-full bg-[var(--accent-glow-strong)] blur-3xl" />
          <div className="relative">
            <h2 className="hero-mega text-[clamp(2.5rem,7vw,5rem)]">
              <span className="hero-outline">REVIVE</span>{' '}
              <span className="hero-stroke-accent">YOUR GEAR.</span>
            </h2>
            <p className="mt-6 max-w-xl text-base text-[var(--fg-dim)]">
              Create an account for early access to fresh revives and member-only pricing.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary px-7 py-3.5 text-[11px]">
                Create account →
              </Link>
              <Link href="/catalog" className="btn-secondary px-7 py-3.5 text-[11px]">
                Start browsing
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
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
