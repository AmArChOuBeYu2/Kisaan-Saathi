import { FarmingTechnology, TechCategory } from '@/types';
import { VERIFIED_TECHNOLOGY_CATALOG } from '@/lib/constants/technologies';

export interface TechFilterOptions {
  category?: TechCategory | 'all';
  maxBudget?: number;
  crop?: string;
  location?: string;
  farmSize?: string;
  ownership?: 'purchase' | 'rental_chc' | 'shared_subsidy' | 'all';
  searchQuery?: string;
  enableLiveSearch?: boolean;
}

export class TechnologyService {
  private catalog: FarmingTechnology[] = VERIFIED_TECHNOLOGY_CATALOG;

  async getTechnologies(filters?: TechFilterOptions): Promise<FarmingTechnology[]> {
    let results: FarmingTechnology[] = this.catalog.map(item => ({
      ...item,
      is_live_search: false,
    }));

    // Check if live search should be performed via Tavily API
    const tavilyKey = process.env.TAVILY_API_KEY;
    const shouldSearchLive = 
      Boolean(tavilyKey) &&
      filters?.enableLiveSearch !== false &&
      Boolean(
        (filters?.searchQuery && filters.searchQuery.trim().length > 1) ||
        (filters?.crop && filters.crop.trim().length > 1) ||
        (filters?.location && filters.location.trim().length > 1)
      );

    if (shouldSearchLive) {
      try {
        const liveItems = await this.searchLiveTechnologies(filters!, tavilyKey!);
        if (liveItems && liveItems.length > 0) {
          // Prepend live items to the catalog results
          results = [...liveItems, ...results];
        }
      } catch (err) {
        console.warn("[TechnologyService] Live search failed, falling back to verified catalogue:", err);
      }
    }

    if (!filters) {
      return results;
    }

    // Filter by Category
    if (filters.category && filters.category !== 'all') {
      results = results.filter(t => t.category === filters.category);
    }

    // Filter by Maximum Budget
    if (filters.maxBudget && filters.maxBudget > 0) {
      results = results.filter(t => t.indicative_price_inr.min <= filters.maxBudget!);
    }

    // Filter by Ownership Type
    if (filters.ownership && filters.ownership !== 'all') {
      results = results.filter(t => t.ownership_options.includes(filters.ownership as any));
    }

    // Filter by Target Crop
    if (filters.crop && filters.crop.trim() !== '') {
      const cropLower = filters.crop.toLowerCase().trim();
      results = results.filter(t => 
        t.suitable_crops.some(c => c.toLowerCase().includes(cropLower) || c.toLowerCase().includes('all'))
      );
    }

    // Filter by Location
    if (filters.location && filters.location.trim() !== '') {
      const locLower = filters.location.toLowerCase().trim();
      results = results.filter(t => {
        // Live items might have specific regional subsidy or source mentions
        const text = `${t.name} ${t.purpose} ${(t.subsidy_schemes || []).join(' ')} ${t.indicative_price_inr.notes}`.toLowerCase();
        // Indian national schemes (PM-KUSUM, SMAM) are applicable across states, but match specific states if noted
        return text.includes(locLower) || !text.includes('state-specific');
      });
    }

    // Filter by Farm Size
    if (filters.farmSize && filters.farmSize.trim() !== '') {
      const sizeLower = filters.farmSize.toLowerCase().trim();
      results = results.filter(t => 
        t.suitable_farm_size.toLowerCase().includes(sizeLower) || 
        t.suitable_farm_size.toLowerCase().includes('all')
      );
    }

    // Filter by Search Query
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase().trim();
      results = results.filter(t => 
        t.name.toLowerCase().includes(q) ||
        t.hindi_name.toLowerCase().includes(q) ||
        t.purpose.toLowerCase().includes(q) ||
        t.benefits.some(b => b.toLowerCase().includes(q)) ||
        (t.subsidy_schemes && t.subsidy_schemes.some(s => s.toLowerCase().includes(q)))
      );
    }

