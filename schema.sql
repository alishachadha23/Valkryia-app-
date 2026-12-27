-- Valkryia v1 database. Paste into Supabase → SQL editor → Run.
-- Every table is locked to its owner with row-level security.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text, age int, city text, concern text,
  last_period_start date, cycle_length int, period_length int,
  answers jsonb, settings jsonb, visit_questions jsonb default '[]'::jsonb,
  consent_terms boolean not null default false,
  consent_data boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, date)
);

create table if not exists public.period_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date
);
create index if not exists period_logs_user on public.period_logs(user_id, start_date);

create table if not exists public.lab_results (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  taken_on date not null,
  name text not null,
  value numeric not null,
  unit text,
  range_low numeric,
  range_high numeric
);

create table if not exists public.booking_requests (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  specialist text not null,
  call_type text not null check (call_type in ('recurring','one-time')),
  preferred_slot text,
  share_summary boolean not null default false,
  status text not null default 'requested' check (status in ('requested','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

-- Row-level security: a user can only see and change her own rows.
do $$
declare t text;
begin
  foreach t in array array['profiles','daily_logs','period_logs','lab_results','booking_requests'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- "Delete my account" in Settings. Removes the login; every table cascades.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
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
