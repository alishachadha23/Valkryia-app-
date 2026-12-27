// @ts-nocheck
// Recovered from the compiled demo build. Clean up names and add types when you touch this file.
import { emptyLog } from './types';
export function migrateOld(n) {
  const s = (t) => {
      try {
        return t ? JSON.parse(t) : null;
      } catch {
        return null;
      }
    },
    o = s(n.answers),
    l = s(n.daily),
    d = s(n.today);
  if (!o && !l && !d) return null;
  const u = {},
    c = (t) => (t && t.length ? t[0] : null);
  for (const [n, s] of Object.entries(l ?? {})) {
    const o = s.sel ?? {};
    u[n] = {
      ...emptyLog(n),
      flow: c(o.flow),
      spotting: c(o.spot),
      energy: c(o.energy),
      feelings: o.feel ?? [],
      pain: o.pain ?? [],
      sleepTags: o.sleep ?? [],
      cravings: o.crave ?? [],
      mind: o.mind ?? [],
      sleepScore: 'number' == typeof s.sleep ? s.sleep : null,
      stress: 'number' == typeof s.stress ? s.stress : null,
    };
  }
  if (d?.date) {
    const n = u[d.date] ?? emptyLog(d.date);
    u[d.date] = {
      ...n,
      moodGood: d.good ?? null,
      moods: d.moods ?? [],
      water: d.water ?? 0,
    };
  }
  return {
    answers: o?.completedAt ? o : null,
    periods: o?.lastPeriodStart
      ? [
          {
            start: o.lastPeriodStart,
          },
        ]
      : [],
    logs: u,
  };
}
export const OLD_KEYS = {
  answers: 'valkryia.onboarding.v1',
  daily: 'valkryia.daily.v1',
  today: 'valkryia.today.v1',
};
