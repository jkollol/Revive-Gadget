import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../lib/auth';
import { ApiError } from '../lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const next = (router.query.next as string) || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password);
      router.push(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <div className="reveal card p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">◆ Welcome back</p>
        <h1 className="section-title mt-2 text-[var(--fg)]">Sign in</h1>
        <p className="mt-2 text-sm text-[var(--fg-dim)]">
          New here?{' '}
          <Link href="/register" className="underline-anim font-semibold text-[var(--accent)]">
            Create an account
          </Link>
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="label">Email</span>
            <input type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Password</span>
            <input type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && (
            <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span className="font-semibold">Error:</span> {error}
            </div>
          )}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'Signing in…' : 'Sign in →'}
          </button>
        </form>

        <div className="mt-6 rounded-sm border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--fg-dim)]">Demo credentials</p>
          <p className="mt-1 text-xs text-[var(--fg-dim)]">Admin: admin@gadgethub.test / Admin#1234</p>
          <p className="text-xs text-[var(--fg-dim)]">Customer: alice@gadgethub.test / Alice#1234</p>
        </div>
      </div>
    </div>
  );
}
