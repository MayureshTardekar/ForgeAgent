-- PostgREST can reject UPDATEs when RLS UPDATE policy lacks an explicit WITH CHECK
-- (e.g. "Take over" on human_handoffs). Mirror USING in WITH CHECK for the same row scope.

DROP POLICY IF EXISTS "Users can update handoffs for own bots" ON public.human_handoffs;

CREATE POLICY "Users can update handoffs for own bots"
  ON public.human_handoffs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations
      JOIN public.bots ON bots.id = conversations.bot_id
      WHERE conversations.id = human_handoffs.conversation_id
      AND bots.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.conversations
      JOIN public.bots ON bots.id = conversations.bot_id
      WHERE conversations.id = human_handoffs.conversation_id
      AND bots.user_id = auth.uid()
    )
  );
