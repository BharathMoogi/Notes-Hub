import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://umiiuehktwgyzqrashzc.supabase.co';
const supabaseKey = 'sb_publishable_T7diWG50ScsN3f2kiTz5jw_qfxAlGaY';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDB() {
  console.log("Checking Supabase DB for embeddings...");
  
  const { data, error, count } = await supabase
    .from('note_embeddings')
    .select('id, note_id', { count: 'exact', head: true });

  if (error) {
    console.error("Error querying DB:", error);
  } else {
    console.log("Total chunks in DB:", count);
  }

  // Also try to select a few rows
  const { data: rows, error: rowsError } = await supabase
    .from('note_embeddings')
    .select('id, note_id, content')
    .limit(3);

  if (rowsError) {
    console.error("Error fetching rows:", rowsError);
  } else {
    console.log("Sample rows:", rows);
  }
}

checkDB();
