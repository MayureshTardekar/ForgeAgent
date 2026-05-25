-- Safe production hardening for remaining low-risk scanner warnings.
-- This migration is intentionally idempotent and avoids changing existing data.

-- 1. Avatar storage: keep public URL delivery working, but restrict write/update/delete
-- to owners of the bot whose id is the first path segment: avatars/{bot_id}/file.ext.
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Users can upload avatars for own bots" ON storage.objects;
DROP POLICY IF EXISTS "Users can update avatars for own bots" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete avatars for own bots" ON storage.objects;

CREATE POLICY "Users can upload avatars for own bots"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1
      FROM public.bots b
      WHERE b.id::text = (storage.foldername(name))[1]
        AND b.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update avatars for own bots"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1
      FROM public.bots b
      WHERE b.id::text = (storage.foldername(name))[1]
        AND b.user_id = auth.uid()
    )
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1
      FROM public.bots b
      WHERE b.id::text = (storage.foldername(name))[1]
        AND b.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete avatars for own bots"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND EXISTS (
      SELECT 1
      FROM public.bots b
      WHERE b.id::text = (storage.foldername(name))[1]
        AND b.user_id = auth.uid()
    )
  );

-- 2. usage_logs: remove broad insert policies and leave only owner-scoped inserts.
-- Edge Functions use the service role key, which bypasses RLS, so this does not
-- break server-side usage logging.
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role can insert usage logs" ON public.usage_logs;
DROP POLICY IF EXISTS "Service role can insert usage" ON public.usage_logs;
DROP POLICY IF EXISTS "Users can insert own usage logs" ON public.usage_logs;

CREATE POLICY "Users can insert own usage logs"
  ON public.usage_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 3. SECURITY DEFINER RPCs: do not leave EXECUTE available to PUBLIC/anon/authenticated.
-- Grant only to service_role for Edge Functions that call RPCs via the admin client.
DO $$
DECLARE
  fn record;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS signature, p.proname
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN (
        '_get_encryption_key',
        'encrypt_api_key',
        'decrypt_api_key',
        'encrypt_api_key_trigger',
        'validate_and_encrypt_existing_keys',
        'match_documents',
        'match_documents_hybrid',
        'handle_new_user',
        'handle_new_user_plan',
        'update_updated_at'
      )
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', fn.signature);

    IF fn.proname IN ('decrypt_api_key', 'match_documents', 'match_documents_hybrid') THEN
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', fn.signature);
    END IF;
  END LOOP;
END $$;
