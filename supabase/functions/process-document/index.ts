import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { corsHeaders } from "../_shared/cors.ts"

// Simple chunking function (approx 1000 chars)
function splitText(text: string, chunkSize = 1000, overlap = 200) {
    const chunks = []
    for (let i = 0; i < text.length; i += (chunkSize - overlap)) {
        chunks.push(text.slice(i, i + chunkSize))
    }
    return chunks
}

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

        const { document_id } = await req.json()

        // 1. Fetch Document Metadata
        const { data: doc } = await supabaseClient
            .from('documents')
            .select('*')
            .eq('id', document_id)
            .single()

        if (!doc) throw new Error('Document not found')

        // 2. Download File
        const { data: fileData, error: downloadError } = await supabaseClient.storage
            .from('bot-documents')
            .download(doc.file_path)

        if (downloadError) throw downloadError

        // 3. Extract Text (MVP: Text/MD support. PDF needs external service or heavier parsing)
        const textContent = await fileData.text() // Works for .txt, .md, .csv
        // TODO: Add PDF parsing logic here (pdfjs-dist)

        // 4. Create Chunks
        const chunks = splitText(textContent)

        // 5. Generate Embeddings (OpenAI)
        const openAIKey = Deno.env.get('OPENAI_API_KEY')

        for (const chunk of chunks) {
            // Small cleanup
            const cleanChunk = chunk.replace(/\n/g, ' ').trim()
            if (cleanChunk.length < 10) continue

            const embeddingResponse = await fetch('https://api.openai.com/v1/embeddings', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${openAIKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'text-embedding-3-small',
                    input: cleanChunk
                })
            })

            const embeddingData = await embeddingResponse.json()
            const embedding = embeddingData.data[0].embedding

            // 6. Save to pgvector
            await supabaseClient.from('embeddings').insert({
                document_id: document_id,
                content: cleanChunk,
                embedding: embedding
            })
        }

        // 7. Update Status
        await supabaseClient
            .from('documents')
            .update({ status: 'ready' })
            .eq('id', document_id)

        return new Response(
            JSON.stringify({ message: 'Processing complete', chunks: chunks.length }),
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
