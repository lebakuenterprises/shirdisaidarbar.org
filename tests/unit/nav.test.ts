import { describe, expect, it } from 'vitest';
import { sevas, suggestedAmount } from '../../src/lib/nav';

describe('suggestedAmount', () => {
  it('says "From" when a seva has several prices, the lowest shown', () => {
    expect(suggestedAmount(sevas.find((s) => s.id === 'robe')!)).toBe('From $65');
    expect(suggestedAmount(sevas.find((s) => s.id === 'annadanam')!)).toBe('From $269');
  });

  it('keeps one suggested amount for a seva with one price', () => {
    expect(suggestedAmount(sevas.find((s) => s.id === 'aarti')!)).toBe('$21 suggested');
  });
});
