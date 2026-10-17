import { describe, it, expect } from 'vitest';
import { calculateFarmEconomics } from '../services/economics';
import { EconomicsInput } from '../types';

describe('Farm Economics Calculation Engine', () => {
  const sampleInput: EconomicsInput = {
    farm_size_acres: 4,
    current_seasonal_input_cost: 40000,
    equipment_name: 'Wireless Soil Moisture Sensor Kit',
    equipment_cost: 15000,
    subsidy_percentage: 40,
    annual_maintenance_cost: 1000,
    expected_water_savings_pct: 30,
    expected_fertilizer_savings_pct: 15,
    expected_labour_savings_pct: 20,
    expected_diesel_savings_pct: 25,
    expected_yield_boost_pct: 5,
  };

  it('correctly calculates subsidized net equipment cost', () => {
    const result = calculateFarmEconomics(sampleInput);
    // 40% of 15000 = 6000 subsidy; net cost = 9000
    expect(result.subsidy_amount).toBe(6000);
    expect(result.net_equipment_cost).toBe(9000);
  });

  it('correctly computes positive annual savings and net annual benefit', () => {
    const result = calculateFarmEconomics(sampleInput);
    expect(result.estimated_annual_savings).toBeGreaterThan(0);
    expect(result.net_annual_benefit).toBe(result.estimated_annual_savings - sampleInput.annual_maintenance_cost);
  });

  it('computes realistic payback period in years and seasons', () => {
    const result = calculateFarmEconomics(sampleInput);
    expect(result.payback_period_years).toBeGreaterThan(0);
    expect(result.payback_period_years).toBeLessThan(10);
    expect(result.payback_period_seasons).toBeGreaterThanOrEqual(1);
  });

  it('calculates 3-year and 5-year cumulative net benefits', () => {
    const result = calculateFarmEconomics(sampleInput);
    expect(result.three_year_net_benefit).toBe((result.net_annual_benefit * 3) - result.net_equipment_cost);
    expect(result.five_year_net_benefit).toBe((result.net_annual_benefit * 5) - result.net_equipment_cost);
  });

  it('handles zero equipment cost gracefully', () => {
    const zeroCostInput: EconomicsInput = {
      ...sampleInput,
      equipment_cost: 0,
      subsidy_percentage: 0,
    };
    const result = calculateFarmEconomics(zeroCostInput);
    expect(result.net_equipment_cost).toBe(0);
    expect(result.payback_period_years).toBe(0);
  });

  it('clamps subsidy percentage between 0 and 90%', () => {
    const highSubsidyInput: EconomicsInput = {
      ...sampleInput,
      subsidy_percentage: 120, // should be clamped to 90
    };
    const result = calculateFarmEconomics(highSubsidyInput);
    expect(result.subsidy_amount).toBe(13500); // 90% of 15000
    expect(result.net_equipment_cost).toBe(1500);
  });
});
