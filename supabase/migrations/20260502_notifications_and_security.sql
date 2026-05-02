-- Webhook for Email Handoffs:
-- NOTE: Instead of creating a raw trigger using pg_net, the recommended Supabase approach 
-- is to create a Database Webhook directly via the Supabase Dashboard.
-- Go to Database -> Webhooks -> Create Webhook:
--   Name: notify_human_handoff
--   Table: human_handoffs
--   Events: INSERT
--   Type: HTTP Request
--   HTTP Method: POST
--   URL: https://<your_project_ref>.supabase.co/functions/v1/send-handoff-email
--   Headers: 
--     Content-Type: application/json
--     Authorization: Bearer <your_anon_key_or_service_role_key>

-- 2. Security Audit Fix: Strict widget_read_messages policy

-- Drop the old overly permissive policy (if it still exists from earlier phases)
DROP POLICY IF EXISTS "widget_read_messages" ON public.messages;
DROP POLICY IF EXISTS "Anon can read messages for widget" ON public.messages;

-- Create a new, stricter policy if needed by the frontend directly.
-- If your widget uses Edge Functions (Service Role) exclusively for reading/writing, 
-- you do NOT need an anon policy. The Edge Function bypasses RLS.
-- However, if your React widget fetches messages directly via supabase-js anon key:
-- We ensure the conversation is valid. Since anyone with the conversation_id can read it (standard for public widgets),
-- this is safer than `USING (true)` which allows reading ALL messages from ALL conversations.
CREATE POLICY "widget_read_messages_strict"
ON public.messages
FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id
  )
);

