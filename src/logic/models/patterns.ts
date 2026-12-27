// Feature D: symptom patterns. Lab winner: Fisher's exact test with Benjamini-Hochberg at 0.05
// (results\REPORT.md Feature D; src\vmlab\feature_d.py). The app runs only the two validated tests,
// two-sided, and shows a pattern only when the symptom is MORE common inside the window
// (checked for this setup in results\d_app_family.csv).
//
// Only days she actually logged count. A day she did not log is never treated as "no symptom".
import C from './constants.json';
import { benjaminiHochberg, fisherExact } from './stats';

const D = C.feature_d;

export type DayObs = {
  /** day of her cycle, 1 = first day of the period */
  cycleDay: number;
  /** length of that (complete) cycle */
  cycleLen: number;
  /** 1 = had it, 0 = logged the day without it, null = day not logged */
  cramps: 0 | 1 | null;
  lowMood: 0 | 1 | null;
};

export type PatternTest = {
  symptom: 'cramps' | 'lowMood';
  table: [[number, number], [number, number]];
  p: number;
  higherInWindow: boolean;
  bhPass: boolean;
  /** enough complete cycles to show this pattern (constants.feature_d.min_cycles_*) */
  enoughCycles: boolean;
  shown: boolean;
};

export function inCrampWindow(d: DayObs) {
  const w = D.cramp_window_days.value;
  return d.cycleDay <= w.first_period_days || d.cycleLen - d.cycleDay + 1 <= w.days_before_period;
}
export function inMoodWindow(d: DayObs) {
  return d.cycleLen - d.cycleDay + 1 <= D.mood_window_days.value.days_before_period;
}

export function testPatterns(days: DayObs[], completeCycles: number): PatternTest[] {
  const specs = [
    { symptom: 'cramps' as const, get: (d: DayObs) => d.cramps, inW: inCrampWindow, min: D.min_cycles_cramps.value },
    { symptom: 'lowMood' as const, get: (d: DayObs) => d.lowMood, inW: inMoodWindow, min: D.min_cycles_mood.value },
  ];
  const raw = specs.map((s) => {
    let a = 0, b = 0, c = 0, d = 0;
    for (const day of days) {
      const v = s.get(day);
      if (v === null || v === undefined) continue; // not logged: skip, never a zero
      if (s.inW(day)) { if (v) a++; else b++; } else { if (v) c++; else d++; }
    }
    const nIn = a + b, nOut = c + d;
    const p = nIn && nOut ? fisherExact(a, b, c, d, 'two-sided') : 1;
    return { s, table: [[a, b], [c, d]] as [[number, number], [number, number]], p,
             higher: nIn > 0 && nOut > 0 && a / nIn > c / nOut };
  });
  const pass = benjaminiHochberg(raw.map((r) => r.p), D.alpha.value); // both tests always share the correction
  return raw.map((r, i) => {
    const enough = completeCycles >= r.s.min;
    return { symptom: r.s.symptom, table: r.table, p: r.p, higherInWindow: r.higher, bhPass: pass[i],
             enoughCycles: enough, shown: enough && pass[i] && r.higher };
  });
}

/** Wording for a pattern that passed. Describes her logs; never a diagnosis. */
export const PATTERN_TEXT: Record<PatternTest['symptom'], string> = {
  cramps: 'Cramps have tended to come in the days around your period.',
  lowMood: 'Low moods have tended to show up in the few days before your period.',
};

type Log = { date: string; pain?: string[]; feelings?: string[]; moodGood?: boolean; [k: string]: unknown };

/** A day counts as logged if she saved anything for it. */
export function isLogged(log: Log | undefined): boolean {
  if (!log) return false;
  return Object.entries(log).some(([k, v]) => {
    if (k === 'date' || k === 'sample') return false;
    if (Array.isArray(v)) return v.length > 0;
    if (v && typeof v === 'object') return Object.values(v).some((x) => x !== undefined && x !== null && x !== false);
    return v !== undefined && v !== null && v !== '' && v !== 0 && v !== false;
  });
}

/** Turn her logs and period starts into day observations for her complete cycles. */
export function observationsFrom(
  logs: Record<string, Log>, starts: string[], lowMoodWords: string[],
): { days: DayObs[]; completeCycles: number } {
  const s = [...new Set(starts)].sort();
  const toDay = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
  const toIso = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
  const days: DayObs[] = [];
  let complete = 0;
  for (let i = 0; i + 1 < s.length; i++) {
    const a = toDay(s[i]), len = toDay(s[i + 1]) - a;
    let any = false;
    for (let k = 0; k < len; k++) {
      const log = logs[toIso(a + k)];
      const logged = isLogged(log);
      if (logged) any = true;
      days.push({
        cycleDay: k + 1, cycleLen: len,
        cramps: logged ? ((log!.pain ?? []).includes('Cramps') ? 1 : 0) : null,
        lowMood: logged ? (((log!.feelings ?? []).some((f) => lowMoodWords.includes(f)) || log!.moodGood === false) ? 1 : 0) : null,
      });
    }
    if (any) complete++;
  }
  return { days, completeCycles: complete };
}
