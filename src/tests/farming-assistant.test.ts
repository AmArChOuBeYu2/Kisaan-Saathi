import { describe, it, expect } from 'vitest';
import { FarmingAssistantService } from '../services/farming-assistant';

describe('Farming Assistant Service', () => {
  const assistant = new FarmingAssistantService();

  it('generates structured response for irrigation and rainfall timing query in English', async () => {
    const res = await assistant.processQuestion({
      query: 'Should I irrigate before rain this Friday?',
      language: 'en',
    });

    expect(res).toBeDefined();
    expect(res.interpreted_problem).toContain('Irrigation');
    expect(res.possible_causes.length).toBeGreaterThan(0);
    expect(res.recommended_checks.length).toBeGreaterThan(0);
    expect(res.practical_next_steps.length).toBeGreaterThan(0);
    expect(res.preventive_measures.length).toBeGreaterThan(0);
    expect(res.uncertainty).toBe('low');
    expect(res.sources.length).toBeGreaterThan(0);
    expect(res.disclaimer).toBeDefined();
  });

  it('generates structured response in Hindi when requested', async () => {
    const res = await assistant.processQuestion({
      query: 'क्या मुझे बारिश से पहले खेत में पानी देना चाहिए?',
      language: 'hi',
    });

    expect(res).toBeDefined();
    expect(res.interpreted_problem).toContain('सिंचाई');
    expect(res.practical_next_steps.length).toBeGreaterThan(0);
    expect(res.disclaimer).toBeDefined();
  });

  it('provides chlorosis / yellow leaf diagnosis guidance', async () => {
    const res = await assistant.processQuestion({
      query: 'Yellow leaves noticed on lower foliage of wheat',
      language: 'en',
    });

    expect(res.interpreted_problem).toContain('Yellowing');
    expect(res.recommended_checks.some(c => c.toLowerCase().includes('root'))).toBe(true);
  });

  it('includes clear notice when live AI API key is not configured in server environment', async () => {
    const res = await assistant.processQuestion({
      query: 'General crop advice',
      language: 'en',
    });

    // When running in local tests without external AI key, provider_note should be present
    expect(res.provider_note).toBeDefined();
  });
});
