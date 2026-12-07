'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  User, 
  MapPin, 
  Sprout, 
  Droplet, 
  CheckCircle2, 
  AlertCircle,
  Save,
  LogOut,
  LogIn,
  Settings,
  Languages,
  Sun,
  Moon
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { INDIAN_AGRICULTURAL_REGIONS } from '@/lib/constants/indian-states';
import { CROPS_CATALOG, SOIL_TYPES, IRRIGATION_METHODS } from '@/lib/constants/crops';

export default function ProfilePage() {
  const { t, language, setLanguage } = useLanguage();
  const { user, profile, updateProfile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [prefLang, setPrefLang] = useState<'en' | 'hi'>(profile?.preferred_language || language);
  const [selectedState, setSelectedState] = useState(profile?.state || 'Haryana');
  const [selectedDistrict, setSelectedDistrict] = useState(profile?.district || 'Karnal');
  const [village, setVillage] = useState(profile?.village || '');
  const [farmSize, setFarmSize] = useState<number>(profile?.farm_size || 4);
  const [farmUnit, setFarmUnit] = useState<'acres' | 'bigha' | 'hectares' | 'guntha'>(profile?.farm_size_unit || 'acres');
  const [primaryCrop, setPrimaryCrop] = useState(profile?.crops?.[0]?.name || 'Wheat');
  const [primaryStage, setPrimaryStage] = useState<'sowing' | 'vegetative' | 'flowering' | 'fruiting' | 'harvesting'>(profile?.crops?.[0]?.stage || 'vegetative');
  const [irrigation, setIrrigation] = useState(profile?.irrigation_method || 'drip');
  const [soil, setSoil] = useState(profile?.soil_type || 'alluvial');
  const [budget, setBudget] = useState<number>(profile?.equipment_budget || 50000);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync state if profile changes
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setSelectedState(profile.state || 'Haryana');
      setSelectedDistrict(profile.district || 'Karnal');
      setVillage(profile.village || '');
      setFarmSize(profile.farm_size || 4);
      setFarmUnit(profile.farm_size_unit || 'acres');
      if (profile.crops?.[0]) {
        setPrimaryCrop(profile.crops[0].name);
        setPrimaryStage(profile.crops[0].stage);
      }
      if (profile.irrigation_method) setIrrigation(profile.irrigation_method);
      if (profile.soil_type) setSoil(profile.soil_type);
      if (profile.equipment_budget) setBudget(profile.equipment_budget);
    }
  }, [profile]);

  // Keep preferred language field in sync with active language setting
  useEffect(() => {
    setPrefLang(language);
  }, [language]);

  const currentStateObj = INDIAN_AGRICULTURAL_REGIONS.find(s => s.state === selectedState);
  const districts = currentStateObj?.districts || [];

  const handleLanguageChange = (nextLang: 'en' | 'hi') => {
    setPrefLang(nextLang);
    setLanguage(nextLang);
  };

  const isDark = isMounted && theme === 'dark';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const res = await updateProfile({
        full_name: fullName,
        preferred_language: prefLang,
        state: selectedState,
        district: selectedDistrict,
        village: village || undefined,
        farm_size: farmSize,
        farm_size_unit: farmUnit,
        crops: [{ name: primaryCrop, stage: primaryStage }],
        irrigation_method: irrigation as any,
        soil_type: soil as any,
        equipment_budget: budget,
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to update profile");
      }

      setSaveSuccess(true);
      if (prefLang !== language) {
        setLanguage(prefLang);
      }
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2.5">
            <User className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692]" />
            <span>{t.profile.title}</span>
          </h1>
          <p className="mt-1 text-sm text-[#556358] dark:text-[#AFC0B0]">
            {t.profile.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isMounted && user ? (
            <button
              type="button"
              onClick={signOut}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white dark:bg-[#17201A] hover:bg-neutral-50 dark:hover:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] border border-[#DCE4D8] dark:border-[#2C3D30] transition-colors shadow-xs"
            >
              <LogOut className="w-4 h-4 text-[#556358] dark:text-[#AFC0B0]" />
              <span>{t.nav.logout}</span>
            </button>
          ) : (
            <Link
              href="/auth/login"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163920] dark:hover:bg-[#2C7841] text-white transition-colors shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.nav.login}</span>
            </Link>
          )}
        </div>
      </div>

      {/* App Settings Card: Instant Language & Dark Mode Controls */}
      <section aria-label={t.profile.app_settings} className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <h2 className="text-xs font-bold text-[#1C221D] dark:text-[#EFF5EE] uppercase tracking-wider flex items-center gap-1.5">
          <Settings className="w-4 h-4 text-[#1E4D2B] dark:text-[#7AD692]" />
          <span>{t.profile.app_settings}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Language Switcher */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
              <span>{t.profile.language_pref}</span>
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30]">
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  language === 'en'
                    ? 'bg-[#1E4D2B] dark:bg-[#236335] text-white shadow-2xs'
                    : 'text-[#556358] dark:text-[#AFC0B0] hover:text-[#1C221D] dark:hover:text-[#EFF5EE]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('hi')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  language === 'hi'
                    ? 'bg-[#1E4D2B] dark:bg-[#236335] text-white shadow-2xs'
                    : 'text-[#556358] dark:text-[#AFC0B0] hover:text-[#1C221D] dark:hover:text-[#EFF5EE]'
                }`}
              >
                हिन्दी (Hindi)
              </button>
            </div>
          </div>

          {/* Theme Switcher */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] flex items-center gap-1.5">
              {isDark ? (
                <Moon className="w-3.5 h-3.5 text-[#7AD692]" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-[#1E4D2B]" />
              )}
              <span>{t.profile.appearance}</span>
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F7F8F5] dark:bg-[#1E2A22] border border-[#DCE4D8] dark:border-[#2C3D30]">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  !isDark
                    ? 'bg-[#1E4D2B] dark:bg-[#236335] text-white shadow-2xs'
                    : 'text-[#556358] dark:text-[#AFC0B0] hover:text-[#1C221D] dark:hover:text-[#EFF5EE]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{t.profile.theme_light}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isDark
                    ? 'bg-[#1E4D2B] dark:bg-[#236335] text-white shadow-2xs'
                    : 'text-[#556358] dark:text-[#AFC0B0] hover:text-[#1C221D] dark:hover:text-[#EFF5EE]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>{t.profile.theme_dark}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {saveSuccess && (
        <div role="status" className="p-3.5 bg-[#EDF4E9] dark:bg-[#1E3325] text-[#1C221D] dark:text-[#EFF5EE] border border-[#4A7C59]/30 dark:border-[#2C3D30] rounded-xl flex items-center gap-2 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-[#4A7C59] dark:text-[#7AD692] shrink-0" />
          <span className="font-semibold text-xs sm:text-sm">{t.profile.saved_success}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3.5 bg-red-50 dark:bg-red-950/45 text-red-900 dark:text-red-200 border border-red-200 dark:border-red-800/50 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          <span className="text-xs sm:text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-7 shadow-xs space-y-5">
        
        {/* Section 1: Basic Identity */}
        <div className="space-y-3.5">
          <h2 className="text-xs font-bold text-[#1C221D] dark:text-[#EFF5EE] uppercase tracking-wider">
            {language === 'hi' ? '१. किसान की बुनियादी जानकारी' : '1. Basic Farmer Information'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.full_name} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Kumar / रमेश कुमार"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.language_pref}
              </label>
              <select
                value={prefLang}
                onChange={(e) => handleLanguageChange(e.target.value as 'en' | 'hi')}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Location */}
        <div className="space-y-3.5 pt-4 border-t border-[#E5E7EB] dark:border-[#2C3D30]">
          <h2 className="text-xs font-bold text-[#1C221D] dark:text-[#EFF5EE] uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
            <span>{language === 'hi' ? '२. खेत का स्थान (मौसम व मिट्टी हेतु)' : '2. Farm Location'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.state} <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  const st = INDIAN_AGRICULTURAL_REGIONS.find(s => s.state === e.target.value);
                  if (st && st.districts.length > 0) {
                    setSelectedDistrict(st.districts[0].name);
                  }
                }}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                {INDIAN_AGRICULTURAL_REGIONS.map(st => (
                  <option key={st.state} value={st.state}>
                    {st.state} ({st.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.district} <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                {districts.map(d => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.village}
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g. Nilokheri / निलोखेड़ी"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Crops and Acreage */}
        <div className="space-y-3.5 pt-4 border-t border-[#E5E7EB] dark:border-[#2C3D30]">
          <h2 className="text-xs font-bold text-[#1C221D] dark:text-[#EFF5EE] uppercase tracking-wider flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5 text-[#4A7C59] dark:text-[#66BA7E]" />
            <span>{language === 'hi' ? '३. मुख्य फसल व जमीन का रकबा' : '3. Land Size & Primary Crop'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="sm:col-span-2 flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                  {t.profile.farm_size}
                </label>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  value={farmSize}
                  onChange={(e) => setFarmSize(parseFloat(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
                />
              </div>
              <div className="w-32">
                <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                  {t.profile.unit}
                </label>
                <select
                  value={farmUnit}
                  onChange={(e) => setFarmUnit(e.target.value as any)}
                  className="w-full px-2 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
                >
                  <option value="acres">Acres (एकड़)</option>
                  <option value="bigha">Bigha (बीघा)</option>
                  <option value="hectares">Hectares (हेक्टेयर)</option>
                  <option value="guntha">Guntha (गुंठा)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                Primary Crop
              </label>
              <select
                value={primaryCrop}
                onChange={(e) => setPrimaryCrop(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                {CROPS_CATALOG.map(c => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                Growth Stage
              </label>
              <select
                value={primaryStage}
                onChange={(e) => setPrimaryStage(e.target.value as any)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                <option value="sowing">Sowing / बुवाई</option>
                <option value="vegetative">Vegetative / बढ़वार</option>
                <option value="flowering">Flowering / फूल आना</option>
                <option value="fruiting">Fruiting / दाना भरना</option>
                <option value="harvesting">Harvesting / कटाई</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Irrigation, Soil & Budget */}
        <div className="space-y-3.5 pt-4 border-t border-[#E5E7EB] dark:border-[#2C3D30]">
          <h2 className="text-xs font-bold text-[#1C221D] dark:text-[#EFF5EE] uppercase tracking-wider flex items-center gap-1.5">
            <Droplet className="w-3.5 h-3.5 text-[#1E4D2B] dark:text-[#7AD692]" />
            <span>{language === 'hi' ? '४. सिंचाई, मिट्टी व उपकरण बजट' : '4. Irrigation, Soil & Equipment Budget'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.irrigation_method}
              </label>
              <select
                value={irrigation}
                onChange={(e) => setIrrigation(e.target.value as any)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                {IRRIGATION_METHODS.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.soil_type}
              </label>
              <select
                value={soil}
                onChange={(e) => setSoil(e.target.value as any)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              >
                {SOIL_TYPES.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.profile.equipment_budget}
              </label>
              <input
                type="number"
                step={5000}
                value={budget}
                onChange={(e) => setBudget(parseInt(e.target.value, 10) || 0)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#2C3D30] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#1E4D2B] dark:bg-[#236335] hover:bg-[#163920] dark:hover:bg-[#2C7841] text-white font-medium text-sm shadow-xs transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : t.profile.save_button}</span>
          </button>
        </div>

      </form>

    </div>
  );
}
