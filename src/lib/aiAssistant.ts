import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from './supabase';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.warn("VITE_GEMINI_API_KEY is missing in .env");
}
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: { noteId: string; page: number; title: string }[];
}

/**
 * Generates an embedding for a query string.
 */
async function generateQueryEmbedding(query: string): Promise<number[]> {
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-2" });
  const result = await model.embedContent({
    content: { role: "user", parts: [{ text: query }] },
    outputDimensionality: 768
  });
  return result.embedding.values;
}

/**
 * Searches Supabase for relevant note chunks.
 */
async function retrieveRelevantChunks(query: string, matchThreshold: number = 0.5, matchCount: number = 5) {
  let embedding;
  try {
    embedding = await generateQueryEmbedding(query);
  } catch (err: any) {
    console.error("Gemini Embedding Error:", err);
    throw new Error(`AI Service Error (Gemini): ${err.message || '404/Not Found'}`);
  }
  
  const { data, error } = await supabase.rpc('match_note_embeddings', {
    query_embedding: embedding,
    match_threshold: matchThreshold,
    match_count: matchCount
  });

  if (error) {
    console.error("Supabase RPC Error:", error);
    throw new Error(`Database Search Error (Supabase): ${error.message || '404/Not Found'}`);
  }

  return data as { id: string; note_id: string; content: string; metadata: any; similarity: number }[];
}

/**
 * Asks the assistant a question based on retrieved context.
 */
export async function askAssistant(query: string, history: ChatMessage[] = []): Promise<ChatMessage> {
  try {
    const relevantChunks = await retrieveRelevantChunks(query);
    console.log("RAG: Retrieved chunks:", relevantChunks?.length || 0);
    
    if (!relevantChunks || relevantChunks.length === 0) {
      return {
        role: 'assistant',
        content: "Answer not found in uploaded notes."
      };
    }

    const context = relevantChunks.map(chunk => {
      const title = chunk.metadata?.title || 'Unknown Note';
      const page = chunk.metadata?.page || '?';
      return `Source: ${title} (Page ${page})\nContent: ${chunk.content}`;
    }).join('\n\n');

    console.log("RAG: Querying Gemini with context...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `
You are a helpful study assistant. Use the following context from uploaded student notes to answer the user's question.
DO NOT use any external knowledge. If the answer is not contained within the context, strictly respond with: "Answer not found in uploaded notes."

Context:
${context}

User Question: ${query}

Instructions:
- Provide a clear and concise answer.
- Cite the source note and page number in your response if possible.
- If multiple sources provide information, synthesize them.
- If the answer is missing from the context, say "Answer not found in uploaded notes."
`;

    const chat = model.startChat({
      history: history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      })),
    });

    const result = await chat.sendMessage(prompt);
    const responseText = result.response.text();

    // Map the sources for the UI
    const sources = relevantChunks.map(chunk => ({
      noteId: chunk.note_id,
      page: chunk.metadata?.page || 0,
      title: chunk.metadata?.title || 'Unknown'
    }));

    return {
      role: 'assistant',
      content: responseText,
      sources: Array.from(new Set(sources.map(s => JSON.stringify(s)))).map(s => JSON.parse(s)) // Unique sources
    };
  } catch (error: any) {
    console.error("DETAILED RAG ERROR:", error);
    let errorMsg = error?.message || "An unknown error occurred.";
    
    // Only use generic messages if it's a raw error we haven't labeled yet
    if (!errorMsg.includes('AI Service Error') && !errorMsg.includes('Database Search Error')) {
      if (errorMsg.includes('match_note_embeddings')) {
        errorMsg = "Database Error: Search function missing in Supabase. Please run the SQL script.";
      } else if (errorMsg.includes('API key')) {
        errorMsg = "AI Error: Your Gemini API key is invalid or restricted.";
      } else if (errorMsg.includes('404')) {
        errorMsg = "Network Error (404): Service or Model not found.";
      }
    }
    
    return {
      role: 'assistant',
      content: `⚠️ ${errorMsg}`
    };
  }
}
