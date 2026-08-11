-- Create notifications table for real event-driven notifications
-- Apply this in: Supabase Dashboard → SQL Editor → Run

CREATE TABLE IF NOT EXISTS public.notifications (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type        text        NOT NULL CHECK (type IN (
                'handoff',
                'bot_created',
                'document_processed',
                'document_failed',
                'system'
              )),
  title       text        NOT NULL,
  message     text        NOT NULL,
  read        boolean     NOT NULL DEFAULT false,
  metadata    jsonb       NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Index for fast user-scoped queries
CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON public.notifications (user_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only read their own notifications
CREATE POLICY "users_select_own_notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

-- Users can mark their own notifications as read
CREATE POLICY "users_update_own_notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own notifications
CREATE POLICY "users_delete_own_notifications"
  ON public.notifications FOR DELETE
  USING (auth.uid() = user_id);

-- Authenticated users can insert their own notifications (frontend events like bot_created)
-- Service role (Edge Functions) bypasses RLS automatically
CREATE POLICY "users_insert_own_notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Enable real-time for this table (needed for instant bell updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
