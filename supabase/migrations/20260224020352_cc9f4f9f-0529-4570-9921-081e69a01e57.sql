
-- ============================================================
-- Phase 1 Migration: user_plans, usage_logs, user_api_keys
-- + bot_configs additions (chat_provider, embedding_provider, use_own_key)
-- ============================================================

-- ─── 1. user_plans ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_plans (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE,
  plan text NOT NULL DEFAULT 'free',
  daily_limit integer NOT NULL DEFAULT 50,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own plan" ON public.user_plans;
CREATE POLICY "Users can view own plan"
  ON public.user_plans FOR SELECT
  USING (auth.uid() = user_id);

-- Auto-create plan row on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_plan()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_plans (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_plan ON auth.users;
CREATE TRIGGER on_auth_user_created_plan
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_plan();

-- ─── 2. usage_logs ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.usage_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  bot_id uuid REFERENCES public.bots(id) ON DELETE CASCADE,
  request_type text NOT NULL DEFAULT 'chat',
  provider_used text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own usage" ON public.usage_logs;
CREATE POLICY "Users can view own usage"
  ON public.usage_logs FOR SELECT
  USING (auth.uid() = user_id);

-- Service role inserts via admin client in edge functions
DROP POLICY IF EXISTS "Service role can insert usage" ON public.usage_logs;
CREATE POLICY "Service role can insert usage"
  ON public.usage_logs FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_usage_logs_user_date
  ON public.usage_logs (user_id, created_at DESC);

-- ─── 3. daily_usage view ────────────────────────────────────
DROP VIEW IF EXISTS public.daily_usage CASCADE;
CREATE OR REPLACE VIEW public.daily_usage AS
SELECT
  user_id,
  date_trunc('day', created_at)::date AS date,
  request_type,
  provider_used,
  count(*)::integer AS count
FROM public.usage_logs
GROUP BY user_id, date_trunc('day', created_at)::date, request_type, provider_used;

-- ─── 4. user_api_keys ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_api_keys (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  provider text NOT NULL,
  encrypted_key text NOT NULL,
  key_hint text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, provider)
);

ALTER TABLE public.user_api_keys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD own keys" ON public.user_api_keys;
CREATE POLICY "Users can CRUD own keys"
  ON public.user_api_keys FOR ALL
  USING (auth.uid() = user_id);

-- ─── 5. bot_configs additions ───────────────────────────────
ALTER TABLE public.bot_configs
  ADD COLUMN IF NOT EXISTS chat_provider text,
  ADD COLUMN IF NOT EXISTS embedding_provider text,
  ADD COLUMN IF NOT EXISTS use_own_key boolean NOT NULL DEFAULT false;
