import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Navigation } from '../components/Navigation';
import * as AuthContextModule from '../context/AuthContext';
import * as LanguageContextModule from '../context/LanguageContext';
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
  });

  it('renders "Profile" deterministically on SSR and never renders "Guest"', () => {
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

    const html = renderToString(<Navigation />);
    expect(html).toContain('Profile');
    expect(html).not.toContain('Guest');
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
      loading: true, // Still loading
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
    // Should still display "Profile" (neutral placeholder) and never "Guest"
    expect(html).toContain('Profile');
    expect(html).not.toContain('Guest');
  });

  it('renders "Profile" when unauthenticated even after loading completes with fallback profile', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null, // Unauthenticated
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
      loading: false, // Done loading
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
    // Signed-out user gets signed-out label (Profile), not Guest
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
});
