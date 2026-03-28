-- Phase 3: Hybrid Search with Reciprocal Rank Fusion (RRF)

-- 1. Add fts_vector column to embeddings table
ALTER TABLE public.embeddings 
ADD COLUMN IF NOT EXISTS fts_vector tsvector 
GENERATED ALWAYS AS (to_tsvector('english', content)) STORED;

-- 2. Create the GIN index for fast full-text search
CREATE INDEX IF NOT EXISTS embeddings_fts_idx 
ON public.embeddings USING GIN (fts_vector);

-- 3. Create the Hybrid RAG Search RPC
CREATE OR REPLACE FUNCTION public.match_documents_hybrid(
  bot_id_param uuid,
  query_text text,
  query_embedding vector,
  match_threshold float,
  match_count int,
  full_text_weight float default 1.0,
  semantic_weight float default 1.0,
  rrf_k int default 50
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
  WITH semantic_search AS (
    SELECT 
      e.id,
      e.content,
      e.document_id,
      d.filename,
      1 - (e.embedding <=> query_embedding) AS semantic_sim,
      ROW_NUMBER() OVER (ORDER BY e.embedding <=> query_embedding) AS rank
    FROM public.embeddings e
    JOIN public.documents d ON d.id = e.document_id
    WHERE d.bot_id = bot_id_param
      AND 1 - (e.embedding <=> query_embedding) > match_threshold
    ORDER BY e.embedding <=> query_embedding
    LIMIT match_count * 2
  ),
  keyword_search AS (
    SELECT 
      e.id,
      e.content,
      e.document_id,
      d.filename,
      ts_rank(e.fts_vector, websearch_to_tsquery('english', query_text)) AS keyword_sim,
      ROW_NUMBER() OVER (ORDER BY ts_rank(e.fts_vector, websearch_to_tsquery('english', query_text)) DESC) AS rank
    FROM public.embeddings e
    JOIN public.documents d ON d.id = e.document_id
    WHERE d.bot_id = bot_id_param
      AND e.fts_vector @@ websearch_to_tsquery('english', query_text)
    ORDER BY keyword_sim DESC
    LIMIT match_count * 2
  ),
  results_fusion AS (
    SELECT
      COALESCE(s.id, k.id) AS result_id,
      COALESCE(s.content, k.content) AS content,
      COALESCE(s.document_id, k.document_id) AS document_id,
      COALESCE(s.filename, k.filename) AS filename,
      (
        (semantic_weight * COALESCE(1.0 / (s.rank + rrf_k), 0.0)) +
        (full_text_weight * COALESCE(1.0 / (k.rank + rrf_k), 0.0))
      )::float AS similarity
    FROM semantic_search s
    FULL OUTER JOIN keyword_search k ON s.id = k.id
  )
  SELECT 
    r.result_id AS id,
    r.content,
    r.similarity,
    r.document_id,
    r.filename
  FROM results_fusion r
  ORDER BY r.similarity DESC
  LIMIT match_count;
END;
$$;
