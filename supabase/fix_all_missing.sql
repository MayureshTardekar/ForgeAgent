-- ============================================================
-- MASTER FIX: Apply ALL missing migrations to remote Supabase
-- Run this ENTIRE script in the Supabase SQL Editor at:
-- https://supabase.com/dashboard/project/lgwfxtskryvmrvsywrub/sql/new
-- ============================================================

-- ─── 1. Add missing columns to bot_configs ──────────────────
ALTER TABLE public.bot_configs
ADD COLUMN IF NOT EXISTS suggested_messages text[] DEFAULT '{}';

ALTER TABLE public.bot_configs
ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT NULL;

ALTER TABLE public.bot_configs
ADD COLUMN IF NOT EXISTS instructions text DEFAULT '';

-- ─── 2. Add confidence column to messages ───────────────────
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS confidence TEXT DEFAULT NULL;
CREATE INDEX IF NOT EXISTS idx_messages_confidence ON public.messages(conversation_id, confidence) WHERE confidence IS NOT NULL;

-- ─── 3. Widget read messages policy ─────────────────────────
DROP POLICY IF EXISTS "widget_read_messages" ON public.messages;
CREATE POLICY "widget_read_messages"
ON public.messages FOR SELECT
USING (
  conversation_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.conversations
    WHERE conversations.id = messages.conversation_id
  )
);

-- ─── 4. Widget insert messages policy ───────────────────────
DROP POLICY IF EXISTS "Anon can insert messages for widget" ON public.messages;
CREATE POLICY "Anon can insert messages for widget"
ON public.messages FOR INSERT
WITH CHECK (true);

-- ─── 5. Widget insert conversations policy ──────────────────
DROP POLICY IF EXISTS "Anon can insert conversations for widget" ON public.conversations;
CREATE POLICY "Anon can insert conversations for widget"
ON public.conversations FOR INSERT
WITH CHECK (true);

