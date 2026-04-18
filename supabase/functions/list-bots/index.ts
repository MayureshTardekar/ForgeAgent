import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { requireSessionUser } from "../_shared/edge-auth.ts"
import { getCorsHeaders } from "../_shared/cors.ts"
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts"

serve(async (req) => {
    const cors = getCorsHeaders(req);

    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: cors })
    }

    try {
        const auth = await requireSessionUser(req, cors)
        if (!auth.ok) return auth.response
        const supabaseClient = auth.client
        const user = auth.user

        const { data: bots, error } = await supabaseClient
            .from('bots')
            .select(`*, bot_configs (*)`)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })

        if (error) throw error

        return new Response(
            JSON.stringify(bots),
            { headers: { ...cors, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        const { message, status } = sanitizeError(error, "list-bots")
        return errorResponse(message, status, cors)
    }
})
