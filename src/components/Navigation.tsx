'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home,
  ScanLine, 
  CloudSun, 
  Cpu, 
  Calculator, 
  BookOpen, 
  History, 
  User, 
  Menu, 
  X,
  Languages,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/Logo';

export function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();
  const { user, profile, loading: authLoading } = useAuth();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close mobile drawer when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { href: '/', label: t.nav.home, icon: Home },
    { href: '/scan', label: t.nav.scan, icon: ScanLine },
    { href: '/weather', label: t.nav.weather, icon: CloudSun },
    { href: '/technology', label: language === 'hi' ? 'यंत्र' : 'Machines', icon: Cpu },
    { href: '/economics', label: language === 'hi' ? 'बचत हिसाब' : 'Payback', icon: Calculator },
    { href: '/learn', label: t.nav.learn, icon: BookOpen },
    { href: '/history', label: t.nav.history, icon: History },
  ];

  // Mobile bottom bar items (5 primary touch targets)
  const mobileBottomItems = [
    { href: '/', label: t.nav.home, icon: Home, isMore: false },
    { href: '/scan', label: t.nav.scan, icon: ScanLine, isMore: false },
    { href: '/weather', label: t.nav.weather, icon: CloudSun, isMore: false },
    { href: '/technology', label: language === 'hi' ? 'यंत्र' : 'Machines', icon: Cpu, isMore: false },
  ];

  const isMoreActive = ['/economics', '/learn', '/history', '/profile'].includes(pathname);

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  // Determine profile button label
  // Deterministic neutral label during SSR and initial client hydration
  let profileLabel = t.nav.profile;
  if (isMounted && !authLoading) {
    if (user) {
      if (profile?.full_name && profile.id !== 'guest-farmer' && !profile.full_name.startsWith('Guest')) {
        profileLabel = profile.full_name.split(' ')[0];
      } else {
        profileLabel = 'Account';
      }
    } else {
      profileLabel = t.nav.profile;
    }
  }

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E6DF]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            
            {/* Logo & Product Name */}
            <Link 
              href="/" 
              className="flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] rounded-lg py-1 pr-2 min-h-[44px]"
              aria-label="Kisan Saathi Home"
            >
              <Logo size={32} />
              <div>
                <span className="text-base sm:text-lg font-bold tracking-tight text-[#1C221D] block leading-tight">
                  {language === 'hi' ? 'किसान साथी' : 'Kisan Saathi'}
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#5E665D] hidden xs:block font-normal leading-none mt-0.5">
                  {language === 'hi' ? 'कृषि साथी' : 'Digital Farming Companion'}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'text-[#1E4D2B] font-semibold bg-[#EDF4E9]'
                        : 'text-[#5E665D] hover:text-[#1C221D] hover:bg-neutral-50'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#1E4D2B]' : 'text-[#5E665D]'}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls: Language Switcher & Profile & Mobile Drawer Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              
              {/* Language Switcher Pill */}
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label="Switch Language / भाषा बदलें"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E2E6DF] bg-[#F7F8F5] text-[#1C221D] text-xs font-medium hover:bg-[#EDF4E9] hover:border-[#4A7C59]/40 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E4D2B] min-h-[44px]"
              >
                <Languages className="w-3.5 h-3.5 text-[#1E4D2B]" />
                <span className="font-semibold">{language === 'en' ? 'हिन्दी' : 'English'}</span>
              </button>

              {/* Profile or Login */}
              <Link
                href="/profile"
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors min-h-[44px] ${
                  pathname === '/profile'
                    ? 'border-[#1E4D2B] text-[#1E4D2B] bg-[#EDF4E9]'
                    : 'border-[#E2E6DF] text-[#1C221D] hover:bg-neutral-50'
                }`}
                aria-label="Farmer Profile"
              >
                <User className="w-3.5 h-3.5 text-[#1E4D2B]" />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {profileLabel}
                </span>
              </Link>

              {/* Mobile Drawer Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-[#5E665D] hover:text-[#1C221D] hover:bg-neutral-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Dropdown / Slide Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" 
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            
            {/* Drawer Body */}
            <div className="fixed top-0 right-0 bottom-0 w-[290px] sm:w-[320px] bg-white z-50 p-4 shadow-2xl flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E6DF]">
                  <div className="flex items-center gap-2">
                    <Logo size={28} />
                    <span className="font-bold text-base text-[#1C221D]">
                      {language === 'hi' ? 'मेनू' : 'Menu'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg text-[#5E665D] hover:text-[#1C221D] hover:bg-neutral-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Nav Links */}
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-colors min-h-[48px] ${
                          isActive
                            ? 'text-[#1E4D2B] font-semibold bg-[#EDF4E9]'
                            : 'text-[#1C221D] hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-[#1E4D2B]' : 'text-[#5E665D]'}`} />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className={`w-4 h-4 ${isActive ? 'text-[#1E4D2B]' : 'text-[#9CA3AF]'}`} />
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="pt-4 border-t border-[#E2E6DF] space-y-2">
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium bg-[#F7F8F5] text-[#1C221D] hover:bg-[#EDF4E9] transition-colors min-h-[44px]"
                >
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-[#1E4D2B]" />
                    <span className="truncate">{profileLabel}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    toggleLanguage();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium border border-[#E2E6DF] text-[#1C221D] hover:bg-[#EDF4E9] transition-colors min-h-[44px]"
                >
                  <div className="flex items-center gap-2.5">
                    <Languages className="w-4 h-4 text-[#1E4D2B]" />
                    <span>{language === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}</span>
                  </div>
                </button>
              </div>

            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar (5 Primary Controls with 48px Touch Targets) */}
      <nav 
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E6DF] px-1.5 py-1 flex items-center justify-around shadow-[0_-2px_10px_rgba(0,0,0,0.03)] pb-[max(0.35rem,env(safe-area-inset-bottom,0px))]"
        aria-label="Mobile Bottom Navigation"
      >
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl min-h-[48px] transition-colors ${
                isActive
                  ? 'text-[#1E4D2B] font-semibold bg-[#EDF4E9]/60'
                  : 'text-[#5E665D] hover:text-[#1C221D]'
              }`}
            >
              <Icon className={`w-4 h-4 mb-1 ${isActive ? 'text-[#1E4D2B]' : 'text-[#5E665D]'}`} />
              <span className="text-[10px] leading-tight text-center truncate max-w-[64px]">{item.label}</span>
            </Link>
          );
        })}

        {/* 5th Action: More Menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl min-h-[48px] transition-colors ${
            isMoreActive
              ? 'text-[#1E4D2B] font-semibold bg-[#EDF4E9]/60'
              : 'text-[#5E665D] hover:text-[#1C221D]'
          }`}
          aria-label="More navigation options"
        >
          <Menu className={`w-4 h-4 mb-1 ${isMoreActive ? 'text-[#1E4D2B]' : 'text-[#5E665D]'}`} />
          <span className="text-[10px] leading-tight text-center">{language === 'hi' ? 'अन्य' : 'More'}</span>
        </button>
      </nav>
    </>
  );
}
