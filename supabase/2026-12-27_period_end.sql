-- Adds the day a period ended. Paste into Supabase -> SQL editor -> Run. Safe to run again.
-- Why: the model lab found period length was unknown for 80% of cycles without asking
-- (C:\valkryia_models\results\REPORT.md, Caveats), so the app now asks gently when a period ended.
-- The app keeps working before this is run: it then saves period starts only.
-- Row-level security on public.periods is unchanged (owner only, from schema.sql).

alter table public.periods add column if not exists end_date date;

alter table public.periods drop constraint if exists periods_end_after_start;
alter table public.periods add constraint periods_end_after_start
  check (end_date is null or end_date >= start);
