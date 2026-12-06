'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Calculator,
  Sparkles,
  Wrench,
  ShieldCheck,
  RefreshCw,
  MapPin
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { FarmingTechnology, TechCategory } from '@/types';

export default function TechnologyDiscoveryPage() {
  const { t, language } = useLanguage();
  const { profile } = useAuth();

  const [technologies, setTechnologies] = useState<FarmingTechnology[]>([]);
  const [category, setCategory] = useState<TechCategory | 'all'>('all');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [farmSizeFilter, setFarmSizeFilter] = useState<string>('');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'purchase' | 'rental_chc' | 'shared_subsidy'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Initialize location filter from farmer's profile when available
  useEffect(() => {
    if (profile?.district && !locationFilter) {
      setLocationFilter(profile.district);
    }
  }, [profile?.district]);

  const loadTechnologies = async () => {
    setIsLoading(true);
    try {
      const url = new URL('/api/technology', window.location.origin);
      if (category !== 'all') url.searchParams.set('category', category);
      if (maxBudget) url.searchParams.set('maxBudget', maxBudget);
      if (selectedCrop.trim()) url.searchParams.set('crop', selectedCrop.trim());
      if (locationFilter.trim()) url.searchParams.set('location', locationFilter.trim());
      if (farmSizeFilter.trim()) url.searchParams.set('farmSize', farmSizeFilter.trim());
      if (ownershipFilter !== 'all') url.searchParams.set('ownership', ownershipFilter);
      if (searchQuery.trim()) url.searchParams.set('q', searchQuery.trim());

      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setTechnologies(data);
      }
    } catch (err) {
      console.error("Failed to load technologies:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTechnologies();
  }, [category, maxBudget, selectedCrop, ownershipFilter, farmSizeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadTechnologies();
  };

  const categories = [
    { id: 'all', label: t.tech.all_categories },
    { id: 'soil_moisture', label: t.tech.category_soil },
    { id: 'smart_irrigation', label: t.tech.category_irrigation },
    { id: 'solar_pumping', label: t.tech.category_solar },
    { id: 'crop_monitoring', label: t.tech.category_drone },
    { id: 'laser_leveling', label: t.tech.category_laser },
    { id: 'mechanization', label: t.tech.category_mechanization },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="border-b border-[#E5E7EB] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] tracking-tight flex items-center gap-2.5">
          <Cpu className="w-7 h-7 text-[#1E4D2B]" />
          <span>{t.tech.title}</span>
        </h1>
        <p className="mt-1 text-sm text-[#556358]">
          {t.tech.subtitle}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#DCE4D8] rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#556358]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'hi' ? "उपकरण, लाभ या उद्देश्य खोजें (उदा. ड्रिप, सोलर, सेंसर, वीडर)..." : "Search tool, sensor, or purpose (e.g., drip, solar, sensor, weeder)..."}
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] bg-white text-[#1C221D] text-base sm:text-sm focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E4D2B] hover:bg-[#163920] text-white font-medium text-sm transition-colors flex items-center gap-1.5 shadow-xs shrink-0"
          >
            <Search className="w-4 h-4" />
            <span className="hidden xs:inline">{language === 'hi' ? 'खोजें' : 'Search'}</span>
          </button>
        </form>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E5E7EB]">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id as any)}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                category === cat.id
                  ? 'bg-[#1E4D2B] text-white shadow-xs'
                  : 'bg-[#F7F8F5] text-[#1C221D] border border-[#DCE4D8] hover:bg-[#EDF4E9]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Detailed Filters: Budget, Ownership, Crop, Location, Farm Size */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1">
              {t.tech.filter_budget}
            </label>
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#DCE4D8] bg-white text-base sm:text-xs text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
            >
              <option value="">{language === 'hi' ? 'कोई बजट सीमा नहीं' : 'Any Budget'}</option>
              <option value="5000">₹5,000 से कम (Under ₹5k)</option>
              <option value="20000">₹20,000 से कम (Under ₹20k)</option>
              <option value="50000">₹50,000 से कम (Under ₹50k)</option>
              <option value="150000">₹1,50,000 से कम (Under ₹1.5L)</option>
              <option value="350000">₹3,50,000 से कम (Under ₹3.5L)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1">
              {t.tech.filter_ownership}
            </label>
            <select
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value as any)}
              className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#DCE4D8] bg-white text-base sm:text-xs text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
            >
              <option value="all">{language === 'hi' ? 'सभी विकल्प' : 'All (Purchase & Rental)'}</option>
              <option value="rental_chc">Custom Hiring Centre (CHC Rental)</option>
              <option value="shared_subsidy">Government Subsidies (PM-KUSUM / SMAM)</option>
              <option value="purchase">Outright Purchase</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1">
              {language === 'hi' ? 'फसल अनुसार' : 'Target Crop'}
            </label>
            <input
              type="text"
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              placeholder="e.g. Wheat, Cotton..."
              className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#DCE4D8] bg-white text-base sm:text-xs text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#1E4D2B]" />
              <span>{language === 'hi' ? 'राज्य / ज़िला' : 'State / District'}</span>
            </label>
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="e.g. Karnal, Haryana"
              className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#DCE4D8] bg-white text-base sm:text-xs text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1">
              {language === 'hi' ? 'खेत का आकार' : 'Farm Size'}
            </label>
            <select
              value={farmSizeFilter}
              onChange={(e) => setFarmSizeFilter(e.target.value)}
              className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#DCE4D8] bg-white text-base sm:text-xs text-[#1C221D] focus:border-[#1E4D2B] focus:ring-1 focus:ring-[#1E4D2B] focus:outline-none"
            >
              <option value="">{language === 'hi' ? 'सभी आकार' : 'Any Farm Size'}</option>
              <option value="1">1 to 2 Acres (Small)</option>
              <option value="5">2 to 5 Acres (Medium)</option>
              <option value="10">5 to 10+ Acres (Large)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Technology Cards Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-sm text-[#556358] bg-white rounded-2xl border border-[#DCE4D8] space-y-3">
          <RefreshCw className="w-6 h-6 text-[#1E4D2B] animate-spin mx-auto" />
          <p>{language === 'hi' ? 'कृषि उपकरणों एवं योजनाओं की जांच की जा रही है...' : 'Discovering verified agricultural innovations...'}</p>
        </div>
      ) : technologies.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#DCE4D8] space-y-2">
          <p className="font-semibold text-[#1C221D]">
            {language === 'hi' ? 'आपके फ़िल्टर से मेल खाता कोई उपकरण नहीं मिला।' : 'No tools found matching your filters.'}
          </p>
          <p className="text-xs text-[#556358]">
            {language === 'hi' ? 'कृपया बजट या श्रेणी का दायरा बढ़ाएं।' : 'Try broadening your budget, crop, or category selection.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {technologies.map((tech) => (
            <div
              key={tech.id}
              className={`bg-white border rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between space-y-4 ${
                tech.is_live_search ? 'border-[#4A7C59]/40 ring-1 ring-[#4A7C59]/20' : 'border-[#DCE4D8]'
              }`}
            >
              <div className="space-y-3.5">
                
                {/* Title, Category Badge, and Live Search Flag */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1C221D] bg-[#EDF4E9] px-2.5 py-0.5 rounded-full border border-[#4A7C59]/30">
                        {tech.category.replace('_', ' ')}
                      </span>
                      {tech.is_live_search ? (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1E4D2B] bg-[#EDF4E9] px-2 py-0.5 rounded-full border border-[#4A7C59]/30 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#1E4D2B]" />
                          <span>Live Discovery</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-[#556358] bg-[#F7F8F5] px-2 py-0.5 rounded-full border border-[#DCE4D8] flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-[#4A7C59]" />
                          <span>Verified ICAR / SMAM</span>
                        </span>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#1C221D] leading-snug">
                      {language === 'hi' ? tech.hindi_name : tech.name}
                    </h2>
                    <p className="text-xs text-[#556358] font-medium">
                      {tech.name}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0 bg-[#F7F8F5] sm:bg-transparent p-2.5 sm:p-0 rounded-xl sm:rounded-none border sm:border-0 border-[#DCE4D8]">
                    <span className="text-xs text-[#556358] block">Indicative Cost</span>
                    <span className="text-base sm:text-lg font-bold text-[#1E4D2B]">
                      ₹{tech.indicative_price_inr.min.toLocaleString('en-IN')}
                      {tech.indicative_price_inr.max > tech.indicative_price_inr.min && ` - ₹${tech.indicative_price_inr.max.toLocaleString('en-IN')}`}
                    </span>
                    <span className="text-[10px] text-[#556358] block mt-0.5">
                      {tech.indicative_price_inr.verified_date ? `Verified ${tech.indicative_price_inr.verified_date}` : 'Estimated'}
                    </span>
                  </div>
                </div>

                {/* Purpose and How it works */}
                <div className="bg-[#F7F8F5] p-3.5 rounded-xl border border-[#DCE4D8] space-y-1.5 text-xs text-[#1C221D]">
                  <p><span className="font-semibold text-[#1C221D]">Purpose:</span> {tech.purpose}</p>
                  <p><span className="font-semibold text-[#1C221D]">How it works:</span> {tech.how_it_works}</p>
                  {tech.indicative_price_inr.notes && (
                    <p className="text-[#556358] italic pt-1 border-t border-[#DCE4D8]">
                      <span className="font-medium not-italic text-[#1C221D]">Cost note:</span> {tech.indicative_price_inr.notes}
                    </p>
                  )}
                </div>

                {/* Practical Benefits */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C221D] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4A7C59]" />
                    <span>{t.tech.benefits}</span>
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-[#556358] space-y-1">
                    {tech.benefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                {/* Limitations */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-950 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t.tech.limitations}</span>
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-[#556358] space-y-1">
                    {tech.limitations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>

                {/* Maintenance Needs if available */}
                {tech.maintenance_needs && (
                  <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-200/60 text-xs text-amber-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-900">
                      <Wrench className="w-3.5 h-3.5 text-amber-700" />
                      <span>{language === 'hi' ? 'देखभाल व मेंटेनेंस:' : 'Maintenance & Upkeep:'}</span>
                    </div>
                    <p className="text-amber-900/90 leading-relaxed pl-5">{tech.maintenance_needs}</p>
                  </div>
                )}

                {/* Power & Low Cost Alternatives */}
                <div className="text-xs text-[#556358] space-y-1 pt-2 border-t border-[#E5E7EB]">
                  <p><span className="font-semibold text-[#1C221D]">Power / Connectivity:</span> {tech.connectivity_and_power}</p>
                  <p><span className="font-semibold text-[#1C221D]">Farm Size:</span> {tech.suitable_farm_size}</p>
                  {tech.lower_cost_alternatives.length > 0 && (
                    <p><span className="font-semibold text-[#1C221D]">Lower-Cost Alternative:</span> {tech.lower_cost_alternatives.join(", ")}</p>
                  )}
                  {tech.subsidy_schemes && tech.subsidy_schemes.length > 0 && (
                    <p className="text-[#1E4D2B] font-medium">
                      <span>Subsidies: </span> {tech.subsidy_schemes.join(" • ")}
                    </p>
                  )}
                  {tech.indicative_price_inr.source && (
                    <p className="text-[10px] text-[#556358]">
                      Reference: {tech.indicative_price_inr.source}
                    </p>
                  )}
                </div>

              </div>

              {/* Action Buttons: Economics Link */}
              <div className="pt-3.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/economics?name=${encodeURIComponent(tech.name)}&cost=${tech.indicative_price_inr.min}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EDF4E9] hover:bg-[#1E4D2B] hover:text-white text-[#1E4D2B] border border-[#4A7C59]/30 text-xs font-semibold transition-colors shadow-2xs"
                >
                  <Calculator className="w-4 h-4" />
                  <span>{language === 'hi' ? 'खर्च-बचत का हिसाब लगाएं' : 'Evaluate Payback & ROI'}</span>
                </Link>

                {tech.source_url && (
                  <a
                    href={tech.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-1 text-xs text-[#556358] hover:text-[#1C221D] px-2 py-2"
                  >
                    <span>Scheme Info</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
