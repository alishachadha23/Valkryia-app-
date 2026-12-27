// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { STEPS } from './schema';
export function progress(t, o) {
  const l = visibleSteps(t).filter((t) => t.counts);
  return {
    current: l.findIndex((t) => t.id === o) + 1,
    total: l.length,
  };
}
export function pruneHidden(t) {
  const o = new Set(
      visibleSteps(t)
        .map((t) => t.field)
        .filter(Boolean),
    ),
    l = {
      ...t,
    },
    s = [
      'lastPeriodStart',
      'periodLength',
      'cycleLength',
      'sexuallyActive',
      'irregularFor',
      'menoLastPeriod',
    ];
  for (const t of s) o.has(t) || (l[t] = null);
  o.has('lastPeriodStart') || (l.lastPeriodUnknown = false);
  return l;
}
const visibleSteps = (n) => STEPS.filter((t) => !t.showIf || t.showIf(n)),
  isStepValid = (t, n) => !t.isValid || t.isValid(n);
export { visibleSteps, isStepValid };
