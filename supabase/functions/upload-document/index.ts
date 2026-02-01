import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { corsHeaders } from "../_shared/cors.ts"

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
        if (!user) throw new Error('Unauthorized')

        // 1. Process FormData
        const formData = await req.formData()
        const file = formData.get('file') as File
        const botId = formData.get('botId') as string

        if (!file || !botId) throw new Error('Missing file or botId')

        // 2. Upload to Storage
        const fileExt = file.name.split('.').pop()
        const filePath = `${user.id}/${botId}/${crypto.randomUUID()}.${fileExt}`

        const { error: uploadError } = await supabaseClient.storage
            .from('bot-documents')
            .upload(filePath, file, {
                contentType: file.type,
                upsert: false
            })

        if (uploadError) throw uploadError

        // 3. Create DB Record
        const { data: document, error: dbError } = await supabaseClient
            .from('documents')
            .insert({
                bot_id: botId,
                filename: file.name,
                file_path: filePath,
                status: 'pending' // Ready for processing
            })
            .select()
            .single()

        if (dbError) throw dbError

        return new Response(
            JSON.stringify(document),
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
