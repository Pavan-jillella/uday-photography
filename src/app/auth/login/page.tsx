'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import { login } from '@/lib/actions';

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginSkeleton() {
  return (
    <section className="min-h-screen flex items-center justify-center px-6 bg-bg">
      <div className="max-w-md w-full animate-pulse">
        <div className="w-16 h-16 rounded-2xl bg-bg-light mx-auto mb-6" />
        <div className="h-8 bg-bg-light rounded-lg w-48 mx-auto mb-2" />
        <div className="h-4 bg-bg-light rounded w-64 mx-auto mb-10" />
        <div className="h-12 bg-bg-light rounded-xl mb-5" />
        <div className="h-12 bg-bg-light rounded-xl mb-5" />
        <div className="h-12 bg-bg-light rounded-xl" />
      </div>
    </section>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/admin';
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set('redirect', redirectTo);

    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <section className="min-h-screen flex items-center justify-center px-6 bg-bg">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-bg-light border border-border flex items-center justify-center mx-auto mb-6">
            <Lock size={22} className="text-gold" />
          </div>
          <h1 className="font-serif text-4xl text-text-primary mb-2">
            Admin <span className="italic text-gold">Login</span>
          </h1>
          <p className="text-text-tertiary text-sm">
            Sign in to manage your photography business.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
            <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block">
              Email
            </label>
            <input
              type="email"
              name="email"
              required
              className="input-apple"
              placeholder="admin@udayphotography.com"
              autoComplete="email"
            />
          </div>

          <div>
            <label className="text-text-tertiary text-xs tracking-wider uppercase mb-2 block">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              className="input-apple"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-sm disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-text-tertiary text-sm hover:text-gold transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Site
          </Link>
        </div>
      </div>
    </section>
  );
}
