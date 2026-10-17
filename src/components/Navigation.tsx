'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Sprout, 
  MessageSquare, 
  ScanLine, 
  CloudSun, 
  Cpu, 
  Calculator, 
  BookOpen, 
  History, 
  User, 
  Menu, 
  X,
  Languages
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';

export function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { profile } = useAuth();

  const navItems = [
    { href: '/', label: t.nav.home, icon: Sprout },
    { href: '/assistant', label: t.nav.assistant, icon: MessageSquare },
    { href: '/scan', label: t.nav.scan, icon: ScanLine },
    { href: '/weather', label: t.nav.weather, icon: CloudSun },
    { href: '/technology', label: t.nav.technology, icon: Cpu },
    { href: '/economics', label: t.nav.economics, icon: Calculator },
    { href: '/learn', label: t.nav.learn, icon: BookOpen },
    { href: '/history', label: t.nav.history, icon: History },
  ];

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Identity */}
          <Link 
            href="/" 
            className="flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-700 rounded-lg p-1"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center shadow-sm">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-emerald-950 block leading-tight">
                {language === 'hi' ? 'किसान साथी' : 'Kisan Saathi'}
              </span>
              <span className="text-xs text-neutral-600 block font-medium">
                {language === 'hi' ? 'कृषि साथी' : 'Farming Companion'}
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-900 font-semibold'
                      : 'text-neutral-700 hover:text-emerald-900 hover:bg-neutral-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-800' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Language Switcher & Profile */}
          <div className="flex items-center gap-2">
            
            {/* Language Switcher Pill */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch Language / भाषा बदलें"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-semibold hover:bg-emerald-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <Languages className="w-3.5 h-3.5 text-emerald-700" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Profile Link */}
            <Link
              href="/profile"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                pathname === '/profile'
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <User className="w-4 h-4 text-emerald-800" />
              <span className="hidden sm:inline">
                {profile?.full_name ? profile.full_name.split(' ')[0] : t.nav.profile}
              </span>
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="xl:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-base font-medium ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-900 font-semibold border-l-4 border-emerald-700'
                    : 'text-neutral-800 hover:bg-neutral-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-800' : 'text-neutral-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
