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
  LogIn
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { INDIAN_AGRICULTURAL_REGIONS } from '@/lib/constants/indian-states';
import { CROPS_CATALOG, SOIL_TYPES, IRRIGATION_METHODS } from '@/lib/constants/crops';

export default function ProfilePage() {
  const { t, language, setLanguage } = useLanguage();
  const { user, profile, updateProfile, signOut } = useAuth();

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

  const currentStateObj = INDIAN_AGRICULTURAL_REGIONS.find(s => s.state === selectedState);
  const districts = currentStateObj?.districts || [];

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
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
            <User className="w-8 h-8 text-emerald-800" />
            <span>{t.profile.title}</span>
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            {t.profile.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.nav.logout}</span>
            </button>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-800 hover:bg-emerald-900 text-white transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.nav.login}</span>
            </Link>
          )}
        </div>
      </div>

      {saveSuccess && (
        <div role="status" className="p-4 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-2xl flex items-center gap-2 shadow-2xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span className="font-semibold text-sm">{t.profile.saved_success}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-4 bg-red-50 text-red-900 border border-red-200 rounded-2xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        
        {/* Section 1: Basic Identity */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wider text-emerald-900">
            {language === 'hi' ? '१. किसान की बुनियादी जानकारी' : '1. Basic Farmer Information'}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.full_name} <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Kumar / रमेश कुमार"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.language_pref}
              </label>
              <select
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Location */}
        <div className="space-y-4 pt-4 border-t border-neutral-100">
          <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-700" />
            <span>{language === 'hi' ? '२. खेत का स्थान (मौसम व मिट्टी हेतु)' : '2. Farm Location'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.state} <span className="text-red-600">*</span>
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
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {INDIAN_AGRICULTURAL_REGIONS.map(st => (
                  <option key={st.state} value={st.state}>
                    {st.state} ({st.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.district} <span className="text-red-600">*</span>
              </label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {districts.map(d => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.village}
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g. Nilokheri / निलोखेड़ी"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Crops and Acreage */}
        <div className="space-y-4 pt-4 border-t border-neutral-100">
          <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-emerald-700" />
            <span>{language === 'hi' ? '३. मुख्य फसल व जमीन का रकबा' : '3. Land Size & Primary Crop'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2 flex gap-2">
              <div className="flex-1">
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  {t.profile.farm_size}
                </label>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  value={farmSize}
                  onChange={(e) => setFarmSize(parseFloat(e.target.value) || 1)}
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
              <div className="w-28">
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  {t.profile.unit}
                </label>
                <select
                  value={farmUnit}
                  onChange={(e) => setFarmUnit(e.target.value as any)}
                  className="w-full px-2 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="acres">Acres (एकड़)</option>
                  <option value="bigha">Bigha (बीघा)</option>
                  <option value="hectares">Hectares (हेक्टेयर)</option>
                  <option value="guntha">Guntha (गुंठा)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                Primary Crop
              </label>
              <select
                value={primaryCrop}
                onChange={(e) => setPrimaryCrop(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {CROPS_CATALOG.map(c => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.hindi_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                Growth Stage
              </label>
              <select
                value={primaryStage}
                onChange={(e) => setPrimaryStage(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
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
        <div className="space-y-4 pt-4 border-t border-neutral-100">
          <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
            <Droplet className="w-4 h-4 text-emerald-700" />
            <span>{language === 'hi' ? '४. सिंचाई, मिट्टी व उपकरण बजट' : '4. Irrigation, Soil & Equipment Budget'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.irrigation_method}
              </label>
              <select
                value={irrigation}
                onChange={(e) => setIrrigation(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {IRRIGATION_METHODS.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.soil_type}
              </label>
              <select
                value={soil}
                onChange={(e) => setSoil(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                {SOIL_TYPES.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-800 mb-1">
                {t.profile.equipment_budget}
              </label>
              <input
                type="number"
                step={5000}
                value={budget}
                onChange={(e) => setBudget(parseInt(e.target.value, 10) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-neutral-200 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-sm transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : t.profile.save_button}</span>
          </button>
        </div>

      </form>

    </div>
  );
}
