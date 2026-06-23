import Link from 'next/link';

const footerLinks = {
  shop: [
    { label: 'New Gadgets', href: '/catalog?type=NEW' },
    { label: 'Pre-owned', href: '/catalog?type=PRE_OWNED' },
    { label: 'All Products', href: '/catalog' },
  ],
  company: [
    { label: 'About', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Contact', href: '#' },
  ],
  support: [
    { label: 'Warranty', href: '#' },
    { label: 'Returns', href: '#' },
    { label: 'FAQ', href: '#' },
  ],
};

export default function Footer() {
  return (
    <footer className="relative border-t border-[var(--border)] bg-[var(--bg)]">
      {/* Dot grid overlay */}
      <div className="absolute inset-0 dot-bg opacity-40 pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-8">
        {/* Top brand */}
        <div className="reveal flex flex-col items-start gap-4 mb-12">
          <Link href="/" className="group flex items-center gap-2.5 transition-transform duration-300 hover:scale-105">
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-[var(--accent)] text-[12px] font-black text-white transition-all duration-300 group-hover:shadow-glow group-hover:rotate-3">
              R
            </span>
            <span className="text-base font-bold tracking-[0.06em] text-[var(--fg)] transition-colors duration-200 group-hover:text-[var(--accent)]">
              REVIVE GADGET
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-[var(--fg-dim)]">
            Premium new &amp; certified pre-owned gadgets. Every device tested, graded, and priced fairly.
          </p>
        </div>

        {/* Link columns */}
        <div className="reveal grid grid-cols-2 gap-8 sm:grid-cols-4 mb-12">
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="label mb-3 text-[var(--fg)] capitalize">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="underline-anim text-sm text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="label mb-3 text-[var(--fg)]">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/login" className="underline-anim text-sm text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="underline-anim text-sm text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/account" className="underline-anim text-sm text-[var(--fg-dim)] transition-colors duration-200 hover:text-[var(--accent)]">
                  My orders
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] tracking-[0.08em] text-[var(--fg-faint)] uppercase">
            © {new Date().getFullYear()} Revive Gadget. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[10px] tracking-[0.14em] text-[var(--fg-faint)] uppercase">
              Designed with{' '}
              <span className="inline-block text-[var(--accent)] pulse-dot">●</span>{' '}
              precision
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
