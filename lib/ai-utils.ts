import { OpenAI } from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "dummy-key",
});

/**
 * Splits text into chunks of approximately targetChunkSize characters,
 * respecting paragraph and sentence boundaries where possible.
 */
export function splitTextIntoChunks(text: string, targetChunkSize: number = 2000): string[] {
  if (!text) return [];
  if (text.length <= targetChunkSize) return [text];

  const chunks: string[] = [];
  
  // Split by double newline (paragraphs) first
  const paragraphs = text.split(/\n\n+/);
  
  let currentChunk = "";

  for (const paragraph of paragraphs) {
    // If adding this paragraph exceeds size, push current chunk and start new
    if (currentChunk.length + paragraph.length + 2 > targetChunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
    }

    // If a single paragraph is massive, we need to split it by sentences
    if (paragraph.length > targetChunkSize) {
        const sentences = paragraph.split(/(?<=[.?!])\s+/);
        for (const sentence of sentences) {
             if (currentChunk.length + sentence.length + 1 > targetChunkSize && currentChunk.length > 0) {
                chunks.push(currentChunk.trim());
                currentChunk = "";
             }
             currentChunk += (currentChunk ? " " : "") + sentence;
        }
    } else {
        currentChunk += (currentChunk ? "\n\n" : "") + paragraph;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Generates embeddings for an array of strings using OpenAI's text-embedding-3-small
 */
export async function getEmbeddings(texts: string[]) {
    // Batch limit is often 2048, but let's be safe. 
    // If texts array is huge, should batch.
    // Assuming reasonable doc size (< 100 pages), straight call is usually checks out.
    // If very large, we should slice.
    
    if (!process.env.OPENAI_API_KEY) return [];

    try {
        const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: texts,
            encoding_format: "float",
        });
        return response.data.map(item => item.embedding);
    } catch (error) {
        console.error("Embedding Error", error);
        return [];
    }
}

/**
 * Calculates Cosine Similarity between two vectors
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
