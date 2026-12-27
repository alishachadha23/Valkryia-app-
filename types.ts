import type { Answers } from "../logic/types";

export type ISODate = string; // YYYY-MM-DD, local date

export interface DailyLog {
  date: ISODate;
  flow?: string | null;
  spotting?: string | null;
  feelings: string[];
  pain: string[];
  pcos: string[];
  sleepScore?: number | null;
  sleepTags: string[];
  energy?: string | null;
  cravings: string[];
  mind: string[];
  stress?: number | null;
  moodGood?: boolean | null;
  moods: string[];
  water: number;
  movementMin: number;
  meals: { breakfast?: boolean; lunch?: boolean; dinner?: boolean };
  hairFall?: number | null; // 1-5
  hairTrend?: "reduced" | "same" | "increased" | null;
  supplementTaken?: boolean;
}

export interface PeriodLog { start: ISODate; end?: ISODate | null }

export interface LabResult { id: string; date: ISODate; name: string; value: number; unit: string; low: number; high: number }

export interface Booking {
  id: string;
  specialist: string;
  callType: "recurring" | "one-time";
  preferredSlot: string;
  shareSummary: boolean;
  status: "requested" | "confirmed" | "cancelled";
  createdAt: string;
}

export interface Settings {
  logReminder: boolean;
  periodReminder: boolean;
  supplementReminder: boolean;
  waterReminder: boolean;
  personalise: boolean;
  shareWithDoctors: boolean;
  usageAnalytics: boolean;
  reduceMotion: boolean;
  supplementName: string;
}

export interface Session { signedIn: boolean; phone?: string; userId?: string; demo: boolean }

export interface AppState {
  hydrated: boolean;
  session: Session;
  answers: Answers | null; // onboarding answers (profile)
  logs: Record<ISODate, DailyLog>;
  periods: PeriodLog[];
  labs: LabResult[];
  bookings: Booking[];
  questions: string[]; // "questions I want to ask" on the visit summary
  settings: Settings;
}

export const defaultSettings: Settings = {
  logReminder: true, periodReminder: true, supplementReminder: false, waterReminder: false,
  personalise: true, shareWithDoctors: true, usageAnalytics: false, reduceMotion: false, supplementName: "",
};

export const emptyLog = (date: ISODate): DailyLog => ({
  date, feelings: [], pain: [], pcos: [], sleepTags: [], cravings: [], mind: [], moods: [], water: 0, movementMin: 0, meals: {},
});
