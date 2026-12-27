-- Valkryia database. Paste into Supabase → SQL editor → Run. Safe to run again.
-- Every table is locked to its owner with row-level security: a signed-in user can only read and
-- write her own rows. Matches src/data/supabase.ts.

create table if not exists public.profiles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  answers    jsonb not null,            -- questionnaire answers (name, age, city, concern, cycle details, consent)
  settings   jsonb not null default '{}'::jsonb,
  questions  jsonb not null default '[]'::jsonb,  -- "questions I want to ask" for visit prep
  updated_at timestamptz not null default now()
);
-- Test builds (EXPO_PUBLIC_OTP_ENABLED=false) sign in anonymously, so the typed number is kept here.
alter table public.profiles add column if not exists phone text;

create table if not exists public.daily_logs (
  user_id    uuid not null references auth.users (id) on delete cascade,
  date       date not null,
  data       jsonb not null,            -- the whole day's log: flow, feelings, pain, sleep, stress, water, meals...
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

create table if not exists public.periods (
  user_id uuid not null references auth.users (id) on delete cascade,
  start   date not null,
  primary key (user_id, start)
);
-- The day the period ended (optional; she can skip). Same as supabase/2026-12-27_period_end.sql.
alter table public.periods add column if not exists end_date date;
alter table public.periods drop constraint if exists periods_end_after_start;
alter table public.periods add constraint periods_end_after_start check (end_date is null or end_date >= start);

create table if not exists public.labs (
  id      text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date    date not null,
  name    text not null,
  value   numeric not null,
  unit    text not null,
  low     numeric,
  high    numeric
);
create index if not exists labs_user_idx on public.labs (user_id, date);

create table if not exists public.bookings (
  id             text primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  specialist     text not null,
  call_type      text not null,
  preferred_slot text not null,
  share_summary  boolean not null default false,
  status         text not null default 'requested' check (status in ('requested', 'confirmed', 'cancelled')),
  created_at     timestamptz not null default now()
);
create index if not exists bookings_user_idx on public.bookings (user_id, created_at);

-- Row-level security: owner only.
do $$
declare t text;
begin
  foreach t in array array['profiles', 'daily_logs', 'periods', 'labs', 'bookings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "owner can read" on public.%I', t);
    execute format('drop policy if exists "owner can insert" on public.%I', t);
    execute format('drop policy if exists "owner can update" on public.%I', t);
    execute format('drop policy if exists "owner can delete" on public.%I', t);
    execute format('create policy "owner can read" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "owner can insert" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "owner can update" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "owner can delete" on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Users may only change a booking's status to cancelled; the team confirms bookings from the dashboard.
drop policy if exists "owner can update" on public.bookings;
drop policy if exists "owner can cancel" on public.bookings;
create policy "owner can cancel" on public.bookings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and status in ('requested', 'cancelled'));

-- Settings → Delete account. Removes the sign-in account; every table above follows by cascade.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
