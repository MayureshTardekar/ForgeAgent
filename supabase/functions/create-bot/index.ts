import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { corsHeaders } from "../_shared/cors.ts"

serve(async (req) => {
    // Handle CORS
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 1. Create Supabase Client
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_ANON_KEY') ?? '',
            { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
        )

        // 2. Get User from Auth Header
        const {
            data: { user },
        } = await supabaseClient.auth.getUser()

        if (!user) {
            throw new Error('Unauthorized')
        }

        // 3. Parse Body
        const { name, template_type, personality } = await req.json()

        // 4. Insert Bot
        const { data: bot, error: botError } = await supabaseClient
            .from('bots')
            .insert({
                user_id: user.id,
                name,
                template_type,
                is_active: true
            })
            .select()
            .single()

        if (botError) throw botError

        // 5. Insert Default Config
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
        const message = error instanceof Error ? error.message : 'Unknown error'
        return new Response(
            JSON.stringify({ error: message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
    }
})
