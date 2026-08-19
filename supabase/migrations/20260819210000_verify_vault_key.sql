-- ============================================================
-- Diagnostic Migration: Verify Supabase Vault Encryption Key
-- AgentForge — 2026-08-19
-- ============================================================

-- Function to check if the encryption key in Vault is properly initialized
CREATE OR REPLACE FUNCTION public.check_vault_key_status()
RETURNS TABLE (
  key_configured boolean,
  is_default_key boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, vault, extensions
AS $$
DECLARE
  v_secret text;
BEGIN
  SELECT decrypted_secret INTO v_secret
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  IF v_secret IS NULL THEN
    RETURN QUERY SELECT false, false;
  ELSE
    RETURN QUERY SELECT true, (v_secret = 'CHANGE_ME_generate_with_openssl_rand_hex_32');
  END IF;
END;
$$;
