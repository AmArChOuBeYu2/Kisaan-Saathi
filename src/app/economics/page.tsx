'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  Calculator, 
  ShieldAlert, 
  CheckCircle2, 
  Clock
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { calculateFarmEconomics } from '@/services/economics';
import { EconomicsInput, EconomicsResult } from '@/types';

function EconomicsContent() {
  const { t } = useLanguage();
  const { profile } = useAuth();
  const searchParams = useSearchParams();

  const [farmSize, setFarmSize] = useState<number>(profile?.farm_size || 4);
  const [seasonalCost, setSeasonalCost] = useState<number>(35000);
  const [equipmentName, setEquipmentName] = useState<string>('Wireless Soil Moisture Sensor');
  const [equipmentCost, setEquipmentCost] = useState<number>(10000);
  const [subsidyPct, setSubsidyPct] = useState<number>(40);
  const [annualMaintenance, setAnnualMaintenance] = useState<number>(1000);

  // Expected percentage savings sliders
  const [waterSavingsPct, setWaterSavingsPct] = useState<number>(25);
  const [fertilizerSavingsPct, setFertilizerSavingsPct] = useState<number>(15);
  const [labourSavingsPct, setLabourSavingsPct] = useState<number>(20);
  const [dieselSavingsPct, setDieselSavingsPct] = useState<number>(20);
  const [yieldBoostPct, setYieldBoostPct] = useState<number>(5);

  const [result, setResult] = useState<EconomicsResult | null>(null);

  // Pre-fill from query parameters if linked from Technology page
  useEffect(() => {
    const qName = searchParams.get('name');
    const qCost = searchParams.get('cost');
    if (qName) setEquipmentName(qName);
    if (qCost) setEquipmentCost(parseInt(qCost, 10) || 10000);
  }, [searchParams]);

  const handleCompute = () => {
    const input: EconomicsInput = {
      farm_size_acres: farmSize,
      current_seasonal_input_cost: seasonalCost,
      equipment_name: equipmentName,
      equipment_cost: equipmentCost,
      subsidy_percentage: subsidyPct,
      annual_maintenance_cost: annualMaintenance,
      expected_water_savings_pct: waterSavingsPct,
      expected_fertilizer_savings_pct: fertilizerSavingsPct,
      expected_labour_savings_pct: labourSavingsPct,
      expected_diesel_savings_pct: dieselSavingsPct,
      expected_yield_boost_pct: yieldBoostPct,
    };

    const res = calculateFarmEconomics(input);
    setResult(res);

    // Save to user history
    try {
      const historyItem = {
        id: `econ-${Date.now()}`,
        type: 'economics_calculation',
        title: `ROI Analysis: ${input.equipment_name}`,
        summary: `Payback time: ${res.payback_period_years} years (${res.payback_period_seasons} seasons)`,
        data: res,
        created_at: new Date().toISOString()
      };
      const cur = JSON.parse(localStorage.getItem('kisan_user_history') || '[]');
      localStorage.setItem('kisan_user_history', JSON.stringify([historyItem, ...cur]));
    } catch {}
  };

  useEffect(() => {
    handleCompute();
  }, [
    farmSize, 
    seasonalCost, 
    equipmentName, 
    equipmentCost, 
    subsidyPct, 
    annualMaintenance, 
    waterSavingsPct, 
    fertilizerSavingsPct, 
    labourSavingsPct, 
    dieselSavingsPct, 
    yieldBoostPct
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
          <Calculator className="w-8 h-8 text-emerald-800" />
          <span>{t.economics.title}</span>
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          {t.economics.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Inputs Form (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-neutral-900 border-b border-neutral-100 pb-3">
            {t.economics.calculator_card}
          </h2>

          <div className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-bold text-neutral-800 mb-1">
                {t.economics.equipment_name}
              </label>
              <input
                type="text"
                value={equipmentName}
                onChange={(e) => setEquipmentName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-neutral-800 mb-1">
                  {t.economics.farm_size}
                </label>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={farmSize}
                  onChange={(e) => setFarmSize(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-800 mb-1">
                  {t.economics.seasonal_input_cost}
                </label>
                <input
                  type="number"
                  step={1000}
                  value={seasonalCost}
                  onChange={(e) => setSeasonalCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-neutral-800 mb-1">
                  {t.economics.equipment_cost}
                </label>
                <input
                  type="number"
                  step={1000}
                  value={equipmentCost}
                  onChange={(e) => setEquipmentCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-800 mb-1">
                  {t.economics.subsidy_pct}
                </label>
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={subsidyPct}
                  onChange={(e) => setSubsidyPct(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-neutral-800 mb-1">
                {t.economics.annual_maintenance}
              </label>
              <input
                type="number"
                step={500}
                value={annualMaintenance}
                onChange={(e) => setAnnualMaintenance(parseInt(e.target.value, 10) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            {/* Savings Sliders */}
            <div className="pt-3 border-t border-neutral-200 space-y-3">
              <span className="block font-bold text-neutral-900 text-xs uppercase tracking-wider">
                {t.economics.savings_header}
              </span>

              <div>
                <div className="flex justify-between text-xs text-neutral-700 mb-1">
                  <span>Water & Pumping Electricity</span>
                  <span className="font-bold">{waterSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={waterSavingsPct}
                  onChange={(e) => setWaterSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-800"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-700 mb-1">
                  <span>Fertilizer & Chemicals</span>
                  <span className="font-bold">{fertilizerSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={fertilizerSavingsPct}
                  onChange={(e) => setFertilizerSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-800"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-700 mb-1">
                  <span>Labour / De-weeding</span>
                  <span className="font-bold">{labourSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={labourSavingsPct}
                  onChange={(e) => setLabourSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-800"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-700 mb-1">
                  <span>Diesel / Fuel</span>
                  <span className="font-bold">{dieselSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={dieselSavingsPct}
                  onChange={(e) => setDieselSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-800"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-neutral-700 mb-1">
                  <span>{t.economics.yield_boost}</span>
                  <span className="font-bold">{yieldBoostPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={yieldBoostPct}
                  onChange={(e) => setYieldBoostPct(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-800"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Calculation Results Display (7 cols) */}
        {result && (
          <div className="lg:col-span-7 space-y-6">
            
            {/* Main Payback Card */}
            <div className="bg-gradient-to-br from-emerald-900 to-[#143d19] text-white rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  {t.economics.results_title}
                </span>
                <h3 className="text-2xl font-black text-white mt-1">
                  {result.input.equipment_name}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-800/50 p-4 rounded-2xl border border-emerald-700/60">
                  <span className="text-xs text-emerald-200 block">{t.economics.net_cost}</span>
                  <span className="text-2xl font-black text-white block mt-1">
                    ₹{result.net_equipment_cost.toLocaleString('en-IN')}
                  </span>
                  {result.subsidy_amount > 0 && (
                    <span className="text-[11px] text-emerald-300">
                      (Govt subsidy saved: ₹{result.subsidy_amount.toLocaleString('en-IN')})
                    </span>
                  )}
                </div>

                <div className="bg-emerald-800/50 p-4 rounded-2xl border border-emerald-700/60">
                  <span className="text-xs text-emerald-200 block">{t.economics.net_annual_benefit}</span>
                  <span className="text-2xl font-black text-emerald-200 block mt-1">
                    +₹{result.net_annual_benefit.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[11px] text-emerald-300">
                    / year after maintenance
                  </span>
                </div>
              </div>

              {/* Payback Banner */}
              <div className="bg-white text-neutral-900 p-5 rounded-2xl shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider block">
                    {t.economics.payback_period}
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-emerald-950">
                    {result.payback_period_years < 10 
                      ? `${result.payback_period_years} Years (~${result.payback_period_seasons} crop seasons)` 
                      : 'More than 5 Years'}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
              </div>

              {/* Multi-year cumulative benefit */}
              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-emerald-800">
                <div>
                  <span className="text-emerald-300">{t.economics.three_yr_roi}:</span>
                  <span className="font-bold text-white block text-sm">
                    {result.three_year_net_benefit >= 0 ? '+' : ''}₹{result.three_year_net_benefit.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-emerald-300">{t.economics.five_yr_roi}:</span>
                  <span className="font-bold text-white block text-sm">
                    {result.five_year_net_benefit >= 0 ? '+' : ''}₹{result.five_year_net_benefit.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Assumptions & Method Transparency */}
            <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs space-y-4">
              <h4 className="text-sm font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>{t.economics.methodology}</span>
              </h4>

              <div className="space-y-2 text-xs text-neutral-700">
                {result.assumptions.map((assump, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-emerald-800">•</span>
                    <span>{assump}</span>
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{result.disclaimer}</span>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}

export default function EconomicsPage() {
  return (
    <React.Suspense fallback={<div className="p-12 text-center text-sm text-neutral-600">Loading economics calculator...</div>}>
      <EconomicsContent />
    </React.Suspense>
  );
}
