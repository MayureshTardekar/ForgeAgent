import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0"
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

        // Get Lovable AI API key
        const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')
        if (!LOVABLE_API_KEY) {
            throw new Error('LOVABLE_API_KEY is not configured')
        }

        // 1. Generate Embedding for Query using Lovable AI Gateway
        const embeddingResponse = await fetch('https://ai.gateway.lovable.dev/v1/embeddings', {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${LOVABLE_API_KEY}`, 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({ 
                model: 'text-embedding-3-small', 
                input: query 
            })
        })

        if (!embeddingResponse.ok) {
            const errorText = await embeddingResponse.text()
            console.error('Embedding API error:', embeddingResponse.status, errorText)
            
            if (embeddingResponse.status === 429) {
                return new Response(
                    JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 429 }
                )
            }
            if (embeddingResponse.status === 402) {
                return new Response(
                    JSON.stringify({ error: 'AI credits exhausted. Please add funds to your workspace.' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 402 }
                )
            }
            throw new Error(`Embedding API error: ${embeddingResponse.status}`)
        }

        const embeddingData = await embeddingResponse.json()
        const queryEmbedding = embeddingData.data[0].embedding

        // 2. Retrieve Context (Vector Search)
        const { data: chunks, error: matchError } = await supabaseClient.rpc('match_documents', {
            bot_id_param: bot_id,
            query_embedding: queryEmbedding,
            match_threshold: 0.5,
            match_count: 5
        })

        if (matchError) {
            console.error('Vector search error:', matchError)
        }

        const contextText = chunks?.map((c: { content: string }) => c.content).join('\n---\n') || ''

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
${contextText || 'No documents available yet.'}
`

        // 4. Generate Answer using Lovable AI Gateway
        const chatResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: { 
                'Authorization': `Bearer ${LOVABLE_API_KEY}`, 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify({
                model: 'google/gemini-3-flash-preview',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: query }
                ]
            })
        })

        if (!chatResponse.ok) {
            const errorText = await chatResponse.text()
            console.error('Chat API error:', chatResponse.status, errorText)
            
            if (chatResponse.status === 429) {
                return new Response(
                    JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 429 }
                )
            }
            if (chatResponse.status === 402) {
                return new Response(
                    JSON.stringify({ error: 'AI credits exhausted. Please add funds to your workspace.' }),
                    { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 402 }
                )
            }
            throw new Error(`Chat API error: ${chatResponse.status}`)
        }

        const chatData = await chatResponse.json()
        const answer = chatData.choices[0].message.content

        // 5. Save History
        let convId = conversation_id
        if (!convId) {
            const { data: conv } = await supabaseClient.from('conversations')
                .insert({ bot_id }).select().single()
            convId = conv?.id
        }

        if (convId) {
            await supabaseClient.from('messages').insert([
                { conversation_id: convId, role: 'user', content: query },
                { conversation_id: convId, role: 'assistant', content: answer }
            ])
        }

        return new Response(
            JSON.stringify({ answer, conversation_id: convId }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
        )

    } catch (error) {
        console.error('Chat response error:', error)
        const message = error instanceof Error ? error.message : 'Unknown error'
        return new Response(
            JSON.stringify({ error: message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
        )
    }
})
