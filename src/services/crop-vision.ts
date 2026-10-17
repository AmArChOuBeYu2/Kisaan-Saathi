import { CropScanRequest, CropScanResult } from '@/types';

export interface ICropVisionService {
  analyzeCropImage(request: CropScanRequest): Promise<CropScanResult>;
}

// Deterministic agronomic symptom classification matrix based on Indian Council of Agricultural Research (ICAR) field guidelines
function getRuleBasedAssessment(crop: string, symptoms: string): Omit<CropScanResult, 'created_at' | 'is_live_ai' | 'analysis_method'> {
  const sym = symptoms.toLowerCase();
  const _c = crop.toLowerCase();

  // 1. Rust Diseases (Wheat Yellow/Stripe Rust, Brown Rust)
  if (sym.includes('rust') || sym.includes('stripe') || sym.includes('pustule') || sym.includes('रतुआ')) {
    return {
      crop_name: crop,
      suspected_issue: "Yellow Stripe Rust (Puccinia striiformis / पीला रतुआ)",
      category: "fungal",
      confidence_score: 0.75,
      preliminary_assessment: "Yellow-orange fungal pustules arranged in linear stripes on upper leaves. High risk in cool, moist weather (10°C - 20°C).",
      physical_checks: [
        "Rub the yellow stripes with your fingers or a clean white tissue to check if bright yellow powdery spores transfer.",
        "Inspect whether pustules are arranged in neat parallel rows following the leaf veins.",
        "Check whether infection is spreading in distinct circular patches ('foci') in the field."
      ],
      safe_immediate_actions: [
        "Avoid excessive nitrogenous top-dressing which makes canopy lush and accelerates rust spread.",
        "Consult KVK or local agricultural officer for approved fungicide spray (e.g. Propiconazole 25% EC @ 1ml/L) if disease is progressing.",
        "Ensure field drainage is clear to prevent prolonged leaf wetness."
      ],
      preventive_measures: [
        "Sow rust-resistant varieties recommended by ICAR-IIWBR (e.g., HD-2967, DBW-187, DBW-303).",
        "Adopt timely sowing to escape late-season spore showers from Himalayan foothills.",
        "Monitor fields weekly from January to March during susceptible growth stages."
      ],
      expert_advisory: "Notice: Generated via offline agronomic rule-matching. Yellow rust spreads rapidly via windborne urediniospores. Immediately alert your local Krishi Vigyan Kendra (KVK)."
    };
  }

  // 2. Blast Disease (Rice / Finger Millet)
  if (sym.includes('blast') || sym.includes('spindle') || sym.includes('lesion') && _c.includes('rice')) {
    return {
      crop_name: crop,
      suspected_issue: "Rice Leaf Blast (Magnaporthe oryzae / धान का झुलसा रोग)",
      category: "fungal",
      confidence_score: 0.70,
      preliminary_assessment: "Spindle-shaped or diamond-shaped lesions with grayish-white centers and brownish-red borders on leaf blades.",
      physical_checks: [
        "Check if lesions have pointed ends (eye-shaped or spindle-shaped).",
        "Inspect leaf collars, neck nodes, and panicles for blackish rot.",
        "Look for lesions coalescing into large irregular dry patches on the canopy."
      ],
      safe_immediate_actions: [
        "Avoid applying urea while active lesions are spreading on the foliage.",
        "Maintain water level in the paddy field (blast is worse under drought stress / aerobic soil conditions).",
        "Consult local extension officer for recommended bio-agent or fungicide application."
      ],
      preventive_measures: [
        "Treat seed with Trichoderma viride or carbendazim before nursery raising.",
        "Use balanced N:P:K fertilization (split nitrogen into 3 doses).",
        "Plant blast-resistant paddy cultivars suitable for your agro-climatic zone."
      ],
      expert_advisory: "Notice: Generated via offline agronomic rule-matching. Severe leaf blast can advance to neck blast at heading. Consult your local Krishi Vigyan Kendra (KVK)."
    };
  }

  // 3. Bollworm / Caterpillar / Borer Pests (Cotton, Chickpea, Tomato, Sugarcane)
  if (sym.includes('bollworm') || sym.includes('caterpillar') || sym.includes('bore') || sym.includes('hole') || sym.includes('droppings') || sym.includes('इल्ली')) {
    return {
      crop_name: crop,
      suspected_issue: "Bollworm / Stem Borer Infestation (Helicoverpa armigera / सुंडी कीट)",
      category: "pest",
      confidence_score: 0.70,
      preliminary_assessment: "Caterpillar larva boring into flower buds, squares, bolls, or stems, accompanied by visible frass (fecal pellets).",
      physical_checks: [
        "Inspect squares, young bolls, and fruits for circular entry holes with frass near the hole.",
        "Search under terminal leaves and near flower buds in early morning or evening for active larvae.",
        "Check pheromone traps: 8 or more moths per trap for 3 consecutive days indicates economic threshold (ETL) breach."
      ],
      safe_immediate_actions: [
        "Install pheromone traps (5 per acre for monitoring, 15-20 per acre for mass trapping).",
        "Handpick and destroy large visible caterpillars and flared-up squares during early morning.",
        "Apply 5% Neem Seed Kernel Extract (NSKE) or Bacillus thuringiensis (Bt) spray in early instars."
      ],
      preventive_measures: [
        "Grow cowpea, marigold, or maize as border/trap crops around the field.",
        "Release Trichogramma egg parasitoids @ 50,000 per acre at weekly intervals.",
        "Deep summer ploughing to expose pupae to predatory birds and intense heat."
      ],
      expert_advisory: "Notice: Generated via offline agronomic rule-matching. Apply integrated pest management (IPM) before chemical intervention. Consult your local Krishi Vigyan Kendra (KVK)."
    };
  }

  // 4. Powdery Mildew
  if (sym.includes('white powder') || sym.includes('white coating') || sym.includes('powder')) {
    return {
      crop_name: crop,
      suspected_issue: "Powdery Mildew (Fungal Infection / चूर्णिल आसिता)",
      category: "fungal",
      confidence_score: 0.70,
      preliminary_assessment: "Superficial white powdery talc-like fungal growth described on leaf surface and stems. Typically thrives in moderate warm weather with high relative humidity.",
      physical_checks: [
        "Rub the white spots gently with your thumb: if dust-like spores rub off onto your finger, it indicates powdery mildew.",
        "Check whether younger top leaves or older shaded bottom leaves are affected first.",
        "Inspect stems and pods for white fungal patches."
      ],
      safe_immediate_actions: [
        "Spray 0.5% wettable sulfur or 5% neem seed kernel extract (NSKE) during early morning.",
        "Prune and safely burn or bury heavily infected lower leaves away from the field.",
        "Avoid excessive nitrogenous fertilizer application which fosters tender succulent leaf growth susceptible to fungi."
      ],
      preventive_measures: [
        "Ensure proper plant-to-plant spacing to facilitate sun penetration and cross-canopy air circulation.",
        "Rotate with non-susceptible crops in next season.",
        "Use resistant varieties recommended by your local State Agricultural University."
      ],
      expert_advisory: "Notice: This report was generated via offline agronomic rule-matching. Confirm with your Block Agricultural Officer or Krishi Vigyan Kendra (KVK) before applying chemical fungicides."
    };
  }

  if (sym.includes('yellow') && (sym.includes('spot') || sym.includes('halo') || sym.includes('brown'))) {
    return {
      crop_name: crop,
      suspected_issue: "Leaf Spot / Early Blight Complex (पत्ती धब्बा रोग)",
      category: "fungal",
      confidence_score: 0.65,
      preliminary_assessment: "Concentric brown-to-dark lesions surrounded by chlorotic yellow halos. Often initiated by soil splash during rain or overhead irrigation.",
      physical_checks: [
        "Look for concentric circular 'target board' rings within the brown lesions.",
        "Check lower leaves closest to the ground where humidity and soil splash are highest.",
        "Inspect the plant stems for dark sunken lesions or stem girdling."
      ],
      safe_immediate_actions: [
        "Remove and destroy severely spotted lower leaves to reduce fungal spore load.",
        "Switch from overhead sprinkler to base drip or furrow irrigation to keep foliage dry.",
        "Apply organic Trichoderma harzianum soil and foliar drench."
      ],
      preventive_measures: [
        "Maintain clean field borders and eradicate alternative weed hosts.",
        "Avoid waterlogging and practice deep summer ploughing.",
        "Ensure balanced potash (MOP) fertilization to reinforce leaf cell wall rigidity."
      ],
      expert_advisory: "Notice: This report was generated via offline agronomic rule-matching. Consult Krishi Vigyan Kendra to confirm if systemic treatment is warranted."
    };
  }

  // 2. Nutrient Deficiency (Chlorosis, Yellowing, Purpling)
  if (sym.includes('yellow') && !sym.includes('spot') && (sym.includes('lower') || sym.includes('vein') || sym.includes('entire leaf'))) {
    return {
      crop_name: crop,
      suspected_issue: "Nutrient Chlorosis (Likely Nitrogen or Zinc Deficiency / पोषक तत्व की कमी)",
      category: "nutrient_deficiency",
      confidence_score: 0.60,
      preliminary_assessment: "Uniform chlorosis without necrotic spots. If starting on older lower leaves, Nitrogen deficiency is common. If interveinal on upper leaves, Zinc or Iron deficiency is indicated.",
      physical_checks: [
        "Examine whether yellowing started strictly on older bottom leaves (N deficiency) or new emerging leaves (Zn/Fe deficiency).",
        "Check root system: pull one affected plant and inspect for root rot, nematode galls, or healthy white root hairs.",
        "Verify if soil has been continuously waterlogged, which prevents nutrient uptake."
      ],
      safe_immediate_actions: [
        "For Nitrogen: Apply a light foliar spray of 1-2% dissolved urea or vermicompost tea.",
        "For Zinc: Spray 0.5% Zinc Sulfate (ZnSO4) mixed with 0.25% slaked lime to prevent leaf scorching.",
        "Aerate compacted soil with light inter-cultivation."
      ],
      preventive_measures: [
        "Conduct a laboratory Soil Health Card test every 2 years.",
        "Incorporate 4-5 tonnes of well-decomposed Farm Yard Manure (FYM) per acre before sowing.",
        "Avoid over-irrigation that causes root suffocation."
      ],
      expert_advisory: "Notice: This report was generated via offline agronomic rule-matching. Visual leaf chlorosis can resemble virus infection or root nematode damage. Get a soil test at your nearest KVK."
    };
  }

  // 3. Sucking Pests / Curling (Aphids, Thrips, Whitefly)
  if (sym.includes('curl') || sym.includes('sticky') || sym.includes('wrinkled') || sym.includes('aphid') || sym.includes('puckering')) {
    return {
      crop_name: crop,
      suspected_issue: "Sucking Pest Infestation (Aphids / Thrips / Whitefly / रस चूसक कीट)",
      category: "pest",
      confidence_score: 0.70,
      preliminary_assessment: "Upward or downward leaf curling, puckering, or sticky honey-dew secretions. Sucking pests sap plant nutrients and can transmit viral diseases.",
      physical_checks: [
        "Turn affected leaves over: look closely underneath for tiny green/black aphids, translucent whiteflies, or slender yellow thrips.",
        "Check for presence of black sooty mould growing on sticky leaf deposits.",
        "Inspect leaf tips and flower buds for clustering colonies."
      ],
      safe_immediate_actions: [
        "Install yellow and blue sticky traps (15-20 traps per acre at crop canopy height).",
        "Spray 5ml Neem oil (10,000 ppm) per liter of water with a few drops of liquid soap in the evening.",
        "Use a forceful jet spray of clean water early morning to dislodge soft-bodied aphid colonies."
      ],
      preventive_measures: [
        "Plant border crops like maize, sorghum, or marigold to trap pests and host beneficial ladybird beetles.",
        "Avoid excessive synthetic pyrethroids which wipe out natural predator insects.",
        "Maintain clean bunds free of weed reservoirs."
      ],
      expert_advisory: "Notice: This report was generated via offline agronomic rule-matching. If curling is accompanied by mosaic mottling, virus transmission may be underway. Have an extension officer inspect in person."
    };
  }

  // 4. Default Crop-specific fallback
  return {
    crop_name: crop,
    suspected_issue: `General Foliar Stress or Early Stage Infection in ${crop}`,
    category: "unknown",
    confidence_score: 0.50,
    preliminary_assessment: `Reported symptoms (${symptoms}) indicate physiological stress, early fungal incubation, or localized root limitation.`,
    physical_checks: [
      "Check the underside of affected leaves using a 10x magnifying glass for microscopic mites or spore pustules.",
      "Dig around the root zone to inspect root health, soil moisture levels, and grub presence.",
      "Compare affected plants with nearby healthy plants in the same plot."
    ],
    safe_immediate_actions: [
      "Avoid immediate heavy pesticide spraying until the causal agent is verified.",
      "Ensure proper drainage and inspect irrigation frequency.",
      "Isolate severely wilting plants to prevent potential spread."
    ],
    preventive_measures: [
      "Follow seed treatment with bio-fungicide (Trichoderma viride @ 4-5g/kg seed) before next planting.",
      "Practice balanced NPK fertilization with required micronutrients.",
      "Keep records of symptom progression over the next 48 hours."
    ],
    expert_advisory: "Notice: Offline Rule-Based Match. Digital preliminary analysis cannot replace on-site agronomic inspection. Please take a physical sample to your local Block Agriculture Office or Krishi Vigyan Kendra (KVK)."
  };
}

