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

        const { bot_id, query, conversation_id } = await req.json()

        // 1. Generate Embedding for Query
        const openAIKey = Deno.env.get('OPENAI_API_KEY')
        const embeddingResponse = await fetch('https://api.openai.com/v1/embeddings', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${openAIKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: 'text-embedding-3-small', input: query })
        })
        const embeddingData = await embeddingResponse.json()
        const queryEmbedding = embeddingData.data[0].embedding

        // 2. Retrieve Context (Vector Search)
        const { data: chunks, error: matchError } = await supabaseClient.rpc('match_documents', {
            query_embedding: queryEmbedding,
            match_threshold: 0.5, // Similarity threshold
            match_count: 5 // Top 5 chunks
        })

        if (matchError) throw matchError

        const contextText = chunks.map((c: any) => c.content).join('\n---\n')

        // 3. Get Bot Personality
        const { data: botConfig } = await supabaseClient
            .from('bot_configs')
            .select('personality, welcome_message')
            .eq('bot_id', bot_id)
            .single()

        const systemPrompt = `You are a helpful AI assistant. 
    Personality: ${botConfig?.personality || 'professional'}.
    
    Use the following context to answer the user question. 
    If the answer is not in the context, politely say you don't know based on the documents.
    
    Context:
    ${contextText}
    `

        // 4. Generate Answer (GPT-4o-mini)
        const chatResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${openAIKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: query }
                ]
            })
        })

        const chatData = await chatResponse.json()
        const answer = chatData.choices[0].message.content

        // 5. Save History (Async - fire and forget for speed, or await for consistency)
        // Create convo if new
        let convId = conversation_id
        if (!convId) {
            const { data: conv } = await supabaseClient.from('conversations')
                .insert({ bot_id }).select().single()
            convId = conv.id
        }

        await supabaseClient.from('messages').insert([
            { conversation_id: convId, role: 'user', content: query },
            { conversation_id: convId, role: 'assistant', content: answer }
        ])

        return new Response(
            JSON.stringify({ answer, conversation_id: convId }),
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
