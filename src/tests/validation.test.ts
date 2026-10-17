import { describe, it, expect } from 'vitest';
import { 
  FarmerProfileSchema, 
  FarmingAssistantQuerySchema, 
  CropScanRequestSchema, 
  EconomicsInputSchema 
} from '../lib/validation/schemas';

describe('Zod Validation Schemas', () => {
  it('validates a correct farmer profile schema', () => {
    const validProfile = {
      full_name: 'Harpreet Singh',
      preferred_language: 'en',
      state: 'Punjab',
      district: 'Ludhiana',
      farm_size: 6,
      farm_size_unit: 'acres',
      crops: [{ name: 'Wheat', stage: 'vegetative' }],
      irrigation_method: 'drip',
      soil_type: 'alluvial',
    };

    const res = FarmerProfileSchema.safeParse(validProfile);
    expect(res.success).toBe(true);
  });

  it('rejects an invalid farmer profile with empty name or non-positive farm size', () => {
    const invalidProfile = {
      full_name: 'A', // too short
      state: 'Punjab',
      district: 'Ludhiana',
      farm_size: -2, // negative
      crops: [], // empty crops array
    };

    const res = FarmerProfileSchema.safeParse(invalidProfile);
    expect(res.success).toBe(false);
  });

  it('validates a farming assistant query', () => {
    const validQuery = {
      query: 'Should I irrigate my wheat crop today?',
      language: 'en',
    };
    expect(FarmingAssistantQuerySchema.safeParse(validQuery).success).toBe(true);

    const invalidQuery = {
      query: 'hi', // < 3 characters
    };
    expect(FarmingAssistantQuerySchema.safeParse(invalidQuery).success).toBe(false);
  });

  it('validates crop scan request schema', () => {
    const validScan = {
      crop_name: 'Mustard',
      symptoms: 'White powdery patches appearing on leaves and stems',
      symptoms_started_days_ago: 3,
    };
    expect(CropScanRequestSchema.safeParse(validScan).success).toBe(true);

    const shortSymptoms = {
      crop_name: 'Mustard',
      symptoms: 'spot', // < 5 chars
    };
    expect(CropScanRequestSchema.safeParse(shortSymptoms).success).toBe(false);
  });

  it('validates economics input schema ranges', () => {
    const validEcon = {
      farm_size_acres: 2.5,
      current_seasonal_input_cost: 25000,
      equipment_name: 'Tensiometer',
      equipment_cost: 2500,
      subsidy_percentage: 50,
      annual_maintenance_cost: 200,
      expected_water_savings_pct: 25,
      expected_fertilizer_savings_pct: 10,
      expected_labour_savings_pct: 15,
      expected_diesel_savings_pct: 20,
      expected_yield_boost_pct: 5,
    };
    expect(EconomicsInputSchema.safeParse(validEcon).success).toBe(true);

    const invalidSubsidy = {
      ...validEcon,
      subsidy_percentage: 95, // max allowed is 90
    };
    expect(EconomicsInputSchema.safeParse(invalidSubsidy).success).toBe(false);
  });
});
