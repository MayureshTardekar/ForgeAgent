-- Client business adaptation fields for grounded RAG behavior and brand voice.

ALTER TABLE public.bot_configs
  ADD COLUMN IF NOT EXISTS quick_replies jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS cta_button_label text,
  ADD COLUMN IF NOT EXISTS cta_button_url text,
  ADD COLUMN IF NOT EXISTS business_context text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS brand_voice text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS response_style text NOT NULL DEFAULT 'balanced',
  ADD COLUMN IF NOT EXISTS handoff_guidance text NOT NULL DEFAULT '';

ALTER TABLE public.bot_configs
  DROP CONSTRAINT IF EXISTS bot_configs_response_style_check;

ALTER TABLE public.bot_configs
  ADD CONSTRAINT bot_configs_response_style_check
  CHECK (response_style IN ('balanced', 'support', 'sales', 'education', 'compliance'));

COMMENT ON COLUMN public.bot_configs.business_context IS
  'Trusted client business brief used to adapt tone, routing, and non-document business context.';

COMMENT ON COLUMN public.bot_configs.brand_voice IS
  'Client-specific writing style and voice guidance for chat responses.';

COMMENT ON COLUMN public.bot_configs.response_style IS
  'Response mode used by chat-response to shape answer structure.';

COMMENT ON COLUMN public.bot_configs.handoff_guidance IS
  'Client-specific text or routing guidance for human handoff responses.';
