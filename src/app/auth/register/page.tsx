'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sprout, UserPlus, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, isConfigured } = useAuth();
  const { language } = useLanguage();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { error: signUpError } = await signUp(email, password, name);
      if (signUpError) {
        setError(signUpError);
      } else {
        router.push('/profile');
      }
    } catch (err: any) {
      setError(err.message || "Failed to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-6">
      
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1E4D2B] dark:text-[#7AD692] border border-[#4A7C59]/30 dark:border-[#2C3D30] flex items-center justify-center mx-auto">
          <Sprout className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight">
          {language === 'hi' ? 'किसान साथी पर नया खाता बनाएं' : 'Create Farmer Account'}
        </h1>
        <p className="text-xs text-[#556358] dark:text-[#AFC0B0]">
          {language === 'hi' ? 'निशुल्क पंजीकरण और सुरक्षित किसान प्रोफ़ाइल' : 'Free registration and private agricultural record keeping.'}
        </p>
      </div>

      {!isConfigured && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/45 text-amber-900 dark:text-amber-100 border border-amber-200 dark:border-amber-700/50 rounded-xl text-xs space-y-1">
          <p className="font-semibold">Demonstration / Local Mode</p>
          <p>Supabase credentials are not yet configured in environment variables. You can register locally to test immediately.</p>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 bg-red-50 dark:bg-red-950/45 text-red-900 dark:text-red-200 border border-red-200 dark:border-red-800/50 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
            Full Name / पूरा नाम
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ramesh Kumar"
            className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-base sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="farmer@example.com"
            className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-base sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
            Password (at least 6 characters)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-base sm:text-sm text-[#1C221D] dark:text-[#EFF5EE] focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163920] dark:hover:bg-[#2C7841] text-white font-medium text-sm shadow-xs transition-colors disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          <span>{language === 'hi' ? 'खाता बनाएं' : 'Register Account'}</span>
        </button>

        <div className="pt-2 text-center text-xs text-[#556358] dark:text-[#AFC0B0]">
          <span>{language === 'hi' ? 'पहले से खाता है?' : 'Already have an account?'} </span>
          <Link href="/auth/login" className="text-[#1E4D2B] dark:text-[#7AD692] font-semibold hover:underline">
            {language === 'hi' ? 'साइन इन करें' : 'Sign In'}
          </Link>
        </div>
      </form>

    </div>
  );
}
