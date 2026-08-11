import { supabase } from '@/integrations/supabase/client';
import { randomUUID } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface Document {
    id: string;
    bot_id: string;
    filename: string;
    file_path: string;
    status: 'pending' | 'processing' | 'ready' | 'failed';
    created_at: string;
}

// Fetch documents for a specific bot
export function useDocuments(botId: string | undefined) {
    return useQuery({
        queryKey: ['documents', botId],
        queryFn: async () => {
            if (!botId) return [];

            const { data, error } = await supabase
                .from('documents')
                .select('*')
                .eq('bot_id', botId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            const docs = data as Document[];

            // Auto-reset documents stuck in "processing" for >5 min
            // (edge function was killed by Supabase timeout before it could set "failed")
            const STUCK_MS = 5 * 60 * 1000;
            // Also reset "pending" docs stuck for >2 min (invoke never fired or function crashed immediately)
            const PENDING_STUCK_MS = 2 * 60 * 1000;
            const stuckIds = docs
                .filter(d =>
                    (d.status === 'processing' && Date.now() - new Date(d.created_at).getTime() > STUCK_MS) ||
                    (d.status === 'pending' && Date.now() - new Date(d.created_at).getTime() > PENDING_STUCK_MS)
                )
                .map(d => d.id);

            if (stuckIds.length > 0) {
                await Promise.all(stuckIds.map(id =>
                    supabase.from('documents').update({ status: 'failed' }).eq('id', id)
                ));
                return docs.map(d => stuckIds.includes(d.id) ? { ...d, status: 'failed' as const } : d);
            }

            return docs;
        },
        enabled: !!botId,
        // Auto-refetch every 3s while any document is pending or processing
        refetchInterval: (query) => {
            const docs = query.state.data as Document[] | undefined;
            if (!docs) return false;
            return docs.some(d => d.status === 'pending' || d.status === 'processing') ? 3000 : false;
        },
    });
}

// Upload a document
export function useUploadDocument() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ botId, file }: { botId: string; file: File }) => {
            const MAX_FILE_SIZE_MB = 10;
            const MAX_DOCS_PER_BOT = 10;

            if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
                throw new Error(`File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`);
            }

            const { count } = await supabase
                .from('documents')
                .select('*', { count: 'exact', head: true })
                .eq('bot_id', botId)
                .neq('status', 'failed');

            if ((count ?? 0) >= MAX_DOCS_PER_BOT) {
                throw new Error(`Document limit reached. Maximum ${MAX_DOCS_PER_BOT} documents per bot.`);
            }

            // Upload file to storage (path: {user_id}/{bot_id}/{uuid}.{ext})
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (!currentUser) throw new Error('Not authenticated');
            const fileExt = file.name.split('.').pop();
            const filePath = `${currentUser.id}/${botId}/${randomUUID()}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('bot-documents')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            // Create document record
            const { data, error: dbError } = await supabase
                .from('documents')
                .insert({
                    bot_id: botId,
                    filename: file.name,
                    file_path: filePath,
                    status: 'pending',
                })
                .select()
                .single();

            if (dbError) throw dbError;

            // Fire-and-forget via direct fetch (bypasses supabase.functions.invoke issues)
            const { data: { session } } = await supabase.auth.getSession();
            const baseUrl = (supabase as any).supabaseUrl as string;
            const apiKey = (supabase as any).supabaseKey as string;

            fetch(`${baseUrl}/functions/v1/process-document`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                    'apikey': apiKey,
                },
                body: JSON.stringify({ document_id: data.id }),
            }).then(async (res) => {
                if (!res.ok) {
                    const body = await res.json().catch(() => ({}));
                    console.error('[useDocuments] process-document error:', res.status, body);
                    toast.error(`Processing failed: ${(body as any)?.error || res.statusText}`);
                }
            }).catch((err) => {
                console.error('[useDocuments] process-document network error:', err);
                toast.error(`Processing error: ${err.message}`);
            });

            return data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['documents', variables.botId] });
            toast.success('Document uploaded! Processing in background...');
        },
        onError: (error: Error) => {
            toast.error(`Upload failed: ${error.message}`);
        },
    });
}

// Scrape a URL and auto-train the bot
export function useScrapeUrl() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ botId, url, crawlSubpages = true }: { botId: string; url: string; crawlSubpages?: boolean }) => {
            const { data: { session } } = await supabase.auth.getSession();
            const baseUrl = (supabase as any).supabaseUrl as string;
            const apiKey = (supabase as any).supabaseKey as string;

            const res = await fetch(`${baseUrl}/functions/v1/scrape-url`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                    'apikey': apiKey,
                },
                body: JSON.stringify({ bot_id: botId, url, crawl_subpages: crawlSubpages }),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error((body as any)?.error || `Failed to scrape URL (HTTP ${res.status})`);
            }

            return res.json();
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['documents', variables.botId] });
            toast.success('URL scraped and processed!');
        },
        onError: (error: Error) => {
            toast.error(`URL scraping failed: ${error.message}`);
        },
    });
}

// Delete a document
export function useDeleteDocument() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ documentId, filePath, botId }: { documentId: string; filePath: string; botId: string }) => {
            // Delete from storage
            const { error: storageError } = await supabase.storage
                .from('bot-documents')
                .remove([filePath]);

            if (storageError) throw storageError;

            // Delete from database
            const { error: dbError } = await supabase
                .from('documents')
                .delete()
                .eq('id', documentId);

            if (dbError) throw dbError;

            return { botId };
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['documents', data.botId] });
            toast.success('Document deleted');
        },
        onError: (error: Error) => {
            toast.error(`Delete failed: ${error.message}`);
        },
    });
}
