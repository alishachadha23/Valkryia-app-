import type { Answers } from "../logic/types";
import { emptyLog, type AppState, type DailyLog } from "./types";

/**
 * Earlier test builds saved data under three separate keys. This turns them into the one
 * app state, so anyone who used a preview build keeps her answers and logs.
 */
export const OLD_KEYS = { answers: "valkryia.onboarding.v1", daily: "valkryia.daily.v1", today: "valkryia.today.v1" } as const;

type OldDay = { sel?: Record<string, string[]>; sleep?: number; stress?: number };
type OldToday = { date: string; good?: boolean; moods?: string[]; water?: number };

export function migrateOld(raw: { answers?: string | null; daily?: string | null; today?: string | null }): Partial<AppState> | null {
  const parse = <T,>(s?: string | null): T | null => { try { return s ? (JSON.parse(s) as T) : null; } catch { return null; } };
  const answers = parse<Answers>(raw.answers);
  const daily = parse<Record<string, OldDay>>(raw.daily);
  const today = parse<OldToday>(raw.today);
  if (!answers && !daily && !today) return null;

  const logs: Record<string, DailyLog> = {};
  const one = (v?: string[]) => (v && v.length ? v[0] : null);
  for (const [date, d] of Object.entries(daily ?? {})) {
    const s = d.sel ?? {};
    logs[date] = {
      ...emptyLog(date),
      flow: one(s.flow), spotting: one(s.spot), energy: one(s.energy),
      feelings: s.feel ?? [], pain: s.pain ?? [], sleepTags: s.sleep ?? [], cravings: s.crave ?? [], mind: s.mind ?? [],
      sleepScore: typeof d.sleep === "number" ? d.sleep : null, stress: typeof d.stress === "number" ? d.stress : null,
    };
  }
  if (today?.date) {
    const l = logs[today.date] ?? emptyLog(today.date);
    logs[today.date] = { ...l, moodGood: today.good ?? null, moods: today.moods ?? [], water: today.water ?? 0 };
  }
  return {
    answers: answers?.completedAt ? answers : null,
    periods: answers?.lastPeriodStart ? [{ start: answers.lastPeriodStart }] : [],
    logs,
  };
}
