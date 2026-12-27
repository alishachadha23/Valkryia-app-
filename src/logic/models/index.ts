// One place where the screens get every model output. All maths runs on the phone; nothing computed
// here is sent to Supabase (only the raw period starts/ends and logs she enters are synced).
import C from './constants.json';
import { cycleCard, cycleLengthsFromStarts, nextCycle, profileFor, type CycleCard, type NextCycle } from './cycle';
import { phaseToday, type PhaseToday } from './phase';
import { firstCycleWindow, poolFor } from './unknownPeriod';
import { estimateCycle, needsEstimate, type CycleEstimate } from '../estimate';

export { cycleCard, nextCycle, profileFor } from './cycle';
export { phaseToday, confidenceWords } from './phase';
export { testPatterns, observationsFrom, PATTERN_TEXT } from './patterns';
export { flagsForDisplay } from './flags';

type Answers = {
  concern?: string | null;
  cycleLength?: number | null;
  lastPeriodStart?: string | null;
  lastPeriodUnknown?: boolean;
  lastPeriodEstimate?: { askedOn?: string; computedAt?: string } | null;
};
export type Period = { start: string; end?: string | null };

export type CycleOverview =
  | { kind: 'none' }
  | { kind: 'estimate'; estimate: CycleEstimate }
  | {
      kind: 'model';
      /** 'first-cycle': no complete cycle yet, so the window is from women like her (Feature G) */
      source: 'own-cycles' | 'stated-length' | 'first-cycle';
      lastStart: string;
      cycleDay: number;
      card: CycleCard | null;
      next: NextCycle;
      nextLikely: string;
      nextEarliest: string;
      nextLatest: string;
      daysUntilNext: number;
      /** past the end of her 80% window */
      isLate: boolean;
      phase: PhaseToday | null;
    };

const toDay = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const toIso = (n: number) => new Date(Math.round(n) * 864e5).toISOString().slice(0, 10);
const localIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The 80% windows of the lab's hardest groups, for gentle wording (constants.feature_b). */
export const variableCoverage = () => C.feature_b.variable_cycles_coverage.value;

export function cycleOverview(answers: Answers | null | undefined, periods: Period[], now = new Date()): CycleOverview {
  const starts = periods.map((p) => p.start);
  if (answers?.lastPeriodStart && !starts.includes(answers.lastPeriodStart)) starts.push(answers.lastPeriodStart);
  if (!starts.length) {
    return answers && needsEstimate(answers) ? { kind: 'estimate', estimate: estimateCycle(answers, now) } : { kind: 'none' };
  }
  const profile = profileFor(answers?.concern);
  const sorted = [...new Set(starts)].sort();
  const lastStart = sorted[sorted.length - 1];
  const today = toDay(localIso(now));
  const cycleDay = today - toDay(lastStart) + 1;
  if (cycleDay < 1) return { kind: 'none' };
  const lengths = cycleLengthsFromStarts(sorted);
  let next: NextCycle;
  let source: 'own-cycles' | 'stated-length' | 'first-cycle';
  const stated = answers?.cycleLength;
  if (lengths.length) {
    next = nextCycle(lengths, profile); source = 'own-cycles';
  } else if (stated && stated >= 15 && stated <= 90) {
    // APP CHOICE (not tested in the lab): her stated typical length counts as one past cycle
    next = nextCycle([stated], profile); source = 'stated-length';
  } else {
    const w = firstCycleWindow(poolFor(answers?.concern));
    next = { pred: w.median, lo: w.lo, hi: w.hi, ownSd: NaN, variable: profile !== 'regular' };
    source = 'first-cycle';
  }
  const base = toDay(lastStart);
  const likely = base + Math.round(next.pred);
  const isLate = cycleDay - 1 > Math.round(next.hi);
  return {
    kind: 'model', source, lastStart, cycleDay, card: cycleCard(lengths, profile), next,
    nextLikely: toIso(likely), nextEarliest: toIso(base + Math.round(next.lo)), nextLatest: toIso(base + Math.round(next.hi)),
    daysUntilNext: likely - today, isLate,
    phase: isLate ? null : phaseToday(cycleDay, next.pred, next.lo, next.hi),
  };
}
