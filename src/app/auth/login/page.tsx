'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sprout, LogIn, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function LoginPage() {
  const router = useRouter();
  const { signIn, isConfigured } = useAuth();
  const { language } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        setError(signInError);
      } else {
        router.push('/profile');
      }
    } catch (err: any) {
      setError(err.message || "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6">
      
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-emerald-800 text-white flex items-center justify-center mx-auto shadow-sm">
          <Sprout className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
          {language === 'hi' ? 'किसान साथी में साइन इन करें' : 'Sign in to Kisan Saathi'}
        </h1>
        <p className="text-xs text-neutral-600">
          {language === 'hi' ? 'अपनी सहेजी गई फसल रिपोर्ट और मौसम इतिहास देखें' : 'Access your saved crop reports, farm profile, and history.'}
        </p>
      </div>

      {!isConfigured && (
        <div className="p-3 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs space-y-1">
          <p className="font-bold">Demonstration / Local Mode</p>
          <p>Supabase credentials are not yet configured in environment variables. You can enter any email to try the application immediately.</p>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 bg-red-50 text-red-900 border border-red-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-bold text-neutral-800 mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="farmer@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-neutral-800 mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <LogIn className="w-4 h-4" />
          )}
          <span>{language === 'hi' ? 'साइन इन करें' : 'Sign In'}</span>
        </button>

        <div className="pt-2 text-center text-xs text-neutral-600">
          <span>{language === 'hi' ? 'नया खाता बनाना चाहते हैं?' : "Don't have an account?"} </span>
          <Link href="/auth/register" className="text-emerald-800 font-bold hover:underline">
            {language === 'hi' ? 'पंजीकरण करें' : 'Register here'}
          </Link>
        </div>
      </form>

    </div>
  );
}
