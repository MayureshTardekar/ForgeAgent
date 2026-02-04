import { supabase } from '@/integrations/supabase/client';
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
            return data as Document[];
        },
        enabled: !!botId,
    });
}

// Upload a document
export function useUploadDocument() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ botId, file }: { botId: string; file: File }) => {
            // Upload file to storage
            const fileExt = file.name.split('.').pop();
            const filePath = `${botId}/${crypto.randomUUID()}.${fileExt}`;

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

            // Trigger processing (RAG)
            const { error: processError } = await supabase.functions.invoke('process-document', {
                body: { document_id: data.id },
            });

            if (processError) {
                // If processing fails, we update status to failed but don't throw mutation error
                // so the user sees the file but knows it failed processing
                await supabase
                    .from('documents')
                    .update({ status: 'failed' })
                    .eq('id', data.id);

                toast.error('Upload succeeded but processing failed. Please try again.');
            } else {
                // Optimistically update status to processing
                await supabase
                    .from('documents')
                    .update({ status: 'processing' })
                    .eq('id', data.id);
            }

            return data;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['documents', variables.botId] });
            toast.success('Document uploaded successfully!');
        },
        onError: (error: Error) => {
            toast.error(`Upload failed: ${error.message}`);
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
