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
import { saveUserHistoryItem } from '@/lib/history';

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
        type: 'economics_calculation' as const,
        title: `ROI Analysis: ${input.equipment_name}`,
        summary: `Payback time: ${res.payback_period_years} years (${res.payback_period_seasons} seasons)`,
        data: res,
        created_at: new Date().toISOString()
      };
      saveUserHistoryItem(historyItem);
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
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C221D] dark:text-[#EFF5EE] tracking-tight flex items-center gap-2.5">
          <Calculator className="w-7 h-7 text-[#1E4D2B] dark:text-[#7AD692]" />
          <span>{t.economics.title}</span>
        </h1>
        <p className="mt-1 text-sm text-[#556358] dark:text-[#AFC0B0]">
          {t.economics.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Inputs Form (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#1C221D] dark:text-[#EFF5EE] border-b border-[#E5E7EB] dark:border-[#2C3D30] pb-3">
            {t.economics.calculator_card}
          </h2>

          <div className="space-y-3.5 text-xs sm:text-sm">
            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.economics.equipment_name}
              </label>
              <input
                type="text"
                value={equipmentName}
                onChange={(e) => setEquipmentName(e.target.value)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                  {t.economics.farm_size}
                </label>
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={farmSize}
                  onChange={(e) => setFarmSize(parseFloat(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                  {t.economics.seasonal_input_cost}
                </label>
                <input
                  type="number"
                  step={1000}
                  value={seasonalCost}
                  onChange={(e) => setSeasonalCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                  {t.economics.equipment_cost}
                </label>
                <input
                  type="number"
                  step={1000}
                  value={equipmentCost}
                  onChange={(e) => setEquipmentCost(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                  {t.economics.subsidy_pct}
                </label>
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={subsidyPct}
                  onChange={(e) => setSubsidyPct(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] mb-1">
                {t.economics.annual_maintenance}
              </label>
              <input
                type="number"
                step={500}
                value={annualMaintenance}
                onChange={(e) => setAnnualMaintenance(parseInt(e.target.value, 10) || 0)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30] bg-white dark:bg-[#1E2A22] text-[#1C221D] dark:text-[#EFF5EE] text-base sm:text-sm focus:border-[#1E4D2B] dark:focus:border-[#7AD692] focus:ring-1 focus:ring-[#1E4D2B] dark:focus:ring-[#7AD692] focus:outline-none"
              />
            </div>

            {/* Savings Sliders */}
            <div className="pt-3 border-t border-[#E5E7EB] dark:border-[#2C3D30] space-y-3">
              <span className="block font-semibold text-[#556358] dark:text-[#AFC0B0] text-xs uppercase tracking-wider">
                {t.economics.savings_header}
              </span>

              <div>
                <div className="flex justify-between text-xs text-[#1C221D] dark:text-[#EFF5EE] mb-1 font-medium">
                  <span>Water & Pumping Electricity</span>
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692]">{waterSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={waterSavingsPct}
                  onChange={(e) => setWaterSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E4D2B] dark:accent-[#66BA7E] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#1C221D] dark:text-[#EFF5EE] mb-1 font-medium">
                  <span>Fertilizer & Chemicals</span>
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692]">{fertilizerSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  value={fertilizerSavingsPct}
                  onChange={(e) => setFertilizerSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E4D2B] dark:accent-[#66BA7E] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#1C221D] dark:text-[#EFF5EE] mb-1 font-medium">
                  <span>Labour / De-weeding</span>
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692]">{labourSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={labourSavingsPct}
                  onChange={(e) => setLabourSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E4D2B] dark:accent-[#66BA7E] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#1C221D] dark:text-[#EFF5EE] mb-1 font-medium">
                  <span>Diesel / Fuel</span>
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692]">{dieselSavingsPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  value={dieselSavingsPct}
                  onChange={(e) => setDieselSavingsPct(parseInt(e.target.value, 10))}
                  className="w-full accent-[#1E4D2B] dark:accent-[#66BA7E] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-[#1C221D] dark:text-[#EFF5EE] mb-1 font-medium">
                  <span>{t.economics.yield_boost}</span>
                  <span className="font-bold text-[#4A7C59] dark:text-[#66BA7E]">{yieldBoostPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={yieldBoostPct}
                  onChange={(e) => setYieldBoostPct(parseInt(e.target.value, 10))}
                  className="w-full accent-[#4A7C59] dark:accent-[#66BA7E] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Calculation Results Display (7 cols) */}
        {result && (
          <div className="lg:col-span-7 space-y-5">
            
            {/* Main Payback Card */}
            <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1E4D2B] dark:text-[#7AD692] bg-[#EDF4E9] dark:bg-[#1E3325] px-2.5 py-1 rounded-md border border-[#4A7C59]/30 dark:border-[#2C3D30]">
                  {t.economics.results_title}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE] mt-2">
                  {result.input.equipment_name}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-4 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                  <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block font-medium">{t.economics.net_cost}</span>
                  <span className="text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE] block mt-1">
                    ₹{result.net_equipment_cost.toLocaleString('en-IN')}
                  </span>
                  {result.subsidy_amount > 0 && (
                    <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block mt-0.5">
                      (Govt subsidy saved: ₹{result.subsidy_amount.toLocaleString('en-IN')})
                    </span>
                  )}
                </div>

                <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-4 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                  <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block font-medium">{t.economics.net_annual_benefit}</span>
                  <span className="text-2xl font-bold text-[#1E4D2B] dark:text-[#7AD692] block mt-1">
                    +₹{result.net_annual_benefit.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-[#556358] dark:text-[#AFC0B0] block mt-0.5">
                    / year after maintenance
                  </span>
                </div>
              </div>

              {/* Payback Banner */}
              <div className="bg-[#EDF4E9] dark:bg-[#1E3325] border border-[#4A7C59]/30 dark:border-[#2C3D30] p-4 sm:p-5 rounded-xl shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-[#556358] dark:text-[#AFC0B0] uppercase tracking-wider block">
                    {t.economics.payback_period}
                  </span>
                  <span className="text-xl sm:text-2xl font-bold text-[#1C221D] dark:text-[#EFF5EE]">
                    {result.payback_period_years < 10 
                      ? `${result.payback_period_years} Years (~${result.payback_period_seasons} crop seasons)` 
                      : 'More than 5 Years'}
                  </span>
                </div>
                <div className="w-11 h-11 rounded-full bg-white dark:bg-[#17201A] text-[#1E4D2B] dark:text-[#7AD692] border border-[#4A7C59]/30 dark:border-[#2C3D30] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              {/* Multi-year cumulative benefit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-3 border-t border-[#E5E7EB] dark:border-[#2C3D30]">
                <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                  <span className="text-[#556358] dark:text-[#AFC0B0]">{t.economics.three_yr_roi}:</span>
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692] block text-base mt-0.5">
                    {result.three_year_net_benefit >= 0 ? '+' : ''}₹{result.three_year_net_benefit.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="bg-[#F7F8F5] dark:bg-[#1E2A22] p-3 rounded-xl border border-[#DCE4D8] dark:border-[#2C3D30]">
                  <span className="text-[#556358] dark:text-[#AFC0B0]">{t.economics.five_yr_roi}:</span>
                  <span className="font-bold text-[#1E4D2B] dark:text-[#7AD692] block text-base mt-0.5">
                    {result.five_year_net_benefit >= 0 ? '+' : ''}₹{result.five_year_net_benefit.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Assumptions & Method Transparency */}
            <div className="bg-white dark:bg-[#17201A] border border-[#DCE4D8] dark:border-[#2C3D30] rounded-2xl p-5 sm:p-6 shadow-xs space-y-3.5">
              <h4 className="text-xs font-bold text-[#556358] dark:text-[#AFC0B0] uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#4A7C59] dark:text-[#66BA7E]" />
                <span>{t.economics.methodology}</span>
              </h4>

              <div className="space-y-1.5 text-xs text-[#1C221D] dark:text-[#EFF5EE]">
                {result.assumptions.map((assump, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-[#4A7C59] dark:text-[#66BA7E]">•</span>
                    <span>{assump}</span>
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/45 rounded-xl border border-amber-200 dark:border-amber-700/50 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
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
    <React.Suspense fallback={<div className="p-12 text-center text-sm text-neutral-600 dark:text-[#AFC0B0]">Loading economics calculator...</div>}>
      <EconomicsContent />
    </React.Suspense>
  );
}
