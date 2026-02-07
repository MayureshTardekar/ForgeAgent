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

        // Validate incoming request parameters
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        if (!bot_id || !uuidRegex.test(bot_id)) {
            throw new Error('Invalid bot_id format')
        }
        if (!query || typeof query !== 'string' || query.trim().length === 0) {
            throw new Error('Query is required')
        }
        if (query.length > 5000) {
            throw new Error('Query too long (max 5000 chars)')
        }
        if (conversation_id && !uuidRegex.test(conversation_id)) {
            throw new Error('Invalid conversation_id format')
        }

        // Enforce domain whitelist checks
        const origin = req.headers.get('Origin')
        // Only check if Origin exists (browsers send it for CORS requests)
        if (origin) {
            const { data: allowedDomains, error: domainError } = await supabaseClient
                .from('bot_allowed_domains')
                .select('domain')
                .eq('bot_id', bot_id)

            // If table doesn't exist or error, we might default to allow or log error. 
            // Assuming table exists. If no rows, it implies public or no restriction? 
            // Usually if logic is "whitelist", empty list means NO access, OR it means proper configuration hasn't been set.
            // Let's assume if any domain is set, we enforce it. If NONE are set, maybe we allow all (default public)?
            // The prompt says: "If whitelist exists AND origin not in list -> Return 403"

            if (!domainError && allowedDomains && allowedDomains.length > 0) {
                const isAllowed = allowedDomains.some((d: { domain: string }) =>
                    d.domain === '*' || origin === d.domain || origin.endsWith(d.domain)
                )

                if (!isAllowed) {
                    console.error(`Domain blocked: ${origin} for bot ${bot_id}`)
                    return new Response(
                        JSON.stringify({ error: 'Domain not allowed' }),
                        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
                    )
                }
            }
        }

        // Get AI API key
        const AI_API_KEY = Deno.env.get('LOVABLE_API_KEY')
        if (!AI_API_KEY) {
            throw new Error('AI API key is not configured')
        }

        // ... (Embedding Generation) ...

        // Generate vector embedding for the search query
        const embeddingResponse = await fetch('https://ai.gateway.lovable.dev/v1/embeddings', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${AI_API_KEY}`,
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

        if (!embeddingData.data?.[0]?.embedding) {
            console.error('Invalid embedding response:', JSON.stringify(embeddingData))
            throw new Error('Failed to generate embedding for query')
        }
        const queryEmbedding = embeddingData.data[0].embedding

        // Perform vector similarity search to find relevant context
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

        // Fetch bot configuration and personality settings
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

        // Generate AI response using the retrieved context
        const chatResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${AI_API_KEY}`,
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

        // Persist conversation history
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
