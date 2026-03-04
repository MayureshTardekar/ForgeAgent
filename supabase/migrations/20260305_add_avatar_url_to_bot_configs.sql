-- Add avatar_url to bot_configs for custom bot avatar
ALTER TABLE public.bot_configs
ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT NULL;
