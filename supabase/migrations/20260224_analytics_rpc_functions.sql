-- Analytics RPC Functions + Performance Indexes
-- Moves all analytics aggregations server-side to avoid full-table client fetches.

-- ─────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS conversations_bot_started_idx
  ON conversations(bot_id, started_at);

CREATE INDEX IF NOT EXISTS messages_conversation_idx
  ON messages(conversation_id);

CREATE INDEX IF NOT EXISTS documents_bot_status_idx
  ON documents(bot_id, status);


-- ─────────────────────────────────────────────
-- RPC 1: get_analytics_overview
-- Returns totalConversations, totalMessages, pendingHandoffs, providerBreakdown
-- ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION get_analytics_overview(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_convs     bigint := 0;
  v_total_msgs      bigint := 0;
  v_pending_handoffs bigint := 0;
  v_provider_breakdown jsonb := '[]'::jsonb;
BEGIN
  -- Total conversations owned by this user
  SELECT COUNT(*)
  INTO v_total_convs
  FROM conversations c
  JOIN bots b ON b.id = c.bot_id
  WHERE b.user_id = p_user_id;

  -- Total messages across this user's conversations
  SELECT COUNT(*)
  INTO v_total_msgs
  FROM messages m
  JOIN conversations c ON c.id = m.conversation_id
  JOIN bots b ON b.id = c.bot_id
  WHERE b.user_id = p_user_id;

  -- Pending human handoffs scoped to this user
  SELECT COUNT(*)
  INTO v_pending_handoffs
  FROM human_handoffs h
  JOIN conversations c ON c.id = h.conversation_id
  JOIN bots b ON b.id = c.bot_id
  WHERE b.user_id = p_user_id
    AND h.status = 'pending';

  -- Provider breakdown from usage_logs
  SELECT COALESCE(jsonb_agg(row), '[]'::jsonb)
  INTO v_provider_breakdown
  FROM (
    SELECT jsonb_build_object('provider', provider_used, 'count', COUNT(*)) AS row
    FROM usage_logs
    WHERE user_id = p_user_id
      AND request_type = 'chat'
      AND provider_used IS NOT NULL
    GROUP BY provider_used
    ORDER BY COUNT(*) DESC
  ) sub;

  RETURN jsonb_build_object(
    'totalConversations',  v_total_convs,
    'totalMessages',       v_total_msgs,
    'pendingHandoffs',     v_pending_handoffs,
    'providerBreakdown',   v_provider_breakdown
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_analytics_overview(uuid) TO authenticated;


-- ─────────────────────────────────────────────
-- RPC 2: get_conversations_by_day
-- Returns 7 rows (one per day) with date + conversation count
-- ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION get_conversations_by_day(p_user_id uuid)
RETURNS TABLE (date text, count bigint)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    gs.day::date::text                   AS date,
    COUNT(c.id)                          AS count
  FROM generate_series(
    CURRENT_DATE - INTERVAL '6 days',
    CURRENT_DATE,
    INTERVAL '1 day'
  ) AS gs(day)
  LEFT JOIN conversations c
    ON c.bot_id IN (SELECT id FROM bots WHERE user_id = p_user_id)
    AND c.started_at::date = gs.day::date
  GROUP BY gs.day
  ORDER BY gs.day;
$$;

GRANT EXECUTE ON FUNCTION get_conversations_by_day(uuid) TO authenticated;


-- ─────────────────────────────────────────────
-- RPC 3: get_bot_stats
-- Returns messagesByBot (top 5), topBots (top 5), documentStats (all bots)
-- ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION get_bot_stats(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_messages_by_bot  jsonb := '[]'::jsonb;
  v_top_bots         jsonb := '[]'::jsonb;
  v_document_stats   jsonb := '[]'::jsonb;
BEGIN
  -- Top 5 bots by total message count
  SELECT COALESCE(jsonb_agg(row), '[]'::jsonb)
  INTO v_messages_by_bot
  FROM (
    SELECT jsonb_build_object(
      'botName', b.name,
      'messages', COUNT(m.id)
    ) AS row
    FROM bots b
    LEFT JOIN conversations c ON c.bot_id = b.id
    LEFT JOIN messages m ON m.conversation_id = c.id
    WHERE b.user_id = p_user_id
    GROUP BY b.id, b.name
    ORDER BY COUNT(m.id) DESC
    LIMIT 5
  ) sub;

  -- Top 5 bots by conversation count
  SELECT COALESCE(jsonb_agg(row), '[]'::jsonb)
  INTO v_top_bots
  FROM (
    SELECT jsonb_build_object(
      'name', b.name,
      'conversations', COUNT(c.id)
    ) AS row
    FROM bots b
    LEFT JOIN conversations c ON c.bot_id = b.id
    WHERE b.user_id = p_user_id
    GROUP BY b.id, b.name
    ORDER BY COUNT(c.id) DESC
    LIMIT 5
  ) sub;

  -- Document stats per bot (uses 'ready' — the correct status value)
  SELECT COALESCE(jsonb_agg(row), '[]'::jsonb)
  INTO v_document_stats
  FROM (
    SELECT jsonb_build_object(
      'botName',   b.name,
      'totalDocs', COUNT(d.id),
      'processed', COUNT(d.id) FILTER (WHERE d.status = 'ready')
    ) AS row
    FROM bots b
    LEFT JOIN documents d ON d.bot_id = b.id
    WHERE b.user_id = p_user_id
    GROUP BY b.id, b.name
    HAVING COUNT(d.id) > 0
    ORDER BY COUNT(d.id) DESC
  ) sub;

  RETURN jsonb_build_object(
    'messagesByBot',  v_messages_by_bot,
    'topBots',        v_top_bots,
    'documentStats',  v_document_stats
  );
END;
$$;

GRANT EXECUTE ON FUNCTION get_bot_stats(uuid) TO authenticated;
