import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ChunkItem {
  id: string;
  document_id: string;
  content: string;
  created_at?: string;
}

export interface DocumentVectorStats {
  documentId: string;
  chunkCount: number;
}

// Fetch real vector counts for a list of document IDs from Supabase embeddings table
export function useDocumentVectorStats(documentIds: string[]) {
  return useQuery({
    queryKey: ['document-vector-stats', documentIds.sort().join(',')],
    queryFn: async (): Promise<Record<string, number>> => {
      if (documentIds.length === 0) return {};

      const { data, error } = await supabase
        .from('embeddings')
        .select('id, document_id')
        .in('document_id', documentIds);

      if (error) {
        console.error('[useDocumentVectorStats] Failed to fetch embeddings stats:', error);
        return {};
      }

      const counts: Record<string, number> = {};
      documentIds.forEach((id) => {
        counts[id] = 0;
      });

      (data || []).forEach((row: { id: string; document_id: string }) => {
        if (row.document_id) {
          counts[row.document_id] = (counts[row.document_id] || 0) + 1;
        }
      });

      return counts;
    },
    enabled: documentIds.length > 0,
    staleTime: 10000,
  });
}

// Fetch real raw stored chunks for a specific document ID
export function useDocumentChunks(documentId: string | null) {
  return useQuery({
    queryKey: ['document-chunks', documentId],
    queryFn: async (): Promise<ChunkItem[]> => {
      if (!documentId) return [];

      const { data, error } = await supabase
        .from('embeddings')
        .select('id, document_id, content')
        .eq('document_id', documentId);

      if (error) {
        console.error('[useDocumentChunks] Failed to fetch document chunks:', error);
        throw error;
      }

      return (data || []) as ChunkItem[];
    },
    enabled: !!documentId,
  });
}

// Trigger process-document Edge Function to re-index / generate embeddings for a document
export function useReindexDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (documentId: string) => {
      const { data, error } = await supabase.functions.invoke('process-document', {
        body: { document_id: documentId },
      });

      if (error) {
        throw new Error(error.message || 'Failed to trigger document indexing');
      }

      return data;
    },
    onSuccess: (_, documentId) => {
      toast({
        title: 'Indexing Triggered',
        description: 'Document processing and embedding generation started in background.',
      });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['document-vector-stats'] });
      queryClient.invalidateQueries({ queryKey: ['document-chunks', documentId] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Indexing Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
}
