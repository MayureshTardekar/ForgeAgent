import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { corsHeaders } from "../_shared/cors.ts"
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts"

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_NAME_LENGTH = 100;
const ALLOWED_TEMPLATES = ["customer_support", "knowledge_base", "sales", "onboarding", "general"];
const ALLOWED_PERSONALITIES = ["professional", "friendly", "casual", "formal"];

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        const { data: { user } } = await supabaseClient.auth.getUser()
        if (!user) {
            return errorResponse("Authentication required", 401, corsHeaders)
        }

        const { name, template_type, personality } = await req.json()

        // Input validation
        if (!name || typeof name !== "string" || name.trim().length === 0) {
            return errorResponse("Bot name is required", 400, corsHeaders)
        }
        if (name.length > MAX_NAME_LENGTH) {
            return errorResponse(`Bot name too long (max ${MAX_NAME_LENGTH} characters)`, 400, corsHeaders)
        }
        if (!template_type || typeof template_type !== "string") {
            return errorResponse("Template type is required", 400, corsHeaders)
        }
        if (!ALLOWED_TEMPLATES.includes(template_type)) {
            return errorResponse("Invalid template type", 400, corsHeaders)
        }
        if (personality && !ALLOWED_PERSONALITIES.includes(personality)) {
            return errorResponse("Invalid personality type", 400, corsHeaders)
        }

        const sanitizedName = name.trim();

        const { data: bot, error: botError } = await supabaseClient
            .from('bots')
            .insert({
                user_id: user.id,
                name: sanitizedName,
                template_type,
                is_active: true
            })
            .select()
            .single()

        if (botError) throw botError

        const { error: configError } = await supabaseClient
            .from('bot_configs')
            .insert({
                bot_id: bot.id,
                welcome_message: `Hello! I am your ${template_type} assistant. How can I help?`,
                personality: personality || 'professional',
                primary_color: '#2563eb'
            })

        if (configError) throw configError

        return new Response(
            JSON.stringify(bot),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        const { message, status } = sanitizeError(error, "create-bot")
        return errorResponse(message, status, corsHeaders)
    }
})
