-- Widget security: remove anon blanket reads; embed uses Edge Function (service role) + domain / optional secret.
-- Real app security = RLS + Edge validation; anon key remains public by design.

ALTER TABLE public.bot_configs
  ADD COLUMN IF NOT EXISTS widget_embed_secret text;

COMMENT ON COLUMN public.bot_configs.widget_embed_secret IS
  'Optional. When set, embed and chat-response (widget mode) require X-Widget-Embed-Secret or widget_secret in JSON.';

-- Remove permissive anon SELECT (full-table leak via anon key).
DROP POLICY IF EXISTS "Anon can read bots for widget" ON public.bots;
DROP POLICY IF EXISTS "Anon can read bot_configs for widget" ON public.bot_configs;
DROP POLICY IF EXISTS "Anon can read conversations for widget" ON public.conversations;
DROP POLICY IF EXISTS "Anon can read messages for widget" ON public.messages;
DROP POLICY IF EXISTS "widget_read_messages" ON public.messages;

-- Belt-and-suspenders: ensure RLS cannot be disabled accidentally on core tables.
ALTER TABLE public.bots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_allowed_domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.human_handoffs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
