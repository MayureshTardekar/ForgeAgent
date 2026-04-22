-- ============================================================
-- Phase 5: Security Hardening
-- AgentForge — 2026-03-01
-- ============================================================

-- ─── 1. Extensions in proper schema ────────────────────────

CREATE EXTENSION IF NOT EXISTS pgcrypto SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS vector SCHEMA extensions;

-- ─── 2. API Key Encryption (using Supabase Vault) ──────────

-- 2a. Enable Supabase Vault
CREATE EXTENSION IF NOT EXISTS supabase_vault SCHEMA vault;

-- 2b. Store encryption key in Vault (run ONCE — change this value!)
-- Generate a real key: openssl rand -hex 32
SELECT vault.create_secret(
  'CHANGE_ME_generate_with_openssl_rand_hex_32',
  'encryption_key',
  'Symmetric key for encrypting user API keys'
);

-- 2c. Helper to read vault secret (internal use only)
CREATE OR REPLACE FUNCTION public._get_encryption_key()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, vault, extensions
AS $$
  SELECT decrypted_secret
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;
$$;

-- 2d. Encrypt helper (service_role only)
CREATE OR REPLACE FUNCTION public.encrypt_api_key(plain_key text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN extensions.pgp_sym_encrypt(
    plain_key,
    public._get_encryption_key()
  );
END;
$$;

-- 2e. Decrypt helper (service_role only)
CREATE OR REPLACE FUNCTION public.decrypt_api_key(encrypted_key_val text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN extensions.pgp_sym_decrypt(
    encrypted_key_val::bytea,
    public._get_encryption_key()
  );
END;
$$;

-- 2f. Auto-encrypt trigger on INSERT/UPDATE
CREATE OR REPLACE FUNCTION public.encrypt_api_key_trigger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  enc_key text;
BEGIN
  IF NEW.encrypted_key IS NOT NULL
     AND left(NEW.encrypted_key, 2) != '\x'
     AND NEW.encrypted_key NOT LIKE '-----BEGIN PGP%' THEN
    enc_key := public._get_encryption_key();
    NEW.encrypted_key := extensions.pgp_sym_encrypt(NEW.encrypted_key, enc_key);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS encrypt_api_key_on_write ON public.user_api_keys;
CREATE TRIGGER encrypt_api_key_on_write
  BEFORE INSERT OR UPDATE OF encrypted_key ON public.user_api_keys
  FOR EACH ROW EXECUTE FUNCTION public.encrypt_api_key_trigger();

-- 2g. Encrypt existing plaintext keys (idempotent)
DO $$
DECLARE
  r RECORD;
  enc_key text;
BEGIN
  enc_key := public._get_encryption_key();
  FOR r IN SELECT id, encrypted_key FROM public.user_api_keys LOOP
    BEGIN
      PERFORM extensions.pgp_sym_decrypt(r.encrypted_key::bytea, enc_key);
    EXCEPTION WHEN OTHERS THEN
      UPDATE public.user_api_keys
      SET encrypted_key = extensions.pgp_sym_encrypt(r.encrypted_key, enc_key)
      WHERE id = r.id;
    END;
  END LOOP;
END;
$$;

-- 2h. Restrict access — only service_role can call these
REVOKE EXECUTE ON FUNCTION public._get_encryption_key() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.encrypt_api_key(text) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.decrypt_api_key(text) FROM anon, authenticated;

-- ─── 3. Core Table RLS Policies ────────────────────────────

-- ─── 3a. bots ──────────────────────────────────────────────
ALTER TABLE public.bots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select own bots" ON public.bots;
CREATE POLICY "Users can select own bots"
  ON public.bots FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own bots" ON public.bots;
CREATE POLICY "Users can insert own bots"
  ON public.bots FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own bots" ON public.bots;
CREATE POLICY "Users can update own bots"
  ON public.bots FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own bots" ON public.bots;
CREATE POLICY "Users can delete own bots"
  ON public.bots FOR DELETE
  USING (auth.uid() = user_id);

-- Widget needs to read bot name (anon)
DROP POLICY IF EXISTS "Anon can read bots for widget" ON public.bots;
CREATE POLICY "Anon can read bots for widget"
  ON public.bots FOR SELECT
  USING (auth.role() = 'anon');

-- ─── 3b. bot_configs ───────────────────────────────────────
ALTER TABLE public.bot_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select own bot configs" ON public.bot_configs;
CREATE POLICY "Users can select own bot configs"
  ON public.bot_configs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = bot_configs.bot_id
      AND bots.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert own bot configs" ON public.bot_configs;
CREATE POLICY "Users can insert own bot configs"
  ON public.bot_configs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = bot_configs.bot_id
      AND bots.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update own bot configs" ON public.bot_configs;
CREATE POLICY "Users can update own bot configs"
  ON public.bot_configs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = bot_configs.bot_id
      AND bots.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = bot_configs.bot_id
      AND bots.user_id = auth.uid()
    )
  );

