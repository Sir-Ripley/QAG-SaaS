-- QAG SaaS account, API-key, and usage tables.
-- Apply to the Nexus Supabase project (klneswylibiihgdewznx) when wiring accounts.

create table if not exists public.saas_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  tier text not null default 'free' check (tier in ('free', 'researcher')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key_hash text not null unique,
  label text not null default 'default',
  rate_limit_per_minute integer not null default 60,
  monthly_quota integer not null default 100000,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.api_usage (
  id bigint generated always as identity primary key,
  api_key_id uuid references public.api_keys (id) on delete set null,
  endpoint text not null,
  status integer not null,
  created_at timestamptz not null default now()
);

create index if not exists api_usage_key_time_idx
  on public.api_usage (api_key_id, created_at desc);

alter table public.saas_profiles enable row level security;
alter table public.api_keys enable row level security;
alter table public.api_usage enable row level security;

create policy "profiles are owner-readable"
  on public.saas_profiles for select
  using (auth.uid() = user_id);

create policy "api keys are owner-readable"
  on public.api_keys for select
  using (auth.uid() = user_id);

create policy "usage is owner-readable"
  on public.api_usage for select
  using (
    exists (
      select 1 from public.api_keys k
      where k.id = api_usage.api_key_id and k.user_id = auth.uid()
    )
  );
