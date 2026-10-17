import { EconomicsInput, EconomicsResult } from '@/types';

export function calculateFarmEconomics(input: EconomicsInput): EconomicsResult {
  // Ensure non-negative and valid numerical values
  const farmSize = Math.max(0.1, input.farm_size_acres);
  const seasonalCost = Math.max(0, input.current_seasonal_input_cost);
  const equipCost = Math.max(0, input.equipment_cost);
  const subsidyPct = Math.min(90, Math.max(0, input.subsidy_percentage));
  const maintenance = Math.max(0, input.annual_maintenance_cost);

  // Subsidized net capital outlay
  const subsidyAmount = Math.round((equipCost * subsidyPct) / 100);
  const netEquipmentCost = Math.max(0, equipCost - subsidyAmount);

  // Input costs across typical 2 crop seasons per year
  const annualInputCost = seasonalCost * 2;

  // Weighted savings calculation based on user assumptions
  // Typical breakdown of operational input cost in Indian farming:
  // Water/diesel/pumping: ~25%, Fertilizer/chemicals: ~25%, Labour: ~35%, Seed/other: ~15%
  const waterShare = 0.25;
  const fertilizerShare = 0.25;
  const labourShare = 0.35;
  const dieselShare = 0.15;

  const waterSavings = (annualInputCost * waterShare * (input.expected_water_savings_pct / 100));
  const fertilizerSavings = (annualInputCost * fertilizerShare * (input.expected_fertilizer_savings_pct / 100));
  const labourSavings = (annualInputCost * labourShare * (input.expected_labour_savings_pct / 100));
  const dieselSavings = (annualInputCost * dieselShare * (input.expected_diesel_savings_pct / 100));

  // Yield benefit: conservative valuation (estimated incremental gross value)
  // Assuming moderate average gross revenue of ₹40,000/acre/season
  const estimatedGrossRevenuePerYear = farmSize * 40000 * 2;
  const yieldGainValue = (estimatedGrossRevenuePerYear * (input.expected_yield_boost_pct / 100)) * 0.5; // Apply 50% safety margin

  const totalAnnualSavings = Math.round(waterSavings + fertilizerSavings + labourSavings + dieselSavings + yieldGainValue);
  const netAnnualBenefit = Math.max(0, totalAnnualSavings - maintenance);

  // Payback period
  let paybackPeriodYears = 0;
  let paybackPeriodSeasons = 0;

  if (netAnnualBenefit > 0) {
    paybackPeriodYears = Number((netEquipmentCost / netAnnualBenefit).toFixed(1));
    paybackPeriodSeasons = Math.max(1, Math.round(paybackPeriodYears * 2));
  } else {
    paybackPeriodYears = 99; // Non-recovering under current assumptions
    paybackPeriodSeasons = 99;
  }

  // 3-Year and 5-Year Net Benefit
  const threeYearNetBenefit = Math.round((netAnnualBenefit * 3) - netEquipmentCost);
  const fiveYearNetBenefit = Math.round((netAnnualBenefit * 5) - netEquipmentCost);

  const assumptions: string[] = [
    `Farm Area: ${farmSize} Acres evaluated over 2 primary agricultural seasons per year.`,
    `Gross Equipment Price: ₹${equipCost.toLocaleString('en-IN')} with ${subsidyPct}% government subsidy deduction (₹${subsidyAmount.toLocaleString('en-IN')}).`,
    `Net Capital Investment by Farmer: ₹${netEquipmentCost.toLocaleString('en-IN')}.`,
    `Annual Operational Savings: Water: ₹${Math.round(waterSavings).toLocaleString('en-IN')}, Fertilizer: ₹${Math.round(fertilizerSavings).toLocaleString('en-IN')}, Labour: ₹${Math.round(labourSavings).toLocaleString('en-IN')}, Fuel: ₹${Math.round(dieselSavings).toLocaleString('en-IN')}.`,
    `Yield Improvement Factor: Includes a 50% safety cushion to account for unpredictable seasonal climate variations.`,
    `Annual Recurring Maintenance: Deducted at ₹${maintenance.toLocaleString('en-IN')} per year.`
  ];

  return {
    input,
    net_equipment_cost: netEquipmentCost,
    subsidy_amount: subsidyAmount,
    estimated_annual_savings: totalAnnualSavings,
    net_annual_benefit: netAnnualBenefit,
    payback_period_seasons: paybackPeriodSeasons,
    payback_period_years: paybackPeriodYears,
    three_year_net_benefit: threeYearNetBenefit,
    five_year_net_benefit: fiveYearNetBenefit,
    assumptions,
    disclaimer: "Notice: These calculations are estimates based solely on the assumptions you entered. Real farm yields, market crop prices, weather variations, and fuel rates vary by district and season. Never treat financial projections as a yield guarantee."
  };
}
