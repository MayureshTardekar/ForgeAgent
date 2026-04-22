-- Phase 3: AI Actions + Knowledge Gap Detection
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)

-- 1. Bot Actions table (for AI tool calling)
CREATE TABLE IF NOT EXISTS bot_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bot_id UUID NOT NULL REFERENCES bots(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    api_url TEXT NOT NULL,
    method TEXT NOT NULL DEFAULT 'GET',
    headers JSONB DEFAULT '{}',
    params_schema JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS for bot_actions
ALTER TABLE bot_actions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their bot actions" ON bot_actions;
CREATE POLICY "Users can manage their bot actions"
    ON bot_actions FOR ALL
    USING (bot_id IN (SELECT id FROM bots WHERE user_id = auth.uid()))
    WITH CHECK (bot_id IN (SELECT id FROM bots WHERE user_id = auth.uid()));

-- 2. Add confidence tracking to messages (for knowledge gap detection)
ALTER TABLE messages ADD COLUMN IF NOT EXISTS confidence TEXT DEFAULT NULL;
-- Values: 'high', 'low', 'unanswered'

-- 3. Index for fast knowledge gap queries
CREATE INDEX IF NOT EXISTS idx_messages_confidence ON messages(conversation_id, confidence) WHERE confidence IS NOT NULL;
