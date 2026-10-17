import { FarmingTechnology, TechCategory } from '@/types';
import { VERIFIED_TECHNOLOGY_CATALOG } from '@/lib/constants/technologies';

export interface TechFilterOptions {
  category?: TechCategory | 'all';
  maxBudget?: number;
  crop?: string;
  ownership?: 'purchase' | 'rental_chc' | 'shared_subsidy' | 'all';
  searchQuery?: string;
}

export class TechnologyService {
  private catalog: FarmingTechnology[] = VERIFIED_TECHNOLOGY_CATALOG;

  async getTechnologies(filters?: TechFilterOptions): Promise<FarmingTechnology[]> {
    let results = [...this.catalog];

    if (!filters) {
      return results;
    }

    if (filters.category && filters.category !== 'all') {
      results = results.filter(t => t.category === filters.category);
    }

    if (filters.maxBudget && filters.maxBudget > 0) {
      results = results.filter(t => t.indicative_price_inr.min <= filters.maxBudget!);
    }

    if (filters.ownership && filters.ownership !== 'all') {
      results = results.filter(t => t.ownership_options.includes(filters.ownership as any));
    }

    if (filters.crop && filters.crop.trim() !== '') {
      const cropLower = filters.crop.toLowerCase().trim();
      results = results.filter(t => 
        t.suitable_crops.some(c => c.toLowerCase().includes(cropLower) || c.toLowerCase().includes('all'))
      );
    }

    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase().trim();
      results = results.filter(t => 
        t.name.toLowerCase().includes(q) ||
        t.hindi_name.toLowerCase().includes(q) ||
        t.purpose.toLowerCase().includes(q) ||
        t.benefits.some(b => b.toLowerCase().includes(q))
      );
    }

    return results;
  }

  async getTechnologyById(id: string): Promise<FarmingTechnology | null> {
    return this.catalog.find(t => t.id === id) || null;
  }
}

export const technologyService = new TechnologyService();
