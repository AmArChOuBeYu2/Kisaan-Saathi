export type SupportedLanguage = 'en' | 'hi';

export interface FarmerProfile {
  id: string;
  user_id: string;
  full_name: string;
  preferred_language: SupportedLanguage;
  state: string;
  district: string;
  village?: string;
  farm_size: number;
  farm_size_unit: 'acres' | 'bigha' | 'hectares' | 'guntha';
  crops: Array<{
    name: string;
    stage: 'sowing' | 'vegetative' | 'flowering' | 'fruiting' | 'harvesting';
  }>;
  irrigation_method?: 'drip' | 'sprinkler' | 'flood' | 'rainfed' | 'borewell' | 'other';
  soil_type?: 'black' | 'alluvial' | 'red' | 'sandy_loam' | 'clay' | 'unknown';
  equipment_budget?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ConversationHistoryMessage {
  role: 'user' | 'model' | 'assistant';
  text?: string;
  content?: string;
}

export interface FarmingAssistantRequest {
  query: string;
  language?: SupportedLanguage;
  conversation_id?: string;
  profile?: any;
  image_url?: string;
  history?: ConversationHistoryMessage[];
  weather_summary?: string;
}

export interface FarmingAssistantResponse {
  interpreted_problem: string;
  possible_causes: string[];
  recommended_checks: string[];
  practical_next_steps: string[];
  preventive_measures: string[];
  uncertainty: 'low' | 'medium' | 'high';
  sources: string[];
  disclaimer: string;
  follow_up_questions?: string[];
  is_live_ai: boolean;
  provider_note?: string;
}

export interface CropScanRequest {
  crop_name: string;
  symptoms: string;
  symptoms_started_days_ago?: number;
  image_data_url?: string;
  notes?: string;
}

export interface CropScanResult {
  id?: string;
  crop_name: string;
  suspected_issue: string;
  category: 'pest' | 'fungal' | 'bacterial' | 'nutrient_deficiency' | 'environmental' | 'unknown';
  confidence_score: number;
  preliminary_assessment: string;
  physical_checks: string[];
  safe_immediate_actions: string[];
  preventive_measures: string[];
  expert_advisory: string;
  is_live_ai: boolean;
  analysis_method: 'gemini_vision' | 'offline_agronomic_rule';
  created_at: string;
}

export interface WeatherLocation {
  name: string;
  state?: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temp_c: number;
  apparent_temp_c?: number;
  temp_min_today: number;
  temp_max_today: number;
  humidity: number;
  wind_kph: number;
  weather_code: number;
  condition_text: string;
  rain_mm: number;
}

export interface DailyForecast {
  date: string;
  temp_max: number;
  temp_min: number;
  rain_probability: number;
  precipitation_sum: number;
  condition_text: string;
  weather_code: number;
}

export interface AgriculturalAdvisory {
  id: string;
  type: 'irrigation' | 'spraying' | 'harvest' | 'crop_protection' | 'general';
  urgency: 'advisory' | 'caution' | 'warning';
  title: string;
  recommendation: string;
  rationale: string;
}

export interface WeatherData {
  location: WeatherLocation;
  current: CurrentWeather;
  daily_forecast: DailyForecast[];
  advisories: AgriculturalAdvisory[];
  fetched_at: string;
  is_cached?: boolean;
}

export type TechCategory = 
  | 'soil_moisture' 
  | 'smart_irrigation' 
  | 'solar_pumping' 
  | 'crop_monitoring' 
  | 'laser_leveling' 
  | 'mechanization';

export interface FarmingTechnology {
  id: string;
  name: string;
  hindi_name: string;
  category: TechCategory;
  purpose: string;
  how_it_works: string;
  indicative_price_inr: {
    min: number;
    max: number;
    notes: string;
    source: string;
    verified_date: string;
  };
  benefits: string[];
  limitations: string[];
  maintenance_needs?: string;
  suitable_farm_size: string;
  suitable_crops: string[];
  connectivity_and_power: string;
  lower_cost_alternatives: string[];
  ownership_options: Array<'purchase' | 'rental_chc' | 'shared_subsidy'>;
  subsidy_schemes?: string[];
  source_url?: string;
  is_live_search?: boolean;
  source_snippet?: string;
}

export interface EconomicsInput {
  farm_size_acres: number;
  current_seasonal_input_cost: number;
  equipment_name: string;
  equipment_cost: number;
  subsidy_percentage: number;
  annual_maintenance_cost: number;
  expected_water_savings_pct: number;
  expected_fertilizer_savings_pct: number;
  expected_labour_savings_pct: number;
  expected_diesel_savings_pct: number;
  expected_yield_boost_pct: number;
}

export interface EconomicsResult {
  input: EconomicsInput;
  net_equipment_cost: number;
  subsidy_amount: number;
  estimated_annual_savings: number;
  net_annual_benefit: number;
  payback_period_seasons: number;
  payback_period_years: number;
  three_year_net_benefit: number;
  five_year_net_benefit: number;
  assumptions: string[];
  disclaimer: string;
}

export interface LearningLesson {
  slug: string;
  title: string;
  hindi_title: string;
  category: string;
  read_time_minutes: number;
  summary: string;
  hindi_summary: string;
  sections: Array<{
    heading: string;
    hindi_heading: string;
    content: string;
    hindi_content: string;
    tips?: string[];
    hindi_tips?: string[];
  }>;
  practical_checklist: string[];
  hindi_practical_checklist: string[];
}

export interface SavedHistoryItem {
  id: string;
  user_id?: string;
  type: 'assistant_chat' | 'crop_scan' | 'weather_advisory' | 'technology_bookmark' | 'economics_calculation';
  title: string;
  summary: string;
  data: any;
  created_at: string;
}
