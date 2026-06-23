import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const router = useRouter();
  const itemCount = cart?.summary.itemCount ?? 0;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-lg transition-shadow duration-300 hover:shadow-sm">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-5">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5 transition-transform duration-300 hover:scale-105">
          <span className="grid h-8 w-8 place-items-center rounded-sm bg-[var(--accent)] text-[11px] font-black text-white transition-all duration-300 group-hover:shadow-glow group-hover:rotate-3">
            R
          </span>
          <span className="text-sm font-bold tracking-[0.06em] text-[var(--fg)] transition-colors duration-200 group-hover:text-[var(--accent)]">
            REVIVE GADGET
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {[
            { href: '/catalog', label: 'All Products' },
            { href: '/catalog?type=NEW', label: 'New' },
            { href: '/catalog?type=PRE_OWNED', label: 'Pre-owned' },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="underline-anim px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]"
            >
              {l.label}
            </Link>
          ))}
          {user?.role === 'ADMIN' && (
            <Link href="/admin" className="underline-anim px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              Admin
            </Link>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          <Link
            href="/cart"
            className="group relative flex items-center gap-2 rounded-sm px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] transition-all duration-200 hover:bg-[var(--accent-glow)] hover:text-[var(--accent)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:scale-110">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--accent)] px-1 text-[9px] font-bold text-white shadow-sm animate-[pulse-dot_2s_ease-in-out_infinite]">
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-1 ml-1">
              <Link href="/account" className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--fg-dim)] hover:text-[var(--accent)] transition-colors duration-200">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--green)] pulse-dot" />
                {user.fullName}
              </Link>
              <button onClick={handleLogout} className="btn-ghost text-[10px] px-3 py-1.5">
                Log out
              </button>
            </div>
          ) : (
            <Link href="/login" className="btn-primary text-[10px] ml-1">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
