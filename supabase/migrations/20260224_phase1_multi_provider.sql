-- ============================================================
-- Phase 1: Multi-Provider Infrastructure
-- AgentForge — 2026-02-24
-- ============================================================

-- ─── 1. Extend bot_configs with provider fields ──────────────

alter table public.bot_configs
  add column if not exists chat_provider       text not null default 'gemini',
  add column if not exists embedding_provider  text not null default 'gemini',
  add column if not exists use_own_key         boolean not null default false;

-- Enforce allowed provider values
alter table public.bot_configs
  drop constraint if exists bot_configs_chat_provider_check,
  add constraint bot_configs_chat_provider_check
    check (chat_provider in ('gemini', 'groq', 'openai', 'claude'));

alter table public.bot_configs
  drop constraint if exists bot_configs_embedding_provider_check,
  add constraint bot_configs_embedding_provider_check
    check (embedding_provider in ('gemini', 'openai'));

-- ─── 2. usage_logs ───────────────────────────────────────────

create table if not exists public.usage_logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  bot_id        uuid not null references public.bots(id) on delete cascade,
  request_type  text not null check (request_type in ('chat', 'embed')),
  provider_used text not null,
  created_at    timestamptz not null default now()
);

-- Index for fast daily usage queries
create index if not exists usage_logs_user_day_idx
  on public.usage_logs (user_id, created_at);

create index if not exists usage_logs_bot_idx
  on public.usage_logs (bot_id, created_at);

-- RLS
alter table public.usage_logs enable row level security;

-- Users can view only their own logs
drop policy if exists "Users can view own usage logs" on public.usage_logs;
create policy "Users can view own usage logs"
  on public.usage_logs for select
  using (user_id = auth.uid());

-- Service role inserts usage logs (edge functions run as service role)
drop policy if exists "Service role can insert usage logs" on public.usage_logs;
create policy "Service role can insert usage logs"
  on public.usage_logs for insert
  with check (true);

-- ─── 3. daily_usage view ─────────────────────────────────────

-- Drop first so we can redefine with fewer columns (PG doesn't allow removing cols via CREATE OR REPLACE)
DROP VIEW IF EXISTS public.daily_usage;

create or replace view public.daily_usage as
select
  user_id,
  count(*) as requests_today
from public.usage_logs
where created_at >= date_trunc('day', now() at time zone 'UTC')
group by user_id;

-- ─── 4. user_api_keys ────────────────────────────────────────

create table if not exists public.user_api_keys (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users(id) on delete cascade,
  provider          text not null check (provider in ('openai', 'claude', 'groq', 'gemini')),
  api_key_encrypted text not null,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  -- One key per provider per user
  unique (user_id, provider)
);

-- Auto-update updated_at
create or replace function public.update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_api_keys_updated_at on public.user_api_keys;
create trigger user_api_keys_updated_at
  before update on public.user_api_keys
  for each row execute function public.update_updated_at();

-- RLS
alter table public.user_api_keys enable row level security;

drop policy if exists "Users can manage own api keys" on public.user_api_keys;
create policy "Users can manage own api keys"
  on public.user_api_keys for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ─── 5. user_plans (free / pro / premium) ────────────────────
-- Lightweight plan tracking. Premium = bring-your-own-key.

create table if not exists public.user_plans (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  plan           text not null default 'free' check (plan in ('free', 'pro', 'premium')),
  daily_limit    int  not null default 50,     -- requests per day
  updated_at     timestamptz not null default now()
);

-- Auto-set plan row on new user signup
create or replace function public.handle_new_user_plan()
returns trigger language plpgsql security definer as $$
begin
  insert into public.user_plans (user_id, plan, daily_limit)
  values (new.id, 'free', 50)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_plan on auth.users;
create trigger on_auth_user_created_plan
  after insert on auth.users
  for each row execute function public.handle_new_user_plan();

-- RLS
alter table public.user_plans enable row level security;

drop policy if exists "Users can view own plan" on public.user_plans;
create policy "Users can view own plan"
  on public.user_plans for select
  using (user_id = auth.uid());
