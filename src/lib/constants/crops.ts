export interface CropMetadata {
  id: string;
  name: string;
  hindi_name: string;
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Annual';
  typical_duration_days: number;
  water_requirement: 'Low' | 'Medium' | 'High';
  critical_stages: string[];
}

export const CROPS_CATALOG: CropMetadata[] = [
  {
    id: "wheat",
    name: "Wheat",
    hindi_name: "गेहूं",
    season: "Rabi",
    typical_duration_days: 125,
    water_requirement: "Medium",
    critical_stages: ["Crown Root Initiation (CRI)", "Tillering", "Jointing", "Flowering", "Milking", "Dough"],
  },
  {
    id: "rice",
    name: "Rice (Paddy)",
    hindi_name: "धान / चावल",
    season: "Kharif",
    typical_duration_days: 135,
    water_requirement: "High",
    critical_stages: ["Transplanting", "Active Tillering", "Panicle Initiation", "Flowering", "Grain Filling"],
  },
  {
    id: "cotton",
    name: "Cotton",
    hindi_name: "कपास",
    season: "Kharif",
    typical_duration_days: 160,
    water_requirement: "Medium",
    critical_stages: ["Vegetative", "Square Formation", "Flowering & Boll Formation", "Boll Maturation"],
  },
  {
    id: "mustard",
    name: "Mustard / Rapeseed",
    hindi_name: "सरसों / राई",
    season: "Rabi",
    typical_duration_days: 115,
    water_requirement: "Low",
    critical_stages: ["Rosette", "Branching", "Flowering", "Pod Development"],
  },
  {
    id: "soybean",
    name: "Soybean",
    hindi_name: "सोयाबीन",
    season: "Kharif",
    typical_duration_days: 95,
    water_requirement: "Medium",
    critical_stages: ["Emergence", "Flowering", "Pod Initiation", "Seed Filling"],
  },
  {
    id: "sugarcane",
    name: "Sugarcane",
    hindi_name: "गन्ना",
    season: "Annual",
    typical_duration_days: 360,
    water_requirement: "High",
    critical_stages: ["Germination", "Formative", "Grand Growth", "Ripening"],
  },
  {
    id: "maize",
    name: "Maize (Corn)",
    hindi_name: "मक्का",
    season: "Kharif",
    typical_duration_days: 100,
    water_requirement: "Medium",
    critical_stages: ["Early Vegetative (Knee high)", "Tasseling", "Silking", "Grain Formation"],
  },
  {
    id: "tomato",
    name: "Tomato",
    hindi_name: "टमाटर",
    season: "Zaid",
    typical_duration_days: 110,
    water_requirement: "Medium",
    critical_stages: ["Vegetative", "Flowering", "Fruit Setting", "Ripening"],
  },
  {
    id: "potato",
    name: "Potato",
    hindi_name: "आलू",
    season: "Rabi",
    typical_duration_days: 90,
    water_requirement: "Medium",
    critical_stages: ["Stolon Formation", "Tuber Initiation", "Tuber Bulking"],
  },
  {
    id: "chana",
    name: "Chickpea (Chana)",
    hindi_name: "चना",
    season: "Rabi",
    typical_duration_days: 110,
    water_requirement: "Low",
    critical_stages: ["Branching", "Pre-flowering", "Pod Development"],
  },
];

export const SOIL_TYPES = [
  { id: 'alluvial', name: 'Alluvial Soil (जलोढ़ मिट्टी)', description: 'Fertile loam found in Indo-Gangetic plains' },
  { id: 'black', name: 'Black Cotton Soil (काली मिट्टी)', description: 'High clay, excellent moisture retention, ideal for cotton/soybean' },
  { id: 'red', name: 'Red & Yellow Soil (लाल मिट्टी)', description: 'Porous, rich in iron, needs timely irrigation' },
  { id: 'sandy_loam', name: 'Sandy Loam (बलुई दोमट)', description: 'Well-draining, requires frequent light watering' },
  { id: 'clay', name: 'Clay Soil (चिकनी मिट्टी)', description: 'Dense, slow drainage, prone to waterlogging in heavy rain' },
];

export const IRRIGATION_METHODS = [
  { id: 'drip', name: 'Drip Irrigation (ड्रिप / टपक सिंचाई)', efficiency: '90-95%' },
  { id: 'sprinkler', name: 'Sprinkler System (फव्वारा सिंचाई)', efficiency: '75-80%' },
  { id: 'flood', name: 'Flood / Furrow Irrigation (पारंपरिक क्यारी / नाली)', efficiency: '40-50%' },
  { id: 'borewell', name: 'Borewell / Tube-well (बोरवेल / नलकूप)', efficiency: 'Variable' },
  { id: 'rainfed', name: 'Rainfed (वर्षा आधारित / बारानी)', efficiency: 'Nature dependent' },
];
