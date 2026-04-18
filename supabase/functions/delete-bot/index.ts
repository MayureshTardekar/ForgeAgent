import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { requireSessionUser } from "../_shared/edge-auth.ts"
import { getCorsHeaders } from "../_shared/cors.ts"
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
