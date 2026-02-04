import { OpenAI } from "openai";
import { NextResponse } from "next/server";
import { splitTextIntoChunks, getEmbeddings, cosineSimilarity } from "@/lib/ai-utils";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "dummy-key-for-build", 
});

export async function POST(req: Request) {
  try {
    const { question, context } = await req.json();

    if (!question || !context) {
      return NextResponse.json(
        { error: "Question and context are required" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
        console.warn("OPENAI_API_KEY not found, using mock response");
        return NextResponse.json({
            answer: "This is a demo response because the OpenAI API key is not configured. " +
                    "To enable real AI responses, please add OPENAI_API_KEY to your env file. " +
                    "[Mock Answer] Based on the document, parsing requires API access."
        });
    }

    let finalPreservedContext = context;

    // Smart RAG: If document is large (> 15,000 chars), split and rank chunks
    if (context.length > 15000) {
        console.log("Context is large, performing in-memory retrieval (chunking)...");
        const chunks = splitTextIntoChunks(context, 2000); // 2000 chars per chunk
        
        // Generate embeddings for query and all chunks
        // Note: For very huge docs, this might hit rate limits or timeout. 
        // 15k chars is only ~4000 tokens, quick. 
        // If doc is 1MB, this strategy needs optimization (only embed first N chunks or use vector DB).
        // Assuming docs are < 100k chars for now.
        
        // Optimize: Paralellize? OpenAI batch embedding helper handles array.
        // If > 20 chunks, maybe just trunc? Let's limit to top 50 chunks to embed for safety? 
        // 50 * 2000 = 100k chars.
        
        const chunksToEmbed = chunks.slice(0, 50); 
        
        if (chunksToEmbed.length > 0) {
             const [queryEmbedding, ...chunkEmbeddings] = await getEmbeddings([question, ...chunksToEmbed]);

             if (queryEmbedding && chunkEmbeddings.length === chunksToEmbed.length) {
                 const scoredChunks = chunksToEmbed.map((chunk, i) => ({
                     chunk,
                     score: cosineSimilarity(queryEmbedding, chunkEmbeddings[i])
                 }));

                 // Sort by score descending
                 scoredChunks.sort((a, b) => b.score - a.score);

                 // Take top 5 chunks
                 finalPreservedContext = scoredChunks
                    .slice(0, 5)
                    .map(item => item.chunk)
                    .join("\n\n---\n\n");
                 
                 console.log(`Selected ${scoredChunks.slice(0, 5).length} relevant chunks for context.`);
             } else {
                 console.warn("Embedding generation failed, falling back to truncation.");
                 finalPreservedContext = context.substring(0, 20000);
             }
        }
    } else {
        // For smaller docs, just use the whole thing (up to decent limit)
         finalPreservedContext = context;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant for a Business Compliance System. 
          Answer the user's question strictly based on the provided document context below.
          If the answer is not in the context, say so.
          
          Document Context:
          ${finalPreservedContext}`
        },
        { role: "user", content: question },
      ],
    });

    return NextResponse.json({
      answer: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json(
      { error: "Failed to generate answer" },
      { status: 500 }
    );
  }
}
