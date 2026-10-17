import { FarmingTechnology } from '@/types';

export const VERIFIED_TECHNOLOGY_CATALOG: FarmingTechnology[] = [
  {
    id: "soil-capacitance-sensor",
    name: "Wireless Soil Moisture & Temperature Sensor",
    hindi_name: "वायरलेस मिट्टी नमी व तापमान सेंसर",
    category: "soil_moisture",
    purpose: "Measures moisture tension in root zone so farmers irrigate only when crops actually need water, saving electricity and diesel.",
    how_it_works: "A sealed probe is inserted into root depth (15cm - 45cm). High-frequency electrical pulses measure soil dielectric constant and transmit readings to a solar node or farmer's mobile via Bluetooth/GSM.",
    indicative_price_inr: {
      min: 4500,
      max: 12000,
      notes: "Price for 2-probe kit with mobile app link. Solar hub models cost ₹15,000–₹22,000.",
      source: "ICAR-Central Institute of Agricultural Engineering / Indian AgTech marketplace quotes",
      verified_date: "2026-08-15"
    },
    benefits: [
      "Saves 20% to 35% irrigation water and pump diesel/electricity",
      "Prevents root rot and fungal disease caused by accidental overwatering",
      "Gives clear color indicators (Green: Adequate, Orange: Plan watering, Red: Stress)"
    ],
    limitations: [
      "Requires accurate depth installation for different crop root zones",
      "Must be removed before deep ploughing or rotavator use",
      "Saline soils require recalibration for accurate dielectric readings"
    ],
    maintenance_needs: "Clean probe prongs annually with mild vinegar to remove mineral scale; inspect cable conduit for rodent damage before sowing season.",
    suitable_farm_size: "1 to 10 Acres (1 node per 2-3 uniform soil acres)",
    suitable_crops: ["Cotton", "Sugarcane", "Wheat", "Tomato", "Paddy (AWD method)", "Chili"],
    connectivity_and_power: "Operates on 2x AA Lithium batteries (18-month life) or mini solar cell. 2G/4G GSM or Bluetooth BLE.",
    lower_cost_alternatives: [
      "Soil Tensiometer (Manual vacuum gauge) costing ₹1,200 - ₹2,200",
      "Feel and Appearance Method (Soil ball test) - Free manual agronomic practice"
    ],
    ownership_options: ["purchase", "shared_subsidy"],
    subsidy_schemes: ["Sub-Mission on Agricultural Mechanization (SMAM) - up to 40-50% for SC/ST/Small farmers", "State Micro-Irrigation Promotion Grants"],
    source_url: "https://agrimachinery.nic.in"
  },
  {
    id: "smart-drip-controller",
    name: "Automated Solar Drip Irrigation Controller",
    hindi_name: "स्वचालित सोलर ड्रिप सिंचाई नियंत्रक",
    category: "smart_irrigation",
    purpose: "Controls motorized ball valves and pump motor automatically based on scheduled timers or soil sensor signals.",
    how_it_works: "Connects to your starter panel and pipeline solenoid valves. You set your irrigation schedule on a keypad or SMS. The unit turns the pump on/off and automatically switches from one field block to another.",
    indicative_price_inr: {
      min: 8000,
      max: 24000,
      notes: "Basic GSM motor starter controller starts at ₹4,000; multi-valve automated unit starts at ₹14,000.",
      source: "National Small Industries Corporation (NSIC) registered manufacturers",
      verified_date: "2026-07-20"
    },
    benefits: [
      "No need to walk to tubewell at midnight or during cold winter nights",
      "Protects pump against dry-run, voltage fluctuations, and phase reversal",
      "Uniform water delivery directly to roots without surface runoff"
    ],
    limitations: [
      "Requires clean filtered water; clogged drippers reduce system efficacy",
      "Requires active SIM card with basic network reception at the tubewell"
    ],
    maintenance_needs: "Flush solenoid valve diaphragm filters monthly; inspect starter contacts before kharif and rabi sowing seasons.",
    suitable_farm_size: "2 to 25 Acres",
    suitable_crops: ["Tomato", "Paddy", "Sugarcane", "Banana", "Pomegranate", "Cotton"],
    connectivity_and_power: "AC/DC hybrid power (connects to 3-phase pump or 12V backup solar battery). GSM SMS/IVR call control.",
    lower_cost_alternatives: [
      "Manual multi-port valve manifold with mechanical timer (₹2,500 - ₹4,500)",
      "Standard mobile motor starter switch with miss-call activation (₹1,800 - ₹3,000)"
    ],
    ownership_options: ["purchase", "shared_subsidy"],
    subsidy_schemes: ["Pradhan Mantri Krishi Sinchayee Yojana (PMKSY) - Per Drop More Crop (55% for small/marginal farmers)"],
    source_url: "https://pmksy.gov.in"
  },
  {
    id: "solar-pump-kusum",
    name: "Solar-Powered Tubewell Pumping System (3HP - 5HP)",
    hindi_name: "सोलर ट्यूबवेल पंपिंग सिस्टम (3HP - 5HP)",
    category: "solar_pumping",
    purpose: "Replaces expensive diesel pumps and erratic electrical grid connections with reliable daytime solar energy for irrigation.",
    how_it_works: "High-efficiency monocrystalline solar panels generate DC power, converted by a Variable Frequency Drive (VFD) controller to drive a submersible or surface water pump during peak daylight.",
    indicative_price_inr: {
      min: 165000,
      max: 275000,
      notes: "Farmer's share after PM-KUSUM subsidy is typically ₹45,000 - ₹85,000 (up to 60% combined Central + State subsidy).",
      source: "Ministry of New and Renewable Energy (MNRE) PM-KUSUM Component-B benchmark costs",
      verified_date: "2026-09-01"
    },
    benefits: [
      "Completely eliminates recurring diesel bills (saves ₹30,000 - ₹75,000 annually)",
      "Provides dependable water during daytime hours without waiting for nighttime grid power",
      "Low maintenance with 25-year panel performance warranty"
    ],
    limitations: [
      "High initial capital requirement without government subsidy",
      "Pumping volume decreases during heavily overcast monsoon days",
      "Requires secure installation to prevent panel theft or vandalization"
    ],
    maintenance_needs: "Wipe dust off solar panels with soft cloth and clean water every 2 weeks; check pump intake screen every 6 months.",
    suitable_farm_size: "2 to 15 Acres (depending on water table depth)",
    suitable_crops: ["All crops (Wheat, Paddy, Mustard, Pulses, Vegetables)"],
    connectivity_and_power: "Pure Solar PV array with automatic MPPT tracking controller.",
    lower_cost_alternatives: [
      "Solar portable trolley rental via local Custom Hiring Centre (CHC) at ₹150 - ₹250/hour",
      "Community tube-well sharing agreement"
    ],
    ownership_options: ["purchase", "shared_subsidy", "rental_chc"],
    subsidy_schemes: ["PM-KUSUM Component-B (60% subsidy: 30% Central + 30% State, 30% bank loan, 10% farmer share)"],
    source_url: "https://pmkusum.mnre.gov.in"
  },
  {
    id: "laser-land-leveler",
    name: "Laser-Guided Land Leveler (Tractor Mounted)",
    hindi_name: "लेजर लैंड लेवलर (ट्रैक्टर माउंटेड)",
    category: "laser_leveling",
    purpose: "Flattens field with millimeter precision, eliminating slope variations that cause puddles and dry patches.",
    how_it_works: "A rotary laser transmitter sends a 360-degree flat beam across the field. A receiver mast on the scraper bucket senses the beam and uses hydraulic valves to automatically raise or lower the blade.",
    indicative_price_inr: {
      min: 280000,
      max: 380000,
      notes: "Recommended for rental through Custom Hiring Centres (CHC) at ₹700 - ₹1,200 per hour rather than outright individual purchase.",
      source: "Punjab Agricultural University (PAU) & Haryana Agriculture Dept custom hiring rate schedules",
      verified_date: "2026-06-10"
    },
    benefits: [
      "Reduces irrigation water requirement by 20% to 25% from first season",
      "Improves crop germination uniformity and weed control",
      "Increases arable field area by 2% to 3% through reduced bunding requirements"
    ],
    limitations: [
      "Requires a 50HP+ tractor with dual-acting hydraulic spool valves",
      "Field must be ploughed and free of heavy stubble before leveling operation"
    ],
    maintenance_needs: "Check hydraulic fluid levels weekly; lubricate bucket pivot bushings every 50 hours of operation; keep optical receiver lens clean and protected in storage box.",
    suitable_farm_size: "All farm sizes via Custom Hiring Centre (CHC) rental; purchase suitable only for CHC entrepreneurs",
    suitable_crops: ["Paddy", "Wheat", "Sugarcane", "Cotton", "Maize"],
    connectivity_and_power: "Powered by tractor 12V electrical and hydraulic system.",
    lower_cost_alternatives: [
      "Rental from local Farmer Producer Organisation (FPO) or CHC for ₹800/hr (takes 1.5 - 2 hrs per acre)",
      "Traditional wooden/iron drag plank (Karaha) - labour intensive with modest precision"
    ],
    ownership_options: ["rental_chc", "shared_subsidy"],
    subsidy_schemes: ["SMAM CHC establishment subsidy up to 40% (up to ₹10 Lakhs for FPO machinery banks)"],
    source_url: "https://agrimachinery.nic.in"
  },
  {
    id: "battery-power-weeder",
    name: "Electric / Lithium-Battery Inter-Row Rotary Weeder",
    hindi_name: "बैटरी चालित इंटर-रो रोटरी वीडर (निराई-गुड़ाई यंत्र)",
    category: "mechanization",
    purpose: "Removes weeds between crop rows and aerates root soil without back-breaking manual khurpi weeding.",
    how_it_works: "A lightweight brushless DC electric motor turns rotary tines that slice weeds at 3-5 cm depth and incorporate organic matter into the soil.",
    indicative_price_inr: {
      min: 16000,
      max: 28000,
      notes: "Battery electric model costs ₹18,000–₹26,000; 2-stroke petrol model costs ₹12,000–₹18,000.",
      source: "Directorate of Weed Research (ICAR-DWR) tested models",
      verified_date: "2026-08-01"
    },
    benefits: [
      "Replaces 8 to 12 manual labour days per acre, saving ₹2,500 - ₹4,000 per weeding cycle",
      "No petrol mixing or exhaust fumes; instant push-button start",
      "Compact size allows easy maneuvering between narrow vegetable and pulse rows"
    ],
    limitations: [
      "Requires crop planted in uniform rows with at least 30cm spacing",
      "Not suitable for stony ground or heavily waterlogged clay soil"
    ],
    maintenance_needs: "Brush dirt and dry grass off rotary tines after every field use; recharge lithium battery to 50-60% if storing off-season.",
    suitable_farm_size: "0.5 to 5 Acres",
    suitable_crops: ["Tomato", "Chili", "Soybean", "Maize", "Cotton", "Vegetables", "Pulses"],
    connectivity_and_power: "36V or 48V Lithium-ion swappable battery pack (2.5 to 3.5 hours run-time per charge).",
    lower_cost_alternatives: [
      "Manual Wheel Hoe (साइकिल वीडर) costing ₹1,200 - ₹2,000",
      "Manual Dutch hoe (खुरपा) costing ₹200 - ₹400"
    ],
    ownership_options: ["purchase", "rental_chc"],
    subsidy_schemes: ["State Farm Mechanization DBT Schemes (40% to 50% subsidy on women farmer / SC / ST quotas)"],
    source_url: "https://agricoop.nic.in"
  },
  {
    id: "agricultural-drone-spraying",
    name: "Kisan Drone Spraying Service (Shared / CHC Access)",
    hindi_name: "किसान ड्रोन स्प्रे सेवा (किराया / कस्टम हायरिंग)",
    category: "crop_monitoring",
    purpose: "Applies bio-pesticides, micronutrients, or liquid nano-urea uniformly over 1 acre in 7-10 minutes with minimal water.",
    how_it_works: "A 10-liter payload hexacopter drone flies 2-3 meters above canopy using radar terrain following. Downward rotor prop-wash penetrates lower leaves for 360-degree spray coverage.",
    indicative_price_inr: {
      min: 400,
      max: 650,
      notes: "Rental rate: ₹450 to ₹600 per acre per spray through IFFCO / FPO drone pilots. Outright purchase costs ₹4.5 Lakhs - ₹7 Lakhs.",
      source: "ICAR & IFFCO Drone Didi / PACS pilot standard rental rates",
      verified_date: "2026-09-10"
    },
    benefits: [
      "Requires only 10 liters of water per acre compared to 150-200 liters with manual knapsack sprayers",
      "Zero human skin or inhalation contact with chemical mist",
      "Covers 15-20 acres per day, completing urgent disease control before weather changes"
    ],
    limitations: [
      "Requires calm wind conditions (< 15 km/h) to prevent spray drift",
      "High tree branches or low-hanging high-voltage wires obstruct automated flight paths"
    ],
    maintenance_needs: "Managed entirely by certified CHC / FPO pilot (no farmer maintenance required for rental service).",
    suitable_farm_size: "Accessible for any acreage via local drone pilot booking",
    suitable_crops: ["Paddy", "Wheat", "Sugarcane", "Cotton", "Soybean", "Mustard"],
    connectivity_and_power: "High-capacity smart Lipo batteries charged via portable DG generator or farm solar station.",
    lower_cost_alternatives: [
      "Battery-operated knapsack sprayer (16L) costing ₹2,200 - ₹3,500",
      "Tractor-mounted boom sprayer rental from CHC"
    ],
    ownership_options: ["rental_chc"],
    subsidy_schemes: ["Sub-Mission on Agricultural Mechanization (Kisan Drone Subsidy up to ₹5 Lakhs for FPOs / CHCs, 100% grant for ICAR/KVKs)"],
    source_url: "https://agricoop.nic.in"
  }
];
