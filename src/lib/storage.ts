import { supabase } from './supabase';

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFileToStorage(
  file: File,
  userId: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  console.log("storage.ts: Initializing Supabase upload for", file.name);
  
  const fileExtension = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExtension}`;
  const filePath = `${userId}/${fileName}`;

  // Supabase doesn't have a built-in progress callback for the simple upload,
  // but we can simulate it or just use the upload as is.
  // For better progress, we could use TUS, but simple upload is usually fine for < 50MB.
  
  console.log("storage.ts: Uploading to Supabase bucket 'notes' at path:", filePath);
  onProgress?.(10); // Start progress

  const { data, error } = await supabase.storage
    .from('notes')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error("storage.ts: Supabase upload error:", error);
    throw error;
  }

  console.log("storage.ts: Upload successful!", data.path);
  onProgress?.(100);
  return data.path;
}

/**
 * Get the download URL for a file in Supabase Storage
 */
export async function getDownloadUrlFromStorage(path: string): Promise<string> {
  const { data } = supabase.storage
    .from('notes')
    .getPublicUrl(path);
    
  return data.publicUrl;
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFileFromStorage(path: string): Promise<void> {
  const { error } = await supabase.storage
    .from('notes')
    .remove([path]);

  if (error) {
    console.error("storage.ts: Supabase deletion error:", error);
    throw error;
  }
}
