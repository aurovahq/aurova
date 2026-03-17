import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  console.error('Supabase server environment variables missing');
}

export const supabaseServer = (supabaseUrl && supabaseSecretKey) 
  ? createClient(supabaseUrl, supabaseSecretKey) 
  : null;
