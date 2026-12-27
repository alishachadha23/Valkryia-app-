import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import type { Answers } from "../logic/types";
import type { Booking, DailyLog, LabResult, PeriodLog, Settings } from "./types";

/**
 * Supabase is optional. Without these two values the app runs in demo mode:
 * everything is saved on the phone only and any 6-digit code signs you in.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: Platform.OS === "web" ? undefined : AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const isDemo = !supabase;

const warn = (what: string) => (e: unknown) => console.warn(`[sync] ${what} failed`, e);

/* ---------- Auth (phone OTP) ---------- */
export async function sendOtp(phone10: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: true };
  const { error } = await supabase.auth.signInWithOtp({ phone: `+91${phone10}` });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function verifyOtp(phone10: string, code: string): Promise<{ ok: boolean; userId?: string; error?: string }> {
  if (!supabase) return code.length === 6 ? { ok: true, userId: "demo-user" } : { ok: false, error: "Enter all 6 digits." };
  const { data, error } = await supabase.auth.verifyOtp({ phone: `+91${phone10}`, token: code, type: "sms" });
  if (error || !data.user) return { ok: false, error: error?.message ?? "That code didn't work. Try again." };
  return { ok: true, userId: data.user.id };
}

export async function signOutRemote() {
  if (supabase) await supabase.auth.signOut().catch(warn("sign out"));
}

/* ---------- Sync (fire-and-forget; the phone copy is the source of truth while offline) ---------- */
export function syncProfile(userId: string, a: Answers, settings: Settings, questions: string[]) {
  if (!supabase) return;
  supabase.from("profiles").upsert({
    user_id: userId, name: a.name, age: a.age, city: a.city, concern: a.concern,
    last_period_start: a.lastPeriodStart, cycle_length: a.cycleLength, period_length: a.periodLength,
    answers: a, settings, visit_questions: questions,
    consent_terms: a.consentTerms, consent_data: a.consentData && settings.personalise,
    updated_at: new Date().toISOString(),
  }).then(({ error }) => error && warn("profile")(error));
}

export function syncLog(userId: string, log: DailyLog) {
  if (!supabase) return;
  supabase.from("daily_logs").upsert({ user_id: userId, date: log.date, data: log }, { onConflict: "user_id,date" })
    .then(({ error }) => error && warn("log")(error));
}

export function syncPeriods(userId: string, periods: PeriodLog[]) {
  if (!supabase) return;
  supabase.from("period_logs").delete().eq("user_id", userId).then(({ error }) => {
    if (error) return warn("periods")(error);
    if (periods.length)
      supabase!.from("period_logs").insert(periods.map((p) => ({ user_id: userId, start_date: p.start, end_date: p.end ?? null })))
        .then(({ error: e }) => e && warn("periods")(e));
  });
}

export function syncLab(userId: string, lab: LabResult, remove = false) {
  if (!supabase) return;
  const q = remove
    ? supabase.from("lab_results").delete().eq("user_id", userId).eq("id", lab.id)
    : supabase.from("lab_results").upsert({ id: lab.id, user_id: userId, taken_on: lab.date, name: lab.name, value: lab.value, unit: lab.unit, range_low: lab.low, range_high: lab.high });
  q.then(({ error }) => error && warn("lab")(error));
}

export function syncBooking(userId: string, b: Booking) {
  if (!supabase) return;
  supabase.from("booking_requests").upsert({ id: b.id, user_id: userId, specialist: b.specialist, call_type: b.callType, preferred_slot: b.preferredSlot, share_summary: b.shareSummary, status: b.status, created_at: b.createdAt })
    .then(({ error }) => error && warn("booking")(error));
}

/** Pull everything after signing in on a new phone. */
export async function pullAll(userId: string) {
  if (!supabase) return null;
  const [p, l, pe, la, b] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
    supabase.from("daily_logs").select("date,data").eq("user_id", userId),
    supabase.from("period_logs").select("start_date,end_date").eq("user_id", userId),
    supabase.from("lab_results").select("*").eq("user_id", userId),
    supabase.from("booking_requests").select("*").eq("user_id", userId),
  ]);
  if (!p.data) return null;
  return {
    answers: p.data.answers as Answers,
    settings: p.data.settings as Settings | null,
    questions: (p.data.visit_questions as string[] | null) ?? [],
    logs: Object.fromEntries((l.data ?? []).map((r) => [r.date as string, r.data as DailyLog])),
    periods: (pe.data ?? []).map((r) => ({ start: r.start_date as string, end: (r.end_date as string | null) ?? null })),
    labs: (la.data ?? []).map((r) => ({ id: r.id, date: r.taken_on, name: r.name, value: Number(r.value), unit: r.unit, low: Number(r.range_low), high: Number(r.range_high) })) as LabResult[],
    bookings: (b.data ?? []).map((r) => ({ id: r.id, specialist: r.specialist, callType: r.call_type, preferredSlot: r.preferred_slot, shareSummary: r.share_summary, status: r.status, createdAt: r.created_at })) as Booking[],
  };
}

/** Deletes every row and the login itself (see supabase/schema.sql → delete_my_account). */
export async function deleteAccountRemote(): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: true };
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false, error: error.message };
  await supabase.auth.signOut().catch(() => undefined);
  return { ok: true };
}
