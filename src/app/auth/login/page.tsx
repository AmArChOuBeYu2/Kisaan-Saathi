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
    <div className="max-w-md mx-auto py-10 px-4 space-y-6">
      
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#EDF4E9] text-[#1E4D2B] border border-[#4A7C59]/30 flex items-center justify-center mx-auto">
          <Sprout className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#1C221D] tracking-tight">
          {language === 'hi' ? 'किसान साथी में साइन इन करें' : 'Sign in to Kisan Saathi'}
        </h1>
        <p className="text-xs text-[#556358]">
          {language === 'hi' ? 'अपनी सहेजी गई फसल रिपोर्ट और मौसम इतिहास देखें' : 'Access your saved crop reports, farm profile, and history.'}
        </p>
      </div>

      {!isConfigured && (
        <div className="p-3 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-xs space-y-1">
          <p className="font-semibold">Demonstration / Local Mode</p>
          <p>Supabase credentials are not yet configured in environment variables. You can enter any email to try the application immediately.</p>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 bg-red-50 text-red-900 border border-red-200 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-[#DCE4D8] rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#556358] mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="farmer@example.com"
            className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] text-base sm:text-sm text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#556358] mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] text-base sm:text-sm text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1E4D2B] hover:bg-[#163920] text-white font-medium text-sm shadow-xs transition-colors disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <LogIn className="w-4 h-4" />
          )}
          <span>{language === 'hi' ? 'साइन इन करें' : 'Sign In'}</span>
        </button>

        <div className="pt-2 text-center text-xs text-[#556358]">
          <span>{language === 'hi' ? 'नया खाता बनाना चाहते हैं?' : "Don't have an account?"} </span>
          <Link href="/auth/register" className="text-[#1E4D2B] font-semibold hover:underline">
            {language === 'hi' ? 'पंजीकरण करें' : 'Register here'}
          </Link>
        </div>
      </form>

    </div>
  );
}
