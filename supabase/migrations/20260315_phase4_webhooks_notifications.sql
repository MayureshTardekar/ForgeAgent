-- Phase 4: Webhooks + Notification Preferences

-- ─── 1. Webhooks table ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  url text NOT NULL,
  events text[] NOT NULL DEFAULT '{}',
  secret text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.webhooks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own webhooks" ON public.webhooks;
CREATE POLICY "Users can manage own webhooks"
  ON public.webhooks FOR ALL
  USING (auth.uid() = user_id);

-- ─── 2. Notification preferences on profiles ─────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS notification_prefs jsonb
    DEFAULT '{"email_notifications": true, "handoff_alerts": true, "weekly_digest": false}'::jsonb;
