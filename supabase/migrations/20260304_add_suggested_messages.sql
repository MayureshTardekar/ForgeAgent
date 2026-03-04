-- Add suggested_messages to bot_configs for quick reply pills in widget
ALTER TABLE public.bot_configs
ADD COLUMN IF NOT EXISTS suggested_messages text[] DEFAULT '{}';
