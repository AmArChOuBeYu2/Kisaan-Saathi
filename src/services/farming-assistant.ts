import { FarmingAssistantRequest, FarmingAssistantResponse } from '@/types';

export interface IFarmingAssistantService {
  processQuestion(request: FarmingAssistantRequest): Promise<FarmingAssistantResponse>;
}

export class FarmingAssistantService implements IFarmingAssistantService {
  async processQuestion(request: FarmingAssistantRequest): Promise<FarmingAssistantResponse> {
    const { query, language = 'en', profile } = request;
    const isHindi = language === 'hi';

    const apiKey = process.env.GEMINI_API_KEY;
    const hasLiveAiKey = Boolean(apiKey && apiKey.trim() !== '' && !apiKey.includes('placeholder'));

    if (hasLiveAiKey) {
      try {
        return await this.callLiveGeminiModel(request, apiKey!);
      } catch (err: any) {
        console.warn("Live Gemini API call failed or timed out:", err.message);
        // Fall back to grounded agronomic knowledge engine with honest offline labeling
        return this.generateAgronomicStructuredResponse(
          query,
          isHindi,
          profile,
          false,
          `Live Gemini AI was unavailable (${err.message || 'connection error'}). Displaying offline agronomic guidance from ICAR rules.`
        );
      }
    }

    // Explicitly labeled offline engine when API key is missing
    return this.generateAgronomicStructuredResponse(
      query,
      isHindi,
      profile,
      false,
      isHindi
        ? "सूचना: सर्वर पर लाइव AI क्रेडेंशियल कॉन्फ़िगर नहीं हैं। किसान साथी इनबिल्ट ICAR कृषि नियमों द्वारा सुरक्षित मार्गदर्शन दे रहा है।"
        : "Notice: Live AI API credentials are not configured on the server. Displaying verified offline agronomic guidance from ICAR protocols."
    );
  }

