-- Phase 1.7: Security request types for usage logs
ALTER TABLE public.usage_logs
  DROP CONSTRAINT IF EXISTS usage_logs_request_type_check;

ALTER TABLE public.usage_logs
  ADD CONSTRAINT usage_logs_request_type_check
  CHECK (request_type IN (
    'chat',
    'embed',
    'embed_context',
    'injection_blocked',
    'rate_limited',
    'safety_blocked'
  ));

ALTER TABLE public.usage_logs
  ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.bot_configs
  ADD COLUMN IF NOT EXISTS sensitive_mode boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.bot_configs.sensitive_mode IS
  'When true, chat-response masks common PII/secrets before embedding and LLM calls.';
