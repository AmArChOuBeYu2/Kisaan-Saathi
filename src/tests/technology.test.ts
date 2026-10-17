import { describe, it, expect } from 'vitest';
import { TechnologyService } from '../services/technology';

describe('Technology Service', () => {
  const service = new TechnologyService();

  it('retrieves all verified technologies by default', async () => {
    const items = await service.getTechnologies();
    expect(items.length).toBeGreaterThanOrEqual(6);
    expect(items.every(i => i.is_live_search === false || i.is_live_search === true)).toBe(true);
  });

  it('filters technologies by equipment category', async () => {
    const solarItems = await service.getTechnologies({ category: 'solar_pumping' });
    expect(solarItems.length).toBeGreaterThan(0);
    expect(solarItems.every(i => i.category === 'solar_pumping')).toBe(true);
  });

  it('filters technologies by maximum budget in INR', async () => {
    const lowCostItems = await service.getTechnologies({ maxBudget: 20000 });
    expect(lowCostItems.length).toBeGreaterThan(0);
    expect(lowCostItems.every(i => i.indicative_price_inr.min <= 20000)).toBe(true);
  });

  it('filters technologies by ownership option', async () => {
    const rentalItems = await service.getTechnologies({ ownership: 'rental_chc' });
    expect(rentalItems.length).toBeGreaterThan(0);
    expect(rentalItems.every(i => i.ownership_options.includes('rental_chc'))).toBe(true);
  });

  it('filters technologies by target crop', async () => {
    const wheatItems = await service.getTechnologies({ crop: 'Wheat' });
    expect(wheatItems.length).toBeGreaterThan(0);
    expect(wheatItems.every(i => 
      i.suitable_crops.some(c => c.toLowerCase().includes('wheat') || c.toLowerCase().includes('all'))
    )).toBe(true);
  });

  it('provides maintenance needs and indicative price note for catalog equipment', async () => {
    const items = await service.getTechnologies();
    const sensor = items.find(i => i.id === 'soil-capacitance-sensor');
    expect(sensor).toBeDefined();
    expect(sensor?.maintenance_needs).toBeDefined();
    expect(sensor?.maintenance_needs?.length).toBeGreaterThan(10);
    expect(sensor?.indicative_price_inr.source).toBeDefined();
    expect(sensor?.indicative_price_inr.verified_date).toBeDefined();
  });
});
