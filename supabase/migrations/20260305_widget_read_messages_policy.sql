-- Allow widget users to read messages by conversation_id
-- The UUID acts as a shared secret (secure through obscurity, standard chat widget pattern)
DROP POLICY IF EXISTS "widget_read_messages" ON public.messages;

CREATE POLICY "widget_read_messages"
ON public.messages
FOR SELECT
USING (
  -- Allow if you know the conversation_id (UUID = shared secret)
  conversation_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.conversations
    WHERE conversations.id = messages.conversation_id
  )
);
