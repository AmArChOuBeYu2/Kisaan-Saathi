import { z } from 'zod';

export const FarmerProfileSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters").max(100),
  preferred_language: z.enum(['en', 'hi']).default('en'),
  state: z.string().min(2, "State is required"),
  district: z.string().min(2, "District is required"),
  village: z.string().max(100).optional(),
  farm_size: z.number().positive("Farm size must be greater than zero"),
  farm_size_unit: z.enum(['acres', 'bigha', 'hectares', 'guntha']).default('acres'),
  crops: z.array(z.object({
    name: z.string().min(1, "Crop name is required"),
    stage: z.enum(['sowing', 'vegetative', 'flowering', 'fruiting', 'harvesting']),
  })).min(1, "Select at least one crop"),
  irrigation_method: z.enum(['drip', 'sprinkler', 'flood', 'rainfed', 'borewell', 'other']).optional(),
  soil_type: z.enum(['black', 'alluvial', 'red', 'sandy_loam', 'clay', 'unknown']).optional(),
  equipment_budget: z.number().nonnegative().optional(),
});

export const FarmingAssistantQuerySchema = z.object({
  query: z.string().min(3, "Query must be at least 3 characters").max(1500, "Query cannot exceed 1500 characters"),
  language: z.enum(['en', 'hi']).default('en'),
  conversation_id: z.string().uuid().optional(),
  profile: z.object({
    state: z.string().optional(),
    district: z.string().optional(),
    farm_size: z.number().optional(),
    crops: z.array(z.object({
      name: z.string(),
      stage: z.string().optional(),
    })).optional(),
    irrigation_method: z.string().optional(),
    soil_type: z.string().optional(),
  }).optional(),
  image_url: z.string().optional(),
  history: z.array(z.object({
    role: z.enum(['user', 'model', 'assistant']),
    text: z.string().optional(),
    content: z.string().optional(),
  })).optional(),
  weather_summary: z.string().max(500).optional(),
});

export const CropScanRequestSchema = z.object({
  crop_name: z.string().min(2, "Please select or provide a crop name"),
  symptoms: z.string().min(5, "Please describe visible symptoms (e.g. leaf spots, wilting, curling)"),
  symptoms_started_days_ago: z.number().int().min(0).max(120).optional(),
  image_data_url: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const EconomicsInputSchema = z.object({
  farm_size_acres: z.number().positive("Farm size must be greater than 0"),
  current_seasonal_input_cost: z.number().nonnegative("Input cost must be positive"),
  equipment_name: z.string().min(2, "Equipment name is required"),
  equipment_cost: z.number().positive("Equipment cost must be greater than 0"),
  subsidy_percentage: z.number().min(0).max(90, "Subsidy percentage must be between 0 and 90"),
  annual_maintenance_cost: z.number().nonnegative("Maintenance cost must be non-negative"),
  expected_water_savings_pct: z.number().min(0).max(80),
  expected_fertilizer_savings_pct: z.number().min(0).max(60),
  expected_labour_savings_pct: z.number().min(0).max(80),
  expected_diesel_savings_pct: z.number().min(0).max(80),
  expected_yield_boost_pct: z.number().min(0).max(50),
});

export const WeatherQuerySchema = z.object({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  query: z.string().min(2).optional(),
  crop: z.string().optional(),
  stage: z.string().optional(),
});