  private async callLiveGeminiModel(
    request: FarmingAssistantRequest,
    apiKey: string
  ): Promise<FarmingAssistantResponse> {
    const isHindi = request.language === 'hi';

    // 1. Build agronomic system context
    const profileSummary = request.profile
      ? `State: ${request.profile.state || 'India'}, District: ${request.profile.district || 'Not specified'}, Farm size: ${request.profile.farm_size || 'N/A'} ${request.profile.farm_size_unit || 'acres'}, Primary crops: ${JSON.stringify(request.profile.crops || [])}, Soil type: ${request.profile.soil_type || 'unspecified'}, Irrigation method: ${request.profile.irrigation_method || 'unspecified'}`
      : 'General Indian Farmer';

    const weatherContext = request.weather_summary
      ? `Recent/Forecasted Weather for Farmer's Location: ${request.weather_summary}`
      : 'Local weather data not directly supplied with query.';

    const systemPrompt = `You are Kisan Saathi (किसान साथी), an expert agricultural companion for Indian farmers.
Farmer Background: ${profileSummary}
Weather Context: ${weatherContext}
Language Preference: ${isHindi ? 'Hindi (Devanagari script only)' : 'English'}

Instructions:
1. Provide practical, accurate, non-hazardous agronomic guidance grounded in ICAR (Indian Council of Agricultural Research) and State Agricultural University recommendations.
2. If essential details are missing (e.g. crop growth stage, watering schedule, leaf position of spots), include 1-2 focused follow-up questions in "follow_up_questions".
3. Never prescribe hazardous chemical pesticides without warning, and never guarantee crop yield or financial profits.
4. Output valid JSON ONLY matching this schema:
{
  "interpreted_problem": "Summary of problem in ${isHindi ? 'Hindi' : 'English'}",
  "possible_causes": ["Cause 1", "Cause 2"],
  "recommended_checks": ["Field check 1", "Field check 2"],
  "practical_next_steps": ["Step 1", "Step 2"],
  "preventive_measures": ["Measure 1", "Measure 2"],
  "uncertainty": "low" | "medium" | "high",
  "sources": ["ICAR - Institution Name", "KVK Handbook"],
  "disclaimer": "Agricultural safety advisory disclaimer",
  "follow_up_questions": ["Follow-up question 1?"]
}`;

    // 2. Build multi-turn conversation contents
    const contents: Array<{ role: string; parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> }> = [];

    // System instruction as first user message or system instruction
    contents.push({
      role: 'user',
      parts: [{ text: systemPrompt }]
    });
    contents.push({
      role: 'model',
      parts: [{ text: isHindi ? '{"status": "ready", "message": "मैं किसान साथी हूं, भारतीय किसानों के लिए तैयार।"}' : '{"status": "ready", "message": "I am Kisan Saathi, ready to assist Indian farmers."}' }]
    });

    // Append conversation history if available
    if (request.history && request.history.length > 0) {
      for (const h of request.history.slice(-6)) { // keep last 6 turns
        const role = (h.role === 'model' || (h.role as string) === 'assistant') ? 'model' : 'user';
        const textContent = h.text || (h as any).content || '';
        if (textContent.trim()) {
          contents.push({
            role,
            parts: [{ text: textContent }]
          });
        }
      }
    }

    // Build current user message parts
    const currentParts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

    // If image attached (data URL)
    if (request.image_url && request.image_url.startsWith('data:')) {
      const match = request.image_url.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        currentParts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          }
        });
      }
    }

    currentParts.push({
      text: `Farmer Question: "${request.query}"\nPlease respond in ${isHindi ? 'Hindi' : 'English'} in the requested JSON format.`
    });

    contents.push({
      role: 'user',
      parts: currentParts,
    });

    // 3. Call Gemini 2.5 Flash API with 15s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const modelName = 'gemini-2.5-flash';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          }
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`Gemini API HTTP ${res.status}: ${errBody.slice(0, 200)}`);
      }

      const json = await res.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        throw new Error("Empty response returned from Gemini API");
      }

      const parsed = JSON.parse(rawText);

      return {
        interpreted_problem: parsed.interpreted_problem || request.query,
        possible_causes: Array.isArray(parsed.possible_causes) ? parsed.possible_causes : [],
        recommended_checks: Array.isArray(parsed.recommended_checks) ? parsed.recommended_checks : [],
        practical_next_steps: Array.isArray(parsed.practical_next_steps) ? parsed.practical_next_steps : [],
        preventive_measures: Array.isArray(parsed.preventive_measures) ? parsed.preventive_measures : [],
        uncertainty: ['low', 'medium', 'high'].includes(parsed.uncertainty) ? parsed.uncertainty : 'medium',
        sources: Array.isArray(parsed.sources) ? parsed.sources : ['ICAR Agronomy Extension Guidance'],
        disclaimer: parsed.disclaimer || (isHindi 
          ? "कृषि सुरक्षा: किसी भी रासायनिक छिड़काव से पहले नजदीकी कृषि विज्ञान केंद्र (KVK) के वैज्ञानिक से पुष्टि अवश्य करें।" 
          : "Agricultural Safety Notice: Always verify chemical dosages with local Krishi Vigyan Kendra (KVK) experts before purchase."),
        follow_up_questions: Array.isArray(parsed.follow_up_questions) ? parsed.follow_up_questions : [],
        is_live_ai: true,
        provider_note: isHindi 
          ? "यह विश्लेषण Google Gemini 2.5 Flash एआई मॉडल द्वारा भारतीय कृषि संदर्भ में तैयार किया गया है।"
          : "Response generated live via Google Gemini 2.5 Flash with Indian agricultural guardrails."
      };
    } catch (err: any) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  public generateAgronomicStructuredResponse(
    query: string,
    isHindi: boolean,
    _profile?: any,
    isLive: boolean = false,
    providerNote?: string
  ): FarmingAssistantResponse {
    const q = query.toLowerCase();

    // 1. Irrigation & Rain timing
    if (q.includes('rain') || q.includes('बारिश') || q.includes('irrigate') || q.includes('सिंचाई') || q.includes('water')) {
      if (isHindi) {
        return {
          interpreted_problem: "बारिश के पूर्वानुमान और फसल सिंचाई का उचित समय निर्धारण",
          possible_causes: [
            "आसन्न वर्षा से पूर्व सिंचाई करने से जलभराव और जड़ों के सड़ने का खतरा",
            "सिंचाई में अत्यधिक देरी से फूल या दाना बनते समय पानी की कमी का तनाव",
            "खेत में उचित जलनिकासी व्यवस्था का अभाव"
          ],
          recommended_checks: [
            "खेत के 2-3 स्थानों पर 6 इंच गहराई की मिट्टी हाथ में लेकर लड्डू बनाकर देखें।",
            "मौसम पूर्वानुमान में अगले 48 से 72 घंटों की वर्षा संभावना और अनुमानित मात्रा देखें।",
            "फसल की मुख्य अवस्था जांचें (जैसे गेहूं में सीआरआई अवस्था या धान में बालियां निकलते समय)।"
          ],
          practical_next_steps: [
            "यदि 2 दिन में 15 मिमी से अधिक बारिश का अनुमान है, तो नलकूप / नहर की सिंचाई तुरंत रोकें।",
            "खेत की मेड़ों और जल निकासी नालियों को खोलें ताकि अतिरिक्त वर्षा जल जमा न हो।",
            "सिंचाई केवल सुबह के समय हल्की करें ताकि वाष्पीकरण का नुकसान न हो।"
          ],
          preventive_measures: [
            "ड्रिप या फव्वारा सिंचाई अपनाएं जिससे 30-40% पानी की बचत होती है।",
            "मिट्टी की नमी मापने के लिए सस्ता टेन्शियोमीटर या मृदा नमी सेंसर उपयोग करें।"
          ],
          uncertainty: "low",
          sources: [
            "भारतीय कृषि अनुसंधान परिषद (ICAR) - मृदा एवं जल प्रबंधन संभाग",
            "राष्ट्रीय जल प्रौद्योगिकी केंद्र दिशानिर्देश"
          ],
          disclaimer: "कृषि सुरक्षा: सिंचाई का अंतिम निर्णय खेत की मिट्टी के प्रकार और स्थानीय वर्षा पर निर्भर करता है।",
          follow_up_questions: [
            "आपकी फसल कितने दिन की है और अंतिम सिंचाई कब की गई थी?",
            "क्या खेत की मिट्टी भारी चिकनी है या बलुई दोमट?"
          ],
          is_live_ai: isLive,
          provider_note: providerNote
        };
      } else {
        return {
          interpreted_problem: "Scheduling Irrigation Relative to Rainfall Forecast",
          possible_causes: [
            "Risk of root suffocation and waterlogging if irrigating immediately before rain",
            "Risk of plant moisture stress if rainfall fails to materialize during critical stages",
            "Inefficient field drainage causing standing water"
          ],
          recommended_checks: [
            "Check soil moisture at 15cm depth using the hand-feel ball test.",
            "Verify the 48-hour local precipitation probability in your weather dashboard.",
            "Identify the current growth stage (e.g., Crown Root Initiation in wheat, Panicle emergence in rice)."
          ],
          practical_next_steps: [
            "Halt tubewell or canal pumping if rainfall > 15mm is forecasted within 48 hours.",
            "Clear boundary drainage channels to allow free runoff of excess precipitation.",
            "If weather remains dry, irrigate during early morning hours to minimize evaporative loss."
          ],
          preventive_measures: [
            "Adopt micro-irrigation (drip/sprinkler) for regulated water application.",
            "Install affordable soil moisture sensors to eliminate guesswork in pumping."
          ],
          uncertainty: "low",
          sources: [
            "Indian Council of Agricultural Research (ICAR) Water Management Guidelines",
            "Central Research Institute for Dryland Agriculture (CRIDA)"
          ],
          disclaimer: "Agricultural Safety Notice: Always evaluate actual soil texture and drainage capacity before initiating irrigation.",
          follow_up_questions: [
            "How many days old is the crop, and when was the last irrigation applied?",
            "Is the soil predominantly clayey or sandy loam?"
          ],
          is_live_ai: isLive,
          provider_note: providerNote
        };
      }
    }

    // 2. Yellow Leaves / Chlorosis
    if (q.includes('yellow') || q.includes('पीला') || q.includes('chlorosis')) {
      if (isHindi) {
        return {
          interpreted_problem: "पत्तियों में पीलापन (क्लोरोसिस / पोषक तत्व की कमी अथवा जलभराव)",
          possible_causes: [
            "नाइट्रोजन (यूरिया) अथवा जिंक/आयरन की कमी",
            "अत्यधिक सिंचाई या बारिश के कारण जड़ों में हवा की कमी",
            "निचली पत्तियों पर प्रारंभिक फंगल रोग या दीमक/जड़ माहू का प्रकोप"
          ],
          recommended_checks: [
            "देखें कि पीलापन पुरानी निचली पत्तियों पर है (नाइट्रोजन कमी) या नई ऊपर की पत्तियों पर (जिंक/लोहा कमी)।",
            "एक पौधा उखाड़कर जड़ें देखें: क्या जड़ें सफेद और स्वस्थ हैं या भूरी व सड़ी हुई हैं?",
            "पत्तियों की निचली सतह पर रस चूसक कीड़ों (माहू/थ्रिप्स) की जांच करें।"
          ],
          practical_next_steps: [
            "यदि मिट्टी में अधिक पानी भरा हो तो पहले पानी निकालें और मिट्टी को सूखने दें।",
            "जिंक की कमी होने पर 0.5% जिंक सल्फेट + 0.25% बुझा हुआ चूना पानी में घोलकर छिड़काव करें।",
            "यूरिया का अत्यधिक उपयोग न करें; संतुलित 1-2% यूरिया का पर्णीय छिड़काव अधिक प्रभावी रहता है।"
          ],
          preventive_measures: [
            "प्रत्येक 2 वर्ष में मिट्टी स्वास्थ्य कार्ड (Soil Health Card) की जांच कराएं।",
            "बुवाई के समय 4-5 ट्रॉली अच्छी सड़ी हुई गोबर की खाद (FYM) प्रति एकड़ मिलाएं।"
          ],
          uncertainty: "medium",
          sources: [
            "भारतीय मृदा विज्ञान संस्थान (IISS, भोपाल)",
            "कृषि विज्ञान केंद्र (KVK) फसल पोषण नियमावली"
          ],
          disclaimer: "कृषि सुरक्षा: कोई भी रासायनिक दवा खरीदने से पहले स्थानीय कृषि अधिकारी या केवीके विशेषज्ञ को पत्ती का नमूना दिखाएं।",
          follow_up_questions: [
            "क्या पीलापन केवल निचली पत्तियों पर है या नए निकलने वाले पत्तों पर भी है?",
            "क्या हाल ही में खेत में भारी पानी लगा था?"
          ],
          is_live_ai: isLive,
          provider_note: providerNote
        };
      } else {
        return {
          interpreted_problem: "Leaf Yellowing (Chlorosis / Nutrient Imbalance or Root Stress)",
          possible_causes: [
            "Nitrogen deficiency or micronutrient (Zinc/Iron) immobility",
            "Soil saturation causing root hypoxia (lack of oxygen)",
            "Early fungal root/collar rot or sucking insect infestation"
          ],
          recommended_checks: [
            "Observe whether yellowing is uniform on bottom leaves (Nitrogen) or interveinal on young top leaves (Zinc/Iron).",
            "Gently uproot one symptomatic plant to inspect root tips for browning, rotting, or nematode galls.",
            "Turn leaves over to inspect for microscopic aphids, mites, or whitefly nymphs."
          ],
          practical_next_steps: [
            "If soil is soggy, drain immediately and allow soil crust to aerate before applying inputs.",
            "For confirmed Zinc deficiency, apply foliar spray of 0.5% Zinc Sulphate neutralized with 0.25% lime.",
            "Avoid dumping dry urea into waterlogged fields; use 1% foliar spray for direct leaf absorption."
          ],
          preventive_measures: [
            "Conduct routine Soil Health Card testing before Rabi and Kharif sowings.",
            "Incorporate green manuring crops (Dhaincha/Sunhemp) to enrich organic carbon."
          ],
          uncertainty: "medium",
          sources: [
            "Indian Institute of Soil Science (IISS, Bhopal)",
            "ICAR Integrated Nutrient Management Manual"
          ],
          disclaimer: "Agricultural Safety Notice: Confirm suspected deficiencies with your local KVK or Block Agriculture Office.",
          follow_up_questions: [
            "Is the chlorosis primarily on older bottom foliage or newly emerging shoots?",
            "Did recent heavy irrigation or water stagnation occur in that plot?"
          ],
          is_live_ai: isLive,
          provider_note: providerNote
        };
      }
    }

    // 3. Default Comprehensive Farming Advisory
    if (isHindi) {
      return {
        interpreted_problem: `कृषि प्रश्न का विश्लेषण: "${query.slice(0, 100)}"`,
        possible_causes: [
          "मौसम में बदलाव और तापमान के उतार-चढ़ाव",
          "फसल की विशिष्ट विकास अवस्था में पोषण या पानी की आवश्यकता",
          "रोग या कीटों का मौसमी प्रारंभिक संक्रमण"
        ],
        recommended_checks: [
          "खेत का व्यक्तिगत निरीक्षण करें (पत्तियों के दोनों ओर, तना और जड़ें देखें)।",
          "फसल की वर्तमान अवस्था और अंतिम सिंचाई/खाद की तिथि की समीक्षा करें।",
          "मौसम के अगले 3 दिनों के पूर्वानुमान पर नजर रखें।"
        ],
        practical_next_steps: [
          "बिना विशेषज्ञ पुष्टि के अंधाधुंध कीटनाशक छिड़काव से बचें।",
          "नीम आधारित जैविक उत्पाद (जैसे 5ml नीम का तेल प्रति लीटर) का प्राथमिक सुरक्षा छिड़काव करें।",
          "समस्या की साफ तस्वीर किसान साथी के 'फसल स्वास्थ्य जांच' स्कैनर में अपलोड करें।"
        ],
        preventive_measures: [
          "सत्यापित और उपचारित बीजों का ही उपयोग करें।",
          "फसल चक्र और मित्र कीटों के संरक्षण का ध्यान रखें।"
        ],
        uncertainty: "medium",
        sources: [
          "भारतीय कृषि अनुसंधान परिषद (ICAR) किसान मार्गदर्शिका",
          "राज्य कृषि विश्वविद्यालय प्रसार बुलेटिन"
        ],
        disclaimer: "अस्वीकरण: यह सलाह सामान्य कृषि सिद्धांतों पर आधारित है। रासायनिक उपचार से पहले नजदीकी कृषि विज्ञान केंद्र (केवीके) से संपर्क करें।",
        follow_up_questions: [
          "आपकी फसल कौन सी है और वर्तमान में किस अवस्था में है?",
          "लक्षण पहली बार कब दिखाई दिए?"
        ],
        is_live_ai: isLive,
        provider_note: providerNote
      };
    } else {
      return {
        interpreted_problem: `Agronomic Assessment for: "${query.slice(0, 100)}"`,
        possible_causes: [
          "Microclimate temperature and humidity fluctuations",
          "Growth stage specific water or nutrient demands",
          "Early seasonal pathogen or insect activity"
        ],
        recommended_checks: [
          "Inspect plant foliage on both upper and lower surfaces, stems, and crown roots.",
          "Check the timing and dosage of your last fertilizer and irrigation applications.",
          "Review the 3-day local weather forecast for sudden rainfall or temperature spikes."
        ],
        practical_next_steps: [
          "Avoid hasty, expensive broad-spectrum chemical sprays without positive identification.",
          "Consider safe organic initial measures such as 5ml Neem Oil (10,000 ppm) per liter of water.",
          "Take a close-up photo and run it through the Crop Health Scanner for visual symptom analysis."
        ],
        preventive_measures: [
          "Use certified, disease-resistant seed varieties treated with bio-fungicide.",
          "Practice crop rotation to break pathogen life cycles."
        ],
        uncertainty: "medium",
        sources: [
          "Indian Council of Agricultural Research (ICAR) Extension Portal",
          "Krishi Vigyan Kendra Agronomy Protocols"
        ],
        disclaimer: "Agricultural Notice: General guidance provided for educational purposes. Verify chemical dosages with local university extension personnel.",
        follow_up_questions: [
          "Which crop is affected, and what is its current growth stage?",
          "How long ago were these symptoms first noticed?"
        ],
        is_live_ai: isLive,
        provider_note: providerNote
      };
    }
  }
}

export const farmingAssistantService = new FarmingAssistantService();