export class ModularCropVisionService implements ICropVisionService {
  async analyzeCropImage(request: CropScanRequest): Promise<CropScanResult> {
    const { crop_name, symptoms, image_data_url } = request;
    const apiKey = process.env.GEMINI_API_KEY;

    // If real Gemini API key is available AND an image was uploaded
    if (apiKey && apiKey.trim() !== '' && !apiKey.includes('placeholder') && image_data_url && image_data_url.startsWith('data:')) {
      try {
        const visionResult = await this.callGeminiVision(crop_name, symptoms, image_data_url, apiKey);
        return visionResult;
      } catch (err: any) {
        console.warn("Gemini vision analysis failed or timed out:", err.message);
        // Fall back gracefully with clear offline labeling
      }
    }

    // Grounded agronomy rule-based diagnostic assessment (offline / no image)
    const assessment = getRuleBasedAssessment(crop_name, symptoms);

    return {
      ...assessment,
      is_live_ai: false,
      analysis_method: 'offline_agronomic_rule',
      created_at: new Date().toISOString(),
    };
  }

  private async callGeminiVision(
    cropName: string,
    symptoms: string,
    imageDataUrl: string,
    apiKey: string
  ): Promise<CropScanResult> {
    const match = imageDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
    if (!match) {
      throw new Error("Invalid image format. Expected base64 data URL.");
    }

    const mimeType = match[1];
    const base64Data = match[2];

    const prompt = `You are an expert plant pathologist and agronomist inspecting a crop problem in Indian agriculture.
Crop Name: "${cropName}"
Reported Symptoms: "${symptoms}"

Analyze the provided image of the plant leaf/crop.
Instructions:
1. Provide a preliminary diagnostic evaluation based on visible lesion patterns, chlorosis, insect damage, or fungal structures.
2. Clearly state that this is a preliminary visual screening, NOT a definitive laboratory test.
3. Keep confidence score realistic between 0.40 and 0.85 (never 1.0 / 100%).
4. List physical checks the farmer can perform on the field to verify the diagnosis.
5. Provide safe, non-toxic immediate cultural/biological remedies.
6. Warn against unverified hazardous chemical spraying without local Krishi Vigyan Kendra (KVK) confirmation.

Respond in valid JSON ONLY with this schema:
{
  "suspected_issue": "Name of disease/pest/deficiency in English and Hindi",
  "category": "pest" | "fungal" | "bacterial" | "nutrient_deficiency" | "environmental" | "unknown",
  "confidence_score": 0.70,
  "preliminary_assessment": "Clear visual description of what is seen on the leaves/plant",
  "physical_checks": ["Field check 1", "Field check 2"],
  "safe_immediate_actions": ["Safe action 1", "Safe action 2"],
  "preventive_measures": ["Preventive measure 1", "Preventive measure 2"],
  "expert_advisory": "Safety advisory recommending local KVK or extension officer confirmation"
}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);

    const modelName = 'gemini-2.5-flash';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                }
              },
              {
                text: prompt,
              }
            ]
          }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          }
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini Vision HTTP ${res.status}: ${errText.slice(0, 150)}`);
      }

      const json = await res.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error("No output from Gemini Vision model");
      }

      const parsed = JSON.parse(rawText);

      return {
        crop_name: cropName,
        suspected_issue: parsed.suspected_issue || `Observed foliar condition in ${cropName}`,
        category: ['pest', 'fungal', 'bacterial', 'nutrient_deficiency', 'environmental', 'unknown'].includes(parsed.category)
          ? parsed.category
          : 'unknown',
        confidence_score: typeof parsed.confidence_score === 'number'
          ? Math.min(0.85, Math.max(0.35, parsed.confidence_score))
          : 0.65,
        preliminary_assessment: parsed.preliminary_assessment || "Visual examination completed with preliminary observations.",
        physical_checks: Array.isArray(parsed.physical_checks) ? parsed.physical_checks : [],
        safe_immediate_actions: Array.isArray(parsed.safe_immediate_actions) ? parsed.safe_immediate_actions : [],
        preventive_measures: Array.isArray(parsed.preventive_measures) ? parsed.preventive_measures : [],
        expert_advisory: parsed.expert_advisory || "Important: This preliminary visual assessment must be confirmed with local KVK experts before purchasing chemical treatments.",
        is_live_ai: true,
        analysis_method: 'gemini_vision',
        created_at: new Date().toISOString(),
      };
    } catch (err: any) {
      clearTimeout(timeoutId);
      throw err;
    }
  }
}

export const cropVisionService = new ModularCropVisionService();
