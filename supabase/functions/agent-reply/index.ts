import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

serve(async (req) => {
    const cors = getCorsHeaders(req);

    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: cors });
    }

    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

        // Auth: validate the dashboard user's JWT
        const supabaseClient = createClient(supabaseUrl, anonKey, {
            global: { headers: { Authorization: req.headers.get("Authorization")! } },
        });
        const supabaseAdmin = createClient(supabaseUrl, serviceKey);

        const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
        if (authError || !user) {
            return errorResponse("Authentication required", 401, cors);
        }

        const { conversation_id, message } = await req.json();

        if (!conversation_id || !UUID_REGEX.test(conversation_id)) {
            return errorResponse("Invalid conversation_id", 400, cors);
        }

        if (!message || typeof message !== "string" || message.trim().length === 0) {
            return errorResponse("Message is required", 400, cors);
        }

        // Verify ownership: conversation → bot → user_id
        const { data: conv, error: convError } = await supabaseAdmin
            .from("conversations")
            .select("id, bot_id, bots!inner(user_id)")
            .eq("id", conversation_id)
            .single();

        if (convError || !conv) {
            return errorResponse("Conversation not found", 404, cors);
        }

        if ((conv as any).bots?.user_id !== user.id) {
            return errorResponse("Access denied", 403, cors);
        }

        // Insert the agent's message
        const { data: msg, error: msgError } = await supabaseAdmin
            .from("messages")
            .insert({
                conversation_id,
                role: "assistant",
                content: message.trim(),
                confidence: "high",
            })
            .select("id, created_at")
            .single();

        if (msgError) {
            console.error("[agent-reply] Failed to insert message:", msgError);
            return errorResponse("Failed to send message", 500, cors);
        }

        // Auto-update handoff status to in_progress if still pending
        const { error: handoffError } = await supabaseAdmin
            .from("human_handoffs")
            .update({ status: "in_progress" })
            .eq("conversation_id", conversation_id)
            .eq("status", "pending");

        if (handoffError) {
            console.warn("[agent-reply] Failed to update handoff status:", handoffError.message);
        }

        console.log(`[agent-reply] Agent ${user.id} replied to conversation ${conversation_id}`);

        return new Response(
            JSON.stringify({ message_id: msg.id, created_at: msg.created_at }),
            { headers: { ...cors, "Content-Type": "application/json" }, status: 200 }
        );
    } catch (error) {
        const { message: errMsg, status } = sanitizeError(error, "agent-reply");
        return errorResponse(errMsg, status, cors);
    }
});