-- ─── 6. Bot Actions table (Phase 3) ─────────────────────────
CREATE TABLE IF NOT EXISTS public.bot_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bot_id UUID NOT NULL REFERENCES public.bots(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    api_url TEXT NOT NULL,
    method TEXT NOT NULL DEFAULT 'GET',
    headers JSONB DEFAULT '{}',
    params_schema JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.bot_actions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their bot actions" ON public.bot_actions;
CREATE POLICY "Users can manage their bot actions"
    ON public.bot_actions FOR ALL
    USING (bot_id IN (SELECT id FROM public.bots WHERE user_id = auth.uid()))
    WITH CHECK (bot_id IN (SELECT id FROM public.bots WHERE user_id = auth.uid()));

-- ─── 7. Webhooks table (Phase 4) ────────────────────────────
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

-- ─── 8. Notification preferences on profiles ────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS notification_prefs jsonb
    DEFAULT '{"email_notifications": true, "handoff_alerts": true, "weekly_digest": false}'::jsonb;

-- ─── 9. Hybrid RAG search function (Phase 3 Hybrid) ─────────
-- Add fts_vector column to embeddings table
ALTER TABLE public.embeddings
ADD COLUMN IF NOT EXISTS fts_vector tsvector
GENERATED ALWAYS AS (to_tsvector('english', content)) STORED;

-- Create the GIN index for fast full-text search
CREATE INDEX IF NOT EXISTS embeddings_fts_idx
ON public.embeddings USING GIN (fts_vector);

-- Create the Hybrid RAG Search RPC
CREATE OR REPLACE FUNCTION public.match_documents_hybrid(
  bot_id_param uuid,
  query_text text,
  query_embedding vector,
  match_threshold float,
  match_count int,
  full_text_weight float default 1.0,
  semantic_weight float default 1.0,
  rrf_k int default 50
)
RETURNS TABLE (
  id uuid,
  content text,
  similarity float,
  document_id uuid,
  filename text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN QUERY
  WITH semantic_search AS (
    SELECT
      e.id,
      e.content,
      e.document_id,
      d.filename,
      1 - (e.embedding <=> query_embedding) AS semantic_sim,
      ROW_NUMBER() OVER (ORDER BY e.embedding <=> query_embedding) AS rank
    FROM public.embeddings e
    JOIN public.documents d ON d.id = e.document_id
    WHERE d.bot_id = bot_id_param
      AND 1 - (e.embedding <=> query_embedding) > match_threshold
    ORDER BY e.embedding <=> query_embedding
    LIMIT match_count * 2
  ),
  keyword_search AS (
    SELECT
      e.id,
      e.content,
      e.document_id,
      d.filename,
      ts_rank(e.fts_vector, websearch_to_tsquery('english', query_text)) AS keyword_sim,
      ROW_NUMBER() OVER (ORDER BY ts_rank(e.fts_vector, websearch_to_tsquery('english', query_text)) DESC) AS rank
    FROM public.embeddings e
    JOIN public.documents d ON d.id = e.document_id
    WHERE d.bot_id = bot_id_param
      AND e.fts_vector @@ websearch_to_tsquery('english', query_text)
    ORDER BY keyword_sim DESC
    LIMIT match_count * 2
  ),
  results_fusion AS (
    SELECT
      COALESCE(s.id, k.id) AS result_id,
      COALESCE(s.content, k.content) AS content,
      COALESCE(s.document_id, k.document_id) AS document_id,
      COALESCE(s.filename, k.filename) AS filename,
      (
        (semantic_weight * COALESCE(1.0 / (s.rank + rrf_k), 0.0)) +
        (full_text_weight * COALESCE(1.0 / (k.rank + rrf_k), 0.0))
      )::float AS similarity
    FROM semantic_search s
    FULL OUTER JOIN keyword_search k ON s.id = k.id
  )
  SELECT
    r.result_id AS id,
    r.content,
    r.similarity,
    r.document_id,
    r.filename
  FROM results_fusion r
  ORDER BY r.similarity DESC
  LIMIT match_count;
END;
$$;

-- ─── 10. Storage bucket + policies (Phase 5) ────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('bot-documents', 'bot-documents', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "Users can upload own documents" ON storage.objects;
CREATE POLICY "Users can upload own documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'bot-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can download own documents" ON storage.objects;
CREATE POLICY "Users can download own documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'bot-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete own documents" ON storage.objects;
CREATE POLICY "Users can delete own documents"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'bot-documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ─── 11. RLS policies for all tables (Phase 5) ──────────────

-- documents
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can select own documents" ON public.documents;
CREATE POLICY "Users can select own documents" ON public.documents FOR SELECT USING ( EXISTS ( SELECT 1 FROM public.bots WHERE bots.id = documents.bot_id AND bots.user_id = auth.uid() ) );
DROP POLICY IF EXISTS "Users can insert documents for own bots" ON public.documents;
CREATE POLICY "Users can insert documents for own bots" ON public.documents FOR INSERT WITH CHECK ( EXISTS ( SELECT 1 FROM public.bots WHERE bots.id = documents.bot_id AND bots.user_id = auth.uid() ) );
DROP POLICY IF EXISTS "Users can update own documents" ON public.documents;
CREATE POLICY "Users can update own documents" ON public.documents FOR UPDATE USING ( EXISTS ( SELECT 1 FROM public.bots WHERE bots.id = documents.bot_id AND bots.user_id = auth.uid() ) );
DROP POLICY IF EXISTS "Users can delete own documents" ON public.documents;
CREATE POLICY "Users can delete own documents" ON public.documents FOR DELETE USING ( EXISTS ( SELECT 1 FROM public.bots WHERE bots.id = documents.bot_id AND bots.user_id = auth.uid() ) );

-- embeddings
ALTER TABLE public.embeddings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can select own embeddings" ON public.embeddings;
CREATE POLICY "Users can select own embeddings" ON public.embeddings FOR SELECT USING ( EXISTS ( SELECT 1 FROM public.documents JOIN public.bots ON bots.id = documents.bot_id WHERE documents.id = embeddings.document_id AND bots.user_id = auth.uid() ) );

-- conversations
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can select conversations for own bots" ON public.conversations;
CREATE POLICY "Users can select conversations for own bots" ON public.conversations FOR SELECT USING ( EXISTS ( SELECT 1 FROM public.bots WHERE bots.id = conversations.bot_id AND bots.user_id = auth.uid() ) );
DROP POLICY IF EXISTS "Anon can read conversations for widget" ON public.conversations;
CREATE POLICY "Anon can read conversations for widget" ON public.conversations FOR SELECT USING (true);

-- messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can select messages for own bots" ON public.messages;
CREATE POLICY "Users can select messages for own bots" ON public.messages FOR SELECT USING ( EXISTS ( SELECT 1 FROM public.conversations JOIN public.bots ON bots.id = conversations.bot_id WHERE conversations.id = messages.conversation_id AND bots.user_id = auth.uid() ) );
DROP POLICY IF EXISTS "Anon can read messages for widget" ON public.messages;
CREATE POLICY "Anon can read messages for widget" ON public.messages FOR SELECT USING (true);

-- human_handoffs
ALTER TABLE public.human_handoffs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can select handoffs for own bots" ON public.human_handoffs;
CREATE POLICY "Users can select handoffs for own bots" ON public.human_handoffs FOR SELECT USING ( EXISTS ( SELECT 1 FROM public.conversations JOIN public.bots ON bots.id = conversations.bot_id WHERE conversations.id = human_handoffs.conversation_id AND bots.user_id = auth.uid() ) );
DROP POLICY IF EXISTS "Users can update handoffs for own bots" ON public.human_handoffs;
CREATE POLICY "Users can update handoffs for own bots" ON public.human_handoffs FOR UPDATE USING ( EXISTS ( SELECT 1 FROM public.conversations JOIN public.bots ON bots.id = conversations.bot_id WHERE conversations.id = human_handoffs.conversation_id AND bots.user_id = auth.uid() ) );

-- ─── 12. Service-role bypass for storage (edge functions) ────
-- The process-document edge function uses the service role key to
-- download files. This policy ensures it can do so.
DROP POLICY IF EXISTS "Service role can manage all storage objects" ON storage.objects;
CREATE POLICY "Service role can manage all storage objects"
  ON storage.objects FOR ALL
  USING (auth.role() = 'service_role');

-- ============================================================
-- DONE! All missing database objects have been created.
-- ============================================================
