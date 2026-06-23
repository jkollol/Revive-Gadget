import { ReactNode } from 'react';
import Head from 'next/head';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <>
      <Head>
        <title>{title ? `${title} · Revive Gadget` : 'Revive Gadget · New & Pre-owned Gadgets'}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Premium new & certified pre-owned gadgets. Every device tested, graded, and dynamically priced." />
        <link rel="icon" href="/favicon.svg" />
      </Head>
      <div className="flex min-h-screen flex-col bg-[var(--bg)]">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </>
  );
}
