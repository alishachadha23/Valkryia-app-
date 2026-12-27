// Feature C: current phase. Lab winner: phase probabilities from the Feature B prediction
// (results\REPORT.md Feature C, "bayes_from_b"), in the deterministic form
// src\vmlab\feature_c.py bayes_probs_exact, so phone and lab give identical numbers.
// The hidden Markov model is NOT used: it was trained on simulated true phases real users never give us.
//
// Medical definition used internally: menstrual = the period; follicular = after the period until
// ovulation; luteal = from ovulation to the next period. "ovulatory" is NOT a separate biological phase:
// it is the window of +/- 1 day around ovulation (lab assumption), split out so the app can say
// "around ovulation". Those days belong to the follicular/luteal phases medically.
import C from './constants.json';
import { normCdf } from './stats';

export const PHASES = ['menstrual', 'follicular', 'ovulatory', 'luteal'] as const;
export type Phase = (typeof PHASES)[number];
const F = C.feature_c;

/** P(menstrual, follicular, around ovulation, luteal) for each cycle day, given the Feature B prediction
 * (pred, lo, hi = 80% window for this cycle's length) and that her period has not come by that day. */
export function phaseProbs(days: number[], pred: number, lo: number, hi: number): number[][] {
  const sd = Math.max((hi - lo) / (2 * F.z80.value), F.min_sd.value);
  const n = F.grid_points.value;
  const step = (12 * sd) / n;
  const L: number[] = [], wL: number[] = [];
  let wsum = 0;
  for (let i = 0; i < n; i++) {
    const x = pred - 6 * sd + step * (i + 0.5);
    const w = Math.exp(-0.5 * ((x - pred) / sd) ** 2);
    L.push(x); wL.push(w); wsum += w;
  }
  for (let i = 0; i < n; i++) wL[i] /= wsum;
  const [lmin, lmax] = F.luteal_clip.value;
  const Fl = (x: number) => (x < lmin ? 0 : x >= lmax ? 1 : normCdf((x - F.luteal_mean.value) / F.luteal_sd.value));
  const k0 = Math.floor(L[0] - lmax) - 1, k1 = Math.ceil(L[n - 1] - lmin) + 1;
  const ks: number[] = [];
  for (let k = k0; k <= k1; k++) ks.push(k);
  // P(ovulation day = k | L)
  const Pk = L.map((x) => ks.map((k) => Fl(x - k + 0.5) - Fl(x - k - 0.5)));
  const [pmin, pmax] = F.period_clip.value;
  const pj: number[] = [];
  for (let j = pmin; j <= pmax; j++) {
    const up = j === pmax ? 1 : normCdf((j + 0.5 - F.period_mean.value) / F.period_sd.value);
    const dn = j === pmin ? 0 : normCdf((j - 0.5 - F.period_mean.value) / F.period_sd.value);
    pj.push(up - dn);
  }
  const hw = F.ovulatory_half_width.value;
  return days.map((d) => {
    let mass = 0;
    const pk = ks.map(() => 0);
    for (let i = 0; i < n; i++) {
      if (L[i] < d) continue;
      mass += wL[i];
      for (let q = 0; q < ks.length; q++) pk[q] += wL[i] * Pk[i][q];
    }
    if (mass < F.min_mass.value) return [0, 0, 0, 1]; // later than almost every predicted length
    let men = 0;
    for (let j = pmin; j <= pmax; j++) if (j >= d) men += pj[j - pmin];
    let fol = 0, ovu = 0, lut = 0;
    ks.forEach((k, q) => {
      const p = pk[q] / mass;
      if (d < k - hw) fol += p; else if (d <= k + hw) ovu += p; else lut += p;
    });
    return [men, (1 - men) * fol, (1 - men) * ovu, (1 - men) * lut];
  });
}

export type PhaseToday = {
  phase: Phase;
  /** chance (0-1) that this is right; the lab found these probabilities well calibrated
   * (results\c_reliability_hier_bayes.csv) */
  probability: number;
  probs: Record<Phase, number>;
};

export function phaseToday(cycleDay: number, pred: number, lo: number, hi: number): PhaseToday {
  const p = phaseProbs([cycleDay], pred, lo, hi)[0];
  let best = 0;
  for (let i = 1; i < 4; i++) if (p[i] > p[best]) best = i;
  return {
    phase: PHASES[best], probability: p[best],
    probs: { menstrual: p[0], follicular: p[1], ovulatory: p[2], luteal: p[3] },
  };
}

/** Gentle words for how sure the estimate is: the probability in tenths ("about 7 in 10"). */
export const confidenceWords = (p: number) => `about ${Math.max(1, Math.round(p * 10))} in 10`;
