import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log('Testing connection to:', supabaseUrl);
  
  try {
    const { data, error } = await supabase.from('products').select('*').limit(1);
    
    if (error) {
      if (error.code === '42P01') {
        console.log('Connection successful, but "products" table does not exist yet.');
        console.log('Please run the SQL schema in your Supabase SQL Editor.');
      } else {
        console.error('Error connecting to Supabase:', error.message);
      }
    } else {
      console.log('Connection successful! Found', data.length, 'products.');
    }
  } catch (err) {
    console.error('Unexpected error:', err.message);
  }
}

testConnection();
