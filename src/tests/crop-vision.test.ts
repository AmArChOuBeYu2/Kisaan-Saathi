import { describe, it, expect } from 'vitest';
import { cropVisionService } from '../services/crop-vision';

describe('Crop Vision Service', () => {
  it('analyzes wheat yellow rust symptoms accurately with offline agronomic rules when offline', async () => {
    const res = await cropVisionService.analyzeCropImage({
      crop_name: 'Wheat',
      symptoms: 'Yellow stripe powder pustules on upper leaves parallel to veins',
      symptoms_started_days_ago: 3,
    });

    expect(res).toBeDefined();
    expect(res.crop_name).toBe('Wheat');
    expect(res.suspected_issue.toLowerCase()).toContain('rust');
    expect(res.category).toBe('fungal');
    expect(res.confidence_score).toBeGreaterThan(0.5);
    expect(res.safe_immediate_actions.length).toBeGreaterThan(0);
    expect(res.preventive_measures.length).toBeGreaterThan(0);
    expect(res.expert_advisory).toBeDefined();
  });

  it('diagnoses rice blast symptoms accurately', async () => {
    const res = await cropVisionService.analyzeCropImage({
      crop_name: 'Rice',
      symptoms: 'Spindle-shaped lesions with gray center and brown margins on leaves',
      symptoms_started_days_ago: 4,
    });

    expect(res.crop_name).toBe('Rice');
    expect(res.suspected_issue.toLowerCase()).toContain('blast');
    expect(res.category).toBe('fungal');
  });

  it('diagnoses cotton bollworm pest symptoms accurately', async () => {
    const res = await cropVisionService.analyzeCropImage({
      crop_name: 'Cotton',
      symptoms: 'Bore holes in bolls and squares with caterpillar droppings',
      symptoms_started_days_ago: 2,
    });

    expect(res.crop_name).toBe('Cotton');
    expect(res.suspected_issue.toLowerCase()).toContain('bollworm');
    expect(res.category).toBe('pest');
  });

  it('handles unknown symptoms honestly without fabricating confidence', async () => {
    const res = await cropVisionService.analyzeCropImage({
      crop_name: 'Sugarcane',
      symptoms: 'Some general marks noticed on stalk',
      symptoms_started_days_ago: 1,
    });

    expect(res).toBeDefined();
    expect(res.category).toBe('unknown');
    expect(res.confidence_score).toBeLessThanOrEqual(0.5);
    expect(res.expert_advisory).toContain('KVK');
  });
});
