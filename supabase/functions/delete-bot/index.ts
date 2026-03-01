import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { getCorsHeaders } from "../_shared/cors.ts"
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

        const { id } = await req.json()

        if (!id || !UUID_REGEX.test(id)) {
            return errorResponse("Invalid bot ID format", 400, cors)
        }

        const { error } = await supabaseClient
            .from('bots')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id)

        if (error) throw error

        return new Response(
            JSON.stringify({ message: 'Bot deleted' }),
            { headers: { ...cors, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        const { message, status } = sanitizeError(error, "delete-bot")
        return errorResponse(message, status, cors)
    }
})
