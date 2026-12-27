import { describe, expect, it } from 'vitest';
import { confidenceWords, phaseProbs, phaseToday } from './phase';

describe('Feature C: phase probabilities', () => {
  const P = phaseProbs([1, 3, 8, 15, 16, 24, 28, 40], 28, 25, 31);
  it('each day sums to 1', () => P.forEach((r) => expect(r.reduce((s, x) => s + x, 0)).toBeCloseTo(1, 10)));
  it('day 1 is the period', () => expect(phaseToday(1, 28, 25, 31).phase).toBe('menstrual'));
  it('day 8 of a 28-day cycle is most likely follicular', () => expect(phaseToday(8, 28, 25, 31).phase).toBe('follicular'));
  it('day 24 is most likely luteal (after ovulation, before the period)', () => expect(phaseToday(24, 28, 25, 31).phase).toBe('luteal'));
  it('well past every predicted length counts as luteal', () => expect(P[7]).toEqual([0, 0, 0, 1]));
  it('is less sure with a wide window', () => {
    expect(phaseToday(14, 30, 15, 60).probability).toBeLessThan(phaseToday(8, 28, 27, 29).probability);
  });
  it('words the confidence gently', () => expect(confidenceWords(0.72)).toBe('about 7 in 10'));
});
