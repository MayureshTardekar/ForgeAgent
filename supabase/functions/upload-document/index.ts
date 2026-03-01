import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { getCorsHeaders } from "../_shared/cors.ts"
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_MIME_TYPES = [
    "application/pdf",
    "text/plain",
    "text/markdown",
    "text/csv",
];
const ALLOWED_EXTENSIONS = ["pdf", "txt", "md", "csv"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILENAME_LENGTH = 255;

serve(async (req) => {
    const cors = getCorsHeaders(req);

    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: cors })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        const { data: { user } } = await supabaseClient.auth.getUser()
        if (!user) {
            return errorResponse("Authentication required", 401, cors)
        }

        const formData = await req.formData()
        const file = formData.get('file') as File
        const botId = formData.get('botId') as string

        if (!file || !botId) {
            return errorResponse("Missing file or botId", 400, cors)
        }

        // Validate botId
        if (!UUID_REGEX.test(botId)) {
            return errorResponse("Invalid bot ID format", 400, cors)
        }

        // Verify bot belongs to authenticated user
        const { data: botOwner, error: botError } = await supabaseClient
            .from('bots')
            .select('id')
            .eq('id', botId)
            .eq('user_id', user.id)
            .single();

        if (botError || !botOwner) {
            return errorResponse("Bot not found or access denied", 403, cors)
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
            return errorResponse("File too large (max 10MB)", 400, cors)
        }

        // Validate file extension
        const fileExt = file.name.split('.').pop()?.toLowerCase() ?? '';
        if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
            return errorResponse("Invalid file type. Allowed: PDF, TXT, MD, CSV", 400, cors)
        }

        // Validate filename length and sanitize
        if (file.name.length > MAX_FILENAME_LENGTH) {
            return errorResponse("Filename too long", 400, cors)
        }

        // Prevent path traversal
        if (file.name.includes('..') || file.name.includes('/') || file.name.includes('\\')) {
            return errorResponse("Invalid filename", 400, cors)
        }

        const filePath = `${user.id}/${botId}/${crypto.randomUUID()}.${fileExt}`

        const { error: uploadError } = await supabaseClient.storage
            .from('bot-documents')
            .upload(filePath, file, {
                contentType: file.type,
                upsert: false
            })

        if (uploadError) throw uploadError

        const { data: document, error: dbError } = await supabaseClient
            .from('documents')
            .insert({
                bot_id: botId,
                filename: file.name,
                file_path: filePath,
                status: 'pending'
            })
            .select()
            .single()

        if (dbError) throw dbError

        return new Response(
            JSON.stringify(document),
            { headers: { ...cors, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        const { message, status } = sanitizeError(error, "upload-document")
        return errorResponse(message, status, cors)
    }
})
