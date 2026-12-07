'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, Heart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Logo } from '@/components/Logo';

export function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="bg-white dark:bg-[#141C16] text-[#5E665D] dark:text-[#AFC0B0] mt-12 border-t border-[#E2E6DF] dark:border-[#2C3D30] transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Brand & Purpose */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Logo size={28} />
              <span className="text-base font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight">
                {language === 'hi' ? 'किसान साथी' : 'Kisan Saathi'}
              </span>
            </div>
            <p className="text-xs text-[#5E665D] dark:text-[#AFC0B0] leading-relaxed">
              {t.footer.description}
            </p>
          </div>

          {/* Quick Access Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-[#1C221D] dark:text-[#EFF5EE] uppercase tracking-wider">
              {language === 'hi' ? 'त्वरित लिंक' : 'Key Modules'}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Link href="/" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{t.nav.home}</Link>
              <Link href="/scan" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{t.nav.scan}</Link>
              <Link href="/weather" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{t.nav.weather}</Link>
              <Link href="/technology" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{language === 'hi' ? 'कृषि यंत्र' : 'Machines'}</Link>
              <Link href="/economics" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{language === 'hi' ? 'बचत हिसाब' : 'Payback'}</Link>
              <Link href="/learn" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{t.nav.learn}</Link>
              <Link href="/history" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{t.nav.history}</Link>
              <Link href="/profile" className="hover:text-[#1E4D2B] dark:hover:text-[#7AD692] transition-colors py-1">{t.nav.profile}</Link>
            </div>
          </div>

          {/* Trust and Safety Notice */}
          <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3.5 rounded-xl border border-[#E2E6DF] dark:border-[#2C3D30] space-y-1.5">
            <div className="flex items-center gap-1.5 text-[#1C221D] dark:text-[#EFF5EE] font-semibold text-xs">
              <ShieldAlert className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span>{language === 'hi' ? 'कृषि सुरक्षा सूचना' : 'Safety Notice'}</span>
            </div>
            <p className="text-[11px] text-[#5E665D] dark:text-[#AFC0B0] leading-relaxed">
              {t.footer.safety_disclaimer}
            </p>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-[#E2E6DF] dark:border-[#2C3D30] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#9CA3AF] dark:text-[#849686] gap-2 text-center sm:text-left">
          <p className="flex items-center justify-center sm:justify-start gap-1">
            <span>{t.footer.built_for}</span>
            <Heart className="w-3 h-3 text-[#1E4D2B] dark:text-[#7AD692] fill-[#1E4D2B] dark:fill-[#7AD692] inline" />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <span>Open-Meteo & ICAR Standards</span>
            <span>•</span>
            <span>Private User Data</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
