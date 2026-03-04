-- Add instructions field to bot_configs for topic-scoping and custom bot behavior
ALTER TABLE public.bot_configs
ADD COLUMN IF NOT EXISTS instructions text DEFAULT '';