    return results;
  }

  async getTechnologyById(id: string): Promise<FarmingTechnology | null> {
    const found = this.catalog.find(t => t.id === id);
    if (found) return { ...found, is_live_search: false };
    return null;
  }

  private async searchLiveTechnologies(filters: TechFilterOptions, tavilyApiKey: string): Promise<FarmingTechnology[]> {
    const queryParts = [
      "Indian agriculture farm equipment tool machinery price",
      filters.crop || "",
      filters.location || "",
      filters.category && filters.category !== 'all' ? filters.category.replace('_', ' ') : "",
      filters.searchQuery || "",
      "subsidy SMAM CHC ICAR",
    ].filter(Boolean);

    const query = queryParts.join(" ").trim();

    // Call Tavily Search API with 8s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    let searchResults: Array<{ title: string; url: string; content: string }> = [];
    try {
      const res = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: tavilyApiKey,
          query: query,
          search_depth: "basic",
          include_answer: false,
          max_results: 3,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        return [];
      }

      const data = await res.json();
      searchResults = data.results || [];
    } finally {
      clearTimeout(timeoutId);
    }

    if (searchResults.length === 0) {
      return [];
    }

    // If Gemini API Key is available, extract structured technology info from web results
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return [];
    }

    const snippetsText = searchResults
      .map((r, i) => `[Source ${i + 1}] Title: ${r.title}\nURL: ${r.url}\nSummary: ${r.content}`)
      .join('\n\n');

    const prompt = `You are an Indian agricultural mechanization and ICAR technology specialist.
Below are live web search results about agricultural tools and equipment in India:
---
${snippetsText}
---
Query Context: "${query}"

Extract up to 2 distinct real agricultural tools or machinery mentioned or directly relevant in the search results suitable for Indian farmers.
Follow these rules strictly:
1. ONLY return verified equipment mentioned in the search results or verified Indian schemes (e.g. SMAM, PM-KUSUM, CHC).
2. Never fabricate products, fake prices, or non-existent subsidies.
3. If exact price is not mentioned, provide realistic indicative INR price range and clearly label notes with "(Web search indicative estimate)".
4. Assign category to one of: "soil_moisture", "smart_irrigation", "solar_pumping", "crop_monitoring", "laser_leveling", "mechanization".
5. Provide bilingual English and Hindi names.
6. Provide benefits, limitations, and maintenance needs.
7. Return ONLY a valid JSON array of objects matching this exact structure:
[
  {
    "id": "live-...",
    "name": "...",
    "hindi_name": "...",
    "category": "mechanization",
    "purpose": "...",
    "how_it_works": "...",
    "indicative_price_inr": {
      "min": 25000,
      "max": 45000,
      "notes": "... (Web search indicative estimate)",
      "source": "Source name",
      "verified_date": "2026-10-17"
    },
    "benefits": ["..."],
    "limitations": ["..."],
    "maintenance_needs": "...",
    "suitable_farm_size": "...",
    "suitable_crops": ["..."],
    "connectivity_and_power": "...",
    "lower_cost_alternatives": ["..."],
    "ownership_options": ["purchase", "rental_chc"],
    "subsidy_schemes": ["..."],
    "source_url": "URL from snippet"
  }
]
If no suitable real agricultural equipment can be verified from the snippets, return an empty array [].
Do NOT wrap in markdown backticks.`;

    const models = ['gemini-2.5-flash', 'gemini-3.5-flash'];
    for (const model of models) {
      try {
        const geminiController = new AbortController();
        const geminiTimeout = setTimeout(() => geminiController.abort(), 9000);

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
              },
            }),
            signal: geminiController.signal,
          }
        );

        clearTimeout(geminiTimeout);

        if (!geminiRes.ok) {
          continue;
        }

        const gData = await geminiRes.json();
        const rawText = gData.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) continue;

        const cleaned = rawText.trim().replace(/^```json/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleaned);

        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => ({
            ...item,
            id: `live-tech-${Date.now()}-${idx}`,
            is_live_search: true,
            source_snippet: searchResults[0]?.title || undefined,
          }));
        }
      } catch (e) {
        console.warn(`[TechnologyService] Gemini extraction with ${model} failed, trying next:`, e);
      }
    }

    return [];
  }
}

export const technologyService = new TechnologyService();
