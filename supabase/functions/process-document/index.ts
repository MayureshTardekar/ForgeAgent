import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0"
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

        // Retrieve document metadata from database
        const { data: doc } = await supabaseClient
            .from('documents')
            .select('*')
            .eq('id', document_id)
            .single()

        if (!doc) throw new Error('Document not found')

        // Download file content from storage bucket
        const { data: fileData, error: downloadError } = await supabaseClient.storage
            .from('bot-documents')
            .download(doc.file_path)

        if (downloadError) throw downloadError

        let textContent = '';

        if (doc.file_path.endsWith('.pdf')) {
            // PDF Handling: Use AI to extract text
            const AI_API_KEY = Deno.env.get('LOVABLE_API_KEY')
            if (!AI_API_KEY) throw new Error('AI API key needed for PDF processing')

            const arrayBuffer = await fileData.arrayBuffer();
            const base64Pdf = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));

            const ocrResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${AI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'google/gemini-pro',
                    messages: [
                        {
                            role: 'user',
                            content: [
                                { type: "text", text: "Please extract all the text from this PDF key-value pairs or paragraphs. Return ONLY the raw text content without any markdown formatting or introduction." },
                                {
                                    type: "image_url",
                                    image_url: {
                                        url: `data:application/pdf;base64,${base64Pdf}`
                                    }
                                }
                            ]
                        }
                    ]
                })
            })

            if (!ocrResponse.ok) throw new Error('Failed to parse PDF via AI');

            const ocrData = await ocrResponse.json();
            textContent = ocrData.choices[0].message.content || '';
        } else {
            // Standard text file handling
            textContent = await fileData.text()
        }

        // Split text content into manageable chunks
        const chunks = splitText(textContent)

        // Generate embeddings for each text chunk
        const AI_API_KEY = Deno.env.get('LOVABLE_API_KEY')
        if (!AI_API_KEY) throw new Error('AI API key not configured')

        for (const chunk of chunks) {
            // Small cleanup
            const cleanChunk = chunk.replace(/\n/g, ' ').trim()
            if (cleanChunk.length < 10) continue

            const embeddingResponse = await fetch('https://ai.gateway.lovable.dev/v1/embeddings', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${AI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'text-embedding-3-small',
                    input: cleanChunk
                })
            })

            if (!embeddingResponse.ok) {
                throw new Error(`Embedding failed: ${embeddingResponse.status}`)
            }

            const embeddingData = await embeddingResponse.json()
            const embedding = embeddingData.data[0].embedding

            // Store embedding vector in database
            await supabaseClient.from('embeddings').insert({
                document_id: document_id,
                content: cleanChunk,
                embedding: embedding
            })
        }

        // Mark document status as ready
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
