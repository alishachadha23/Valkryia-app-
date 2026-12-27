// Estimate used when she answers "I don't remember" to "When did your last period start?".
//
// Model (lab winner "bayes_wait", C:\valkryia_models\results\REPORT.md Feature G): with no date, every
// day of her cycle is equally likely to be the day she answered; her cycle length follows the population
// of women like her; and every day her period hasn't come rules out dates already passed, so the
// window moves and narrows each day. Numbers: src/logic/models/constants.json (feature_g).
// The estimate is always labelled as one, never marks a period as late, and is replaced the moment she
// logs a real period (src/logic/models/index.ts then uses the real models).
import { poolFor, waitWindow, type Pool } from './models/unknownPeriod';

const DAY = 864e5;

type Answers = {
  concern?: string | null;
  cycleLength?: number | null;
  lastPeriodStart?: string | null;
  lastPeriodUnknown?: boolean;
  lastPeriodEstimate?: { askedOn?: string; computedAt?: string } | null;
};

export type CycleEstimate = {
  method: 'bayes-wait-v1';
  pool: Pool;
  /** the day she said she didn't remember (ISO date): the estimate counts days from here */
  askedOn: string;
  /** days since askedOn without a logged period */
  daysWithout: number;
  /** next period window, ISO dates */
  nextEarliest: string;
  nextLikely: string;
  nextLatest: string;
  computedAt: string;
};

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const parse = (s: string) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (d: Date, n: number) => { const x = dayStart(d); x.setDate(x.getDate() + Math.round(n)); return x; };

export function needsEstimate(a: Answers | null | undefined) {
  return !!a && !a.lastPeriodStart && !!a.lastPeriodUnknown && ['track', 'pcos_maybe', 'pcos_dx'].includes(a.concern ?? '');
}

/** The day the estimate started from: kept from the first estimate, else today. */
export function askedOnFor(a: Answers, now = new Date()): string {
  const prev = a.lastPeriodEstimate?.askedOn ?? a.lastPeriodEstimate?.computedAt;
  return prev ? iso(prev.length > 10 ? new Date(prev) : parse(prev)) : iso(now);
}

export function estimateCycle(a: Answers, now = new Date()): CycleEstimate {
  const pool = poolFor(a.concern);
  const askedOn = askedOnFor(a, now);
  const start = parse(askedOn);
  const daysWithout = Math.max(0, Math.round((dayStart(now).getTime() - start.getTime()) / DAY));
  const w = waitWindow(pool, daysWithout);
  return {
    method: 'bayes-wait-v1',
    pool,
    askedOn,
    daysWithout,
    nextEarliest: iso(plus(start, w.lo)),
    nextLikely: iso(plus(start, w.median)),
    nextLatest: iso(plus(start, w.hi)),
    computedAt: new Date(now).toISOString(),
  };
}
