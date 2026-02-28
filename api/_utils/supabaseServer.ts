import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL as string | undefined;
const secret = process.env.SUPABASE_SECRET_KEY as string | undefined;

export const supabaseServer = url && secret ? createClient(url, secret) : null;
