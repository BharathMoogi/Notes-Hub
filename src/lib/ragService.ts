import * as pdfjsLib from 'pdfjs-dist';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from './supabase';

// Initialize PDF.js worker using CDN (most reliable for Vite production builds)
const pdfjsVersion = pdfjsLib.version;
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsVersion}/pdf.worker.min.mjs`;

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
  console.warn("VITE_GEMINI_API_KEY is missing in .env");
}
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || '');

/**
 * Extracts text from each page of a PDF file.
 */
export async function extractTextFromPDF(file: File): Promise<{ text: string; page: number }[]> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pagesText: { text: string; page: number }[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    pagesText.push({ text: pageText, page: i });
  }

  return pagesText;
}

/**
 * Splits text into chunks with overlap.
 */
export function chunkText(text: string, chunkSize: number = 1000, overlap: number = 200): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    chunks.push(text.slice(i, i + chunkSize));
    i += chunkSize - overlap;
  }
  return chunks;
}

/**
 * Generates embeddings for a list of text chunks.
 */
export async function generateEmbeddings(chunks: string[]): Promise<number[][]> {
  const model = genAI.getGenerativeModel({ model: "gemini-embedding-2" });
  
  // Gemini can handle batch embeddings
  const results = await Promise.all(
    chunks.map(async chunk => {
      const result = await model.embedContent({
        content: { role: "user", parts: [{ text: chunk }] },
        outputDimensionality: 768
      });
      return result.embedding.values;
    })
  );
  
  return results;
}

/**
 * Stores chunks and embeddings in Supabase.
 */
export async function storeEmbeddings(
  noteId: string,
  chunks: { text: string; page: number; title: string }[],
  embeddings: number[][]
) {
  const records = chunks.map((chunk, index) => ({
    note_id: noteId,
    content: chunk.text,
    embedding: embeddings[index],
    metadata: {
      page: chunk.page,
      title: chunk.title
    }
  }));

  const { error } = await supabase.from('note_embeddings').insert(records);
  if (error) {
    console.error("Error storing embeddings in Supabase:", error);
    throw error;
  }
}

/**
 * Processes a PDF file: extract, chunk, embed, and store.
 */
export async function processNoteForRAG(file: File, noteId: string, title: string) {
  console.log(`Processing note ${noteId} for RAG...`);
  
  const pagesText = await extractTextFromPDF(file);
  const allChunks: { text: string; page: number; title: string }[] = [];
  
  for (const page of pagesText) {
    const chunks = chunkText(page.text);
    chunks.forEach(c => {
      allChunks.push({ text: c, page: page.page, title });
    });
  }
  
  if (allChunks.length === 0) return;

  // Split into batches to avoid rate limits or large request sizes if needed
  // For Gemini, we'll do batches of 10
  const batchSize = 10;
  for (let i = 0; i < allChunks.length; i += batchSize) {
    const batch = allChunks.slice(i, i + batchSize);
    const batchEmbeddings = await generateEmbeddings(batch.map(c => c.text));
    await storeEmbeddings(noteId, batch, batchEmbeddings);
  }
  
  console.log(`Successfully processed note ${noteId} for RAG.`);
}
