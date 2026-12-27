import { describe, expect, it } from 'vitest';
import { estimateCycle, needsEstimate } from './estimate';
import { waitWindow } from './models/unknownPeriod';
import { cycleOverview } from './models';

const now = new Date(2026, 11, 23);
const later = (days: number) => new Date(2026, 11, 23 + days);
const d = (n: number) => {
  const x = new Date(2026, 11, 23 + n);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

describe('estimateCycle ("I don\'t remember", lab winner bayes_wait)', () => {
  it('starts from the day she answered and uses the lab window', () => {
    const e = estimateCycle({ concern: 'track', lastPeriodUnknown: true }, now);
    const w = waitWindow('other', 0);
    expect(e.method).toBe('bayes-wait-v1');
    expect(e.askedOn).toBe('2026-12-23');
    expect(e.daysWithout).toBe(0);
    expect([e.nextEarliest, e.nextLikely, e.nextLatest]).toEqual([d(w.lo), d(w.median), d(w.hi)]);
  });
  it('updates each day her period has not come', () => {
    const first = estimateCycle({ concern: 'track', lastPeriodUnknown: true }, now);
    const e = estimateCycle({ concern: 'track', lastPeriodUnknown: true, lastPeriodEstimate: first }, later(10));
    expect(e.askedOn).toBe('2026-12-23');
    expect(e.daysWithout).toBe(10);
    expect(e.nextEarliest > first.nextEarliest).toBe(true);
    expect(e.nextEarliest > d(10)).toBe(true); // never before today
  });
  it('uses longer cycles for PCOS answers', () => {
    const a = estimateCycle({ concern: 'pcos_dx', lastPeriodUnknown: true }, now);
    const b = estimateCycle({ concern: 'track', lastPeriodUnknown: true }, now);
    expect(a.pool).toBe('pcos');
    expect(a.nextLatest > b.nextLatest).toBe(true);
  });
  it('only applies when the date is unknown', () => {
    expect(needsEstimate({ concern: 'track', lastPeriodUnknown: true })).toBe(true);
    expect(needsEstimate({ concern: 'track', lastPeriodUnknown: false, lastPeriodStart: '2026-12-01' })).toBe(false);
    expect(needsEstimate({ concern: 'meno', lastPeriodUnknown: true })).toBe(false);
  });
  it('switches to the real models as soon as she logs a real period', () => {
    const answers = { concern: 'track', lastPeriodUnknown: true };
    expect(cycleOverview(answers, [], now).kind).toBe('estimate');
    const o = cycleOverview(answers, [{ start: '2026-12-20' }], now);
    expect(o.kind).toBe('model');
    if (o.kind === 'model') {
      expect(o.source).toBe('first-cycle');
      expect(o.cycleDay).toBe(4);
    }
  });
});
