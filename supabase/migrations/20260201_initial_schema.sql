-- ============================================================
-- Initial Schema: AgentForge Core Tables
-- This migration creates all foundational tables that
-- subsequent migrations depend on.
-- ============================================================

-- ─── 0. Required Extensions ─────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS vector;

-- ─── 1. profiles ─────────────────────────────────────────────
-- Mirrors auth.users. Auto-populated by trigger in later migration.
CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       text,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ─── 2. user_roles ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_roles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role       text DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- ─── 3. bots ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.bots (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name          text NOT NULL,
  template_type text NOT NULL DEFAULT 'custom',
  is_active     boolean DEFAULT true,
  created_at    timestamptz DEFAULT now()
);

-- ─── 4. bot_configs ──────────────────────────────────────────
-- One config row per bot (1:1 relationship)
CREATE TABLE IF NOT EXISTS public.bot_configs (
  bot_id          uuid PRIMARY KEY REFERENCES public.bots(id) ON DELETE CASCADE,
  welcome_message text,
  personality     text,
  primary_color   text DEFAULT '#6366f1',
  widget_theme    text NOT NULL DEFAULT 'classic'
);

-- ─── 5. documents ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.documents (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bot_id     uuid NOT NULL REFERENCES public.bots(id) ON DELETE CASCADE,
  filename   text NOT NULL,
  file_path  text NOT NULL,
  status     text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- ─── 6. embeddings ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.embeddings (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  content     text NOT NULL,
  embedding   vector(1536),
  metadata    jsonb
);

-- ─── 7. conversations ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.conversations (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bot_id     uuid NOT NULL REFERENCES public.bots(id) ON DELETE CASCADE,
  visitor_id text,
  started_at timestamptz DEFAULT now()
);

-- ─── 8. messages ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.messages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  role            text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content         text NOT NULL,
  created_at      timestamptz DEFAULT now()
);

-- ─── 9. human_handoffs ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.human_handoffs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  reason          text,
  status          text DEFAULT 'pending',
  created_at      timestamptz DEFAULT now()
);