-- Widget needs welcome_message, theme, primary_color
DROP POLICY IF EXISTS "Anon can read bot configs for widget" ON public.bot_configs;
CREATE POLICY "Anon can read bot configs for widget"
  ON public.bot_configs FOR SELECT
  USING (auth.role() = 'anon');

-- ─── 3c. documents ─────────────────────────────────────────
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select own documents" ON public.documents;
CREATE POLICY "Users can select own documents"
  ON public.documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = documents.bot_id
      AND bots.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert documents for own bots" ON public.documents;
CREATE POLICY "Users can insert documents for own bots"
  ON public.documents FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = documents.bot_id
      AND bots.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update own documents" ON public.documents;
CREATE POLICY "Users can update own documents"
  ON public.documents FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = documents.bot_id
      AND bots.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete own documents" ON public.documents;
CREATE POLICY "Users can delete own documents"
  ON public.documents FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = documents.bot_id
      AND bots.user_id = auth.uid()
    )
  );

-- ─── 3d. embeddings ────────────────────────────────────────
ALTER TABLE public.embeddings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select own embeddings" ON public.embeddings;
CREATE POLICY "Users can select own embeddings"
  ON public.embeddings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.documents
      JOIN public.bots ON bots.id = documents.bot_id
      WHERE documents.id = embeddings.document_id
      AND bots.user_id = auth.uid()
    )
  );

-- ─── 3e. conversations ─────────────────────────────────────
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select conversations for own bots" ON public.conversations;
CREATE POLICY "Users can select conversations for own bots"
  ON public.conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bots
      WHERE bots.id = conversations.bot_id
      AND bots.user_id = auth.uid()
    )
  );

-- Widget loads conversation history (anon)
DROP POLICY IF EXISTS "Anon can read conversations for widget" ON public.conversations;
CREATE POLICY "Anon can read conversations for widget"
  ON public.conversations FOR SELECT
  USING (auth.role() = 'anon');

-- ─── 3f. messages ──────────────────────────────────────────
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select messages for own bots" ON public.messages;
CREATE POLICY "Users can select messages for own bots"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      JOIN public.bots ON bots.id = conversations.bot_id
      WHERE conversations.id = messages.conversation_id
      AND bots.user_id = auth.uid()
    )
  );

-- Widget loads message history (anon)
DROP POLICY IF EXISTS "Anon can read messages for widget" ON public.messages;
CREATE POLICY "Anon can read messages for widget"
  ON public.messages FOR SELECT
  USING (auth.role() = 'anon');

-- ─── 3g. human_handoffs ────────────────────────────────────
ALTER TABLE public.human_handoffs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can select handoffs for own bots" ON public.human_handoffs;
CREATE POLICY "Users can select handoffs for own bots"
  ON public.human_handoffs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      JOIN public.bots ON bots.id = conversations.bot_id
      WHERE conversations.id = human_handoffs.conversation_id
      AND bots.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update handoffs for own bots" ON public.human_handoffs;
CREATE POLICY "Users can update handoffs for own bots"
  ON public.human_handoffs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      JOIN public.bots ON bots.id = conversations.bot_id
      WHERE conversations.id = human_handoffs.conversation_id
      AND bots.user_id = auth.uid()
    )
  );

-- ─── 3h. profiles ──────────────────────────────────────────
DROP POLICY IF EXISTS "Users can select own profile" ON public.profiles;
CREATE POLICY "Users can select own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ─── 4. match_documents RPC (version-controlled) ───────────

DROP FUNCTION IF EXISTS public.match_documents(uuid, vector, float, int);
CREATE OR REPLACE FUNCTION public.match_documents(
  bot_id_param uuid,
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
RETURNS TABLE (
  id uuid,
  content text,
  similarity float
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN QUERY
  SELECT
    e.id,
    e.content,
    (1 - (e.embedding <=> query_embedding))::float AS similarity
  FROM public.embeddings e
  JOIN public.documents d ON d.id = e.document_id
  WHERE d.bot_id = bot_id_param
    AND 1 - (e.embedding <=> query_embedding) > match_threshold
  ORDER BY e.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- ─── 5. Fix function search_path ───────────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user_plan()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_plans (user_id, plan, daily_limit)
  VALUES (NEW.id, 'free', 50)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ─── 6. Fix usage_logs INSERT policy ───────────────────────

DROP POLICY IF EXISTS "Service role can insert usage logs" ON public.usage_logs;
DROP POLICY IF EXISTS "Service role can insert usage" ON public.usage_logs;

DROP POLICY IF EXISTS "Users can insert own usage logs" ON public.usage_logs;
CREATE POLICY "Users can insert own usage logs"
  ON public.usage_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ─── 7. Storage bucket policies ────────────────────────────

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
