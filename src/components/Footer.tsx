'use client';

import React from 'react';
import Link from 'next/link';
import { Sprout, ShieldAlert, Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-neutral-900 text-neutral-300 mt-20 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Brand & Purpose */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                {language === 'hi' ? 'किसान साथी' : 'Kisan Saathi'}
              </span>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              {t.footer.description}
            </p>
          </div>

          {/* Quick Access Links */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {language === 'hi' ? 'त्वरित लिंक' : 'Key Modules'}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Link href="/assistant" className="hover:text-white transition-colors">{t.nav.assistant}</Link>
              <Link href="/scan" className="hover:text-white transition-colors">{t.nav.scan}</Link>
              <Link href="/weather" className="hover:text-white transition-colors">{t.nav.weather}</Link>
              <Link href="/technology" className="hover:text-white transition-colors">{t.nav.technology}</Link>
              <Link href="/economics" className="hover:text-white transition-colors">{t.nav.economics}</Link>
              <Link href="/learn" className="hover:text-white transition-colors">{t.nav.learn}</Link>
              <Link href="/history" className="hover:text-white transition-colors">{t.nav.history}</Link>
              <Link href="/profile" className="hover:text-white transition-colors">{t.nav.profile}</Link>
            </div>
          </div>

          {/* Trust and Safety Notice */}
          <div className="bg-neutral-800/70 p-4 rounded-xl border border-neutral-700/80">
            <div className="flex items-center gap-2 text-amber-400 mb-2 font-semibold text-sm">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{language === 'hi' ? 'महत्वपूर्ण कृषि सुरक्षा सूचना' : 'Agricultural Safety Notice'}</span>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {t.footer.safety_disclaimer}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p className="flex items-center gap-1">
            <span>{t.footer.built_for}</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline" />
          </p>
          <div className="flex gap-4">
            <span>Open-Meteo & ICAR Guidelines</span>
            <span>•</span>
            <span>Private User Data / Row-Level Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
