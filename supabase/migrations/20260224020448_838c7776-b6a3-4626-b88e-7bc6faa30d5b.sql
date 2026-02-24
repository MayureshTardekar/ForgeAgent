
-- Fix security definer view issue
CREATE OR REPLACE VIEW public.daily_usage
WITH (security_invoker = true) AS
SELECT
  user_id,
  date_trunc('day', created_at)::date AS date,
  request_type,
  provider_used,
  count(*)::integer AS count
FROM public.usage_logs
GROUP BY user_id, date_trunc('day', created_at)::date, request_type, provider_used;

-- Fix user_roles missing RLS policy
CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = id);
