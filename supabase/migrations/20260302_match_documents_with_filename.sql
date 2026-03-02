-- Drop old function first (return type changed — Postgres requires DROP)
DROP FUNCTION IF EXISTS public.match_documents(uuid, vector, float, int);

-- Recreate with document_id + filename for source citations
CREATE OR REPLACE FUNCTION public.match_documents(
  bot_id_param uuid,
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
RETURNS TABLE (
  id uuid,
  content text,
  similarity float,
  document_id uuid,
  filename text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  RETURN QUERY
  SELECT
    e.id,
    e.content,
    (1 - (e.embedding <=> query_embedding))::float AS similarity,
    e.document_id,
    d.filename
  FROM public.embeddings e
  JOIN public.documents d ON d.id = e.document_id
  WHERE d.bot_id = bot_id_param
    AND 1 - (e.embedding <=> query_embedding) > match_threshold
  ORDER BY e.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
