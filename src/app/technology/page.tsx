'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Calculator
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { FarmingTechnology, TechCategory } from '@/types';

export default function TechnologyDiscoveryPage() {
  const { t, language } = useLanguage();

  const [technologies, setTechnologies] = useState<FarmingTechnology[]>([]);
  const [category, setCategory] = useState<TechCategory | 'all'>('all');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [selectedCrop, setSelectedCrop] = useState<string>('');
  const [ownershipFilter, setOwnershipFilter] = useState<'all' | 'purchase' | 'rental_chc' | 'shared_subsidy'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadTechnologies = async () => {
    setIsLoading(true);
    try {
      const url = new URL('/api/technology', window.location.origin);
      if (category !== 'all') url.searchParams.set('category', category);
      if (maxBudget) url.searchParams.set('maxBudget', maxBudget);
      if (selectedCrop) url.searchParams.set('crop', selectedCrop);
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
  }, [category, maxBudget, selectedCrop, ownershipFilter]);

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
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
          <Cpu className="w-8 h-8 text-emerald-800" />
          <span>{t.tech.title}</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {t.tech.subtitle}
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-xs space-y-4">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'hi' ? "उपकरण, लाभ या उद्देश्य खोजें (उदा. ड्रिप, सोलर, सेंसर)..." : "Search tool, sensor, or purpose (e.g., drip, solar, sensor)..."}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm focus:ring-2 focus:ring-emerald-700 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition-colors"
          >
            {language === 'hi' ? 'खोजें' : 'Search'}
          </button>
        </form>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-neutral-100">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id as any)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === cat.id
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Secondary Filters: Budget & Ownership */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div>
            <label className="block text-xs font-bold text-neutral-700 mb-1">
              {t.tech.filter_budget}
            </label>
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="">{language === 'hi' ? 'कोई बजट सीमा नहीं' : 'Any Budget'}</option>
              <option value="5000">₹5,000 से कम (Under ₹5k)</option>
              <option value="20000">₹20,000 से कम (Under ₹20k)</option>
              <option value="50000">₹50,000 से कम (Under ₹50k)</option>
              <option value="150000">₹1,50,000 से कम (Under ₹1.5L)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700 mb-1">
              {t.tech.filter_ownership}
            </label>
            <select
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="all">{language === 'hi' ? 'सभी विकल्प (खरीद व किराया)' : 'All (Purchase & Rental)'}</option>
              <option value="rental_chc">Custom Hiring Centre (CHC Rental Only)</option>
              <option value="shared_subsidy">Government Subsidies (PM-KUSUM / SMAM)</option>
              <option value="purchase">Outright Purchase</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700 mb-1">
              {language === 'hi' ? 'फसल अनुसार' : 'Target Crop'}
            </label>
            <input
              type="text"
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              placeholder="e.g. Wheat, Cotton, Tomato..."
              className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>
        </div>

      </div>

      {/* Technology Cards Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-sm text-neutral-600 bg-white rounded-2xl border border-neutral-200">
          Loading verified agricultural innovations...
        </div>
      ) : technologies.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-neutral-200 space-y-2">
          <p className="font-bold text-neutral-800">No tools found matching your filters.</p>
          <p className="text-xs text-neutral-500">Try broadening your budget or category selection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {technologies.map((tech) => (
            <div
              key={tech.id}
              className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                
                {/* Title and Category Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      {tech.category.replace('_', ' ')}
                    </span>
                    <h2 className="text-lg font-bold text-neutral-900 mt-2 leading-snug">
                      {language === 'hi' ? tech.hindi_name : tech.name}
                    </h2>
                    <p className="text-xs text-neutral-500 font-medium">
                      {tech.name}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs text-neutral-500 block">Indicative Cost</span>
                    <span className="text-base font-black text-emerald-900">
                      ₹{tech.indicative_price_inr.min.toLocaleString('en-IN')}
                      {tech.indicative_price_inr.max > tech.indicative_price_inr.min && ` - ₹${tech.indicative_price_inr.max.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                </div>

                {/* Purpose and How it works */}
                <div className="bg-[#fbfbf9] p-3.5 rounded-xl border border-neutral-200/80 space-y-1.5 text-xs text-neutral-800">
                  <p><span className="font-bold text-neutral-900">Purpose:</span> {tech.purpose}</p>
                  <p><span className="font-bold text-neutral-900">How it works:</span> {tech.how_it_works}</p>
                </div>

                {/* Practical Benefits */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{t.tech.benefits}</span>
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-neutral-700 space-y-1">
                    {tech.benefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>

                {/* Limitations */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>{t.tech.limitations}</span>
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-neutral-600 space-y-1">
                    {tech.limitations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>

                {/* Power & Low Cost Alternatives */}
                <div className="text-xs text-neutral-600 space-y-1 pt-2 border-t border-neutral-100">
                  <p><span className="font-semibold text-neutral-800">Power / Connectivity:</span> {tech.connectivity_and_power}</p>
                  {tech.lower_cost_alternatives.length > 0 && (
                    <p><span className="font-semibold text-neutral-800">Lower-Cost Alternative:</span> {tech.lower_cost_alternatives.join(", ")}</p>
                  )}
                  {tech.subsidy_schemes && (
                    <p className="text-emerald-800 font-semibold">
                      <span>Subsidies: </span> {tech.subsidy_schemes.join(" • ")}
                    </p>
                  )}
                </div>

              </div>

              {/* Action Buttons: Economics Link */}
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                <Link
                  href={`/economics?name=${encodeURIComponent(tech.name)}&cost=${tech.indicative_price_inr.min}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold transition-colors"
                >
                  <Calculator className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{language === 'hi' ? 'खर्च-बचत का हिसाब लगाएं' : 'Evaluate Payback & ROI'}</span>
                </Link>

                {tech.source_url && (
                  <a
                    href={tech.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800"
                  >
                    <span>Scheme Info</span>
                    <ExternalLink className="w-3 h-3" />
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
