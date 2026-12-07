// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Navigation } from '../components/Navigation';
import * as AuthContextModule from '../context/AuthContext';
import * as LanguageContextModule from '../context/LanguageContext';
import * as ThemeContextModule from '../context/ThemeContext';
import { ThemeProvider } from '../context/ThemeContext';
import { LanguageProvider } from '../context/LanguageContext';
import { en } from '../lib/i18n/en';
import { hi } from '../lib/i18n/hi';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

describe('Navigation Component Hydration & State Determinism', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('renders "Profile" deterministically on SSR, never renders "Guest", and keeps language switch out of top header', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      profile: null,
      loading: true,
      isConfigured: false,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signOut: async () => {},
      updateProfile: async () => ({ success: true }),
    });

    vi.spyOn(LanguageContextModule, 'useLanguage').mockReturnValue({
      language: 'en',
      setLanguage: () => {},
      t: en,
    });

    vi.spyOn(ThemeContextModule, 'useTheme').mockReturnValue({
      theme: 'light',
      setTheme: () => {},
      toggleTheme: () => {},
    });

    const html = renderToString(<Navigation />);
    expect(html).toContain('Profile');
    expect(html).not.toContain('Guest');
    expect(html).toContain('Switch to dark mode');
    expect(html).not.toContain('Switch Language / भाषा बदलें');
  });

  it('renders "Profile" while authentication is loading even if fallback profile is present', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      profile: {
        id: 'guest-farmer',
        user_id: 'guest-farmer',
        full_name: 'Guest Farmer / अतिथि किसान',
        preferred_language: 'en',
        state: 'Haryana',
        district: 'Karnal',
        farm_size: 4,
        farm_size_unit: 'acres',
        crops: [],
        irrigation_method: 'drip',
        soil_type: 'alluvial',
        equipment_budget: 50000,
      },
      loading: true,
      isConfigured: false,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signOut: async () => {},
      updateProfile: async () => ({ success: true }),
    });

    vi.spyOn(LanguageContextModule, 'useLanguage').mockReturnValue({
      language: 'en',
      setLanguage: () => {},
      t: en,
    });

    const html = renderToString(<Navigation />);
    expect(html).toContain('Profile');
    expect(html).not.toContain('Guest');
  });

  it('renders "Profile" when unauthenticated even after loading completes with fallback profile', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      profile: {
        id: 'guest-farmer',
        user_id: 'guest-farmer',
        full_name: 'Guest Farmer / अतिथि किसान',
        preferred_language: 'en',
        state: 'Haryana',
        district: 'Karnal',
        farm_size: 4,
        farm_size_unit: 'acres',
        crops: [],
        irrigation_method: 'drip',
        soil_type: 'alluvial',
        equipment_budget: 50000,
      },
      loading: false,
      isConfigured: false,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signOut: async () => {},
      updateProfile: async () => ({ success: true }),
    });

    vi.spyOn(LanguageContextModule, 'useLanguage').mockReturnValue({
      language: 'en',
      setLanguage: () => {},
      t: en,
    });

    const html = renderToString(<Navigation />);
    expect(html).toContain('Profile');
    expect(html).not.toContain('Guest');
  });

  it('renders Hindi labels deterministically when Hindi is selected', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      profile: null,
      loading: false,
      isConfigured: false,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signOut: async () => {},
      updateProfile: async () => ({ success: true }),
    });

    vi.spyOn(LanguageContextModule, 'useLanguage').mockReturnValue({
      language: 'hi',
      setLanguage: () => {},
      t: hi,
    });

    const html = renderToString(<Navigation />);
    expect(html).toContain('किसान प्रोफ़ाइल');
    expect(html).toContain('होम');
    expect(html).toContain('फसल स्वास्थ्य जांच');
    expect(html).toContain('मौसम व कृषि सलाह');
    expect(html).toContain('यंत्र');
    expect(html).not.toContain('Guest');
  });

  it('opens the mobile 3-line menu drawer outside <header> stacking context and supports theme & language controls', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      profile: null,
      loading: false,
      isConfigured: false,
      signIn: async () => ({ error: null }),
      signUp: async () => ({ error: null }),
      signOut: async () => {},
      updateProfile: async () => ({ success: true }),
    });

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        <ThemeProvider>
          <LanguageProvider>
            <Navigation />
          </LanguageProvider>
        </ThemeProvider>
      );
    });

    const header = container.querySelector('header');
    expect(header).not.toBeNull();

    // Open mobile menu using the top-right 3-line toggle
    const openBtn = container.querySelector('button[aria-label="Open navigation menu"]') as HTMLButtonElement;
    expect(openBtn).not.toBeNull();

    act(() => {
      openBtn.click();
    });

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    // Crucial: drawer must NOT be nested inside <header> (which has sticky + z-40 + backdrop-blur)
    expect(header!.contains(dialog)).toBe(false);
    expect(dialog!.className).toContain('z-[100]');

    // Switch theme to dark from header button
    const themeBtn = container.querySelector('button[aria-label="Switch to dark mode"]') as HTMLButtonElement;
    expect(themeBtn).not.toBeNull();

    act(() => {
      themeBtn.click();
    });

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('kisan_saathi_theme')).toBe('dark');

    // Switch language from drawer Settings control
    const langBtn = dialog!.querySelector('button[aria-label="Switch Language / भाषा बदलें"]') as HTMLButtonElement;
    expect(langBtn).not.toBeNull();

    act(() => {
      langBtn.click();
    });

    expect(localStorage.getItem('kisan_saathi_lang')).toBe('hi');

    // Close drawer
    const closeBtn = dialog!.querySelector('button[aria-label="Close menu"]') as HTMLButtonElement;
    act(() => {
      closeBtn.click();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
