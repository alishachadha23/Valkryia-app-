// @ts-nocheck
import { cycleOverview } from './models';
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
export function buildProfile(t, o = new Date(), periods = []) {
  const h = t.name.trim(),
    p = ['logToday'],
    y = [`${t.age} years`, t.city].filter(Boolean);
  let d = "I'm glad you're here. Tell me how today feels whenever you like.";
  const m = cycleInfo(t, o, periods),
    f = t.lastPeriodStart ? a(parseISODate(t.lastPeriodStart), o) : undefined;
  switch (t.concern) {
    case 'track':
      (p.unshift('cycle'),
        y.push('Period tracking'),
        (d = m ? c(m) : "Log your next period and I'll start predicting your cycle."));
      break;
    case 'pcos_maybe':
      (p.unshift('cycle'),
        p.push('pcosRiskCheck', 'doctorPrep'),
        y.push('Exploring PCOS'),
        (d =
          "Let's notice the patterns together. When you're ready, the PCOS check takes about 5 minutes."));
      break;
    case 'pcos_dx':
      (p.unshift('cycle', 'pcosSymptoms'),
        y.push('Managing PCOS'),
        (d = "Small, steady habits matter most with PCOS. Want to log how you're feeling today?"));
      break;
    case 'peri':
      (p.unshift('periPattern'), p.push('doctorPrep'), y.push('Perimenopause'), (d = u(t, f)));
      break;
    case 'meno':
      (p.unshift('menoStage'),
        p.push('menoSafety'),
        y.push('Menopause'),
        (d =
          'lt12m' === t.menoLastPeriod
            ? "It's been less than a year since your last period, so you may still be in perimenopause. I'll help you keep track."
            : "Let's look after sleep, mood and energy together. Tell me what's been hardest lately."));
      break;
    case 'other':
      y.push('Something else');
  }
  m?.isLate && 'yes' === t.sexuallyActive && p.splice(1, 0, 'lateCheck');
  return (
    p.push('lifestyle'),
    {
      name: h,
      greeting: `${l(o)}${h ? `, ${h}` : ''}`,
      sagaLine: d,
      modules: p,
      cycle: m,
      daysSinceLastPeriod: f,
      tags: y,
    }
  );
}
const t = 864e5,
  o = (t) => new Date(t.getFullYear(), t.getMonth(), t.getDate()),
  parseISODate = (t) => {
    const [o, n, a] = t.split('-').map(Number);
    return new Date(o, n - 1, a);
  },
  a = (n, a) => Math.round((o(a).getTime() - o(n).getTime()) / t);
// Cycle facts for the screens, from the lab's models (src/logic/models). Shape kept from the demo build.
const PHASE_NAME = { menstrual: 'period', follicular: 'follicular', ovulatory: 'ovulation', luteal: 'luteal' };
export function cycleInfo(o, s = new Date(), periods = []) {
  const ov = cycleOverview(o, periods, s);
  if (ov.kind === 'none') return;
  if (ov.kind === 'estimate') {
    const est = ov.estimate;
    const next = parseISODate(est.nextLikely);
    return {
      cycleDay: null,
      cycleLength: null,
      lengthIsEstimate: true,
      nextPeriod: next,
      nextEarliest: parseISODate(est.nextEarliest),
      nextLatest: parseISODate(est.nextLatest),
      daysUntilNext: a(s, next),
      phase: 'unknown',
      isLate: false,
      isEstimate: true,
      estimate: est,
    };
  }
  return {
    cycleDay: ov.cycleDay,
    cycleLength: Math.round(ov.card ? ov.card.typical : ov.next.pred),
    lengthIsEstimate: ov.source !== 'own-cycles',
    source: ov.source,
    nextPeriod: parseISODate(ov.nextLikely),
    nextEarliest: parseISODate(ov.nextEarliest),
    nextLatest: parseISODate(ov.nextLatest),
    daysUntilNext: ov.daysUntilNext,
    phase: ov.isLate ? 'late' : PHASE_NAME[ov.phase.phase],
    phaseProbability: ov.phase ? ov.phase.probability : null,
    variable: ov.next.variable,
    card: ov.card,
    isLate: ov.isLate,
  };
}
function l(t) {
  const o = t.getHours();
  return o < 12 ? 'Good morning' : o < 17 ? 'Good afternoon' : 'Good evening';
}
function c(t) {
  switch (t.phase) {
    case 'period':
      return "Your period's here. Be gentle with yourself: warmth, water and rest help.";
    case 'follicular':
      return 'Energy often rises in this phase. A good time to start something new.';
    case 'ovulation':
      return "You may be in the days around ovulation. Some people notice more energy and confidence now.";
    case 'luteal':
      return t.daysUntilNext <= 3
        ? 'Your period may start in the next few days.'
        : 'Some people feel slower in this phase. Plan a little extra rest.';
    case 'unknown':
      return "Log your period when it starts and I'll switch from an estimate to your real dates.";
    case 'late':
      return "Your period is later than your usual range. Cycles vary, so let's keep an eye on it together.";
  }
}
function u(t, o) {
  return null == o
    ? "Log your next period and I'll start mapping how your cycles are changing."
    : o >= 365
      ? "It's been over a year since your last period. That can mean menopause. It's worth confirming with your doctor."
      : o >= 60
        ? `It's been ${o} days since your last period. Gaps like this are common in perimenopause.`
        : 'gt2y' === t.irregularFor
          ? "You've been through a lot of change. Let's track it together, one cycle at a time."
          : "I'll help you spot how your cycles are changing over time.";
}
export { parseISODate };
