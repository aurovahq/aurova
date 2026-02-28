import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

if (import.meta.env.DEV) {
  const info = {
    url: supabaseUrl ?? null,
    keyPresent: !!supabaseAnonKey,
    keyType: "anon",
  };
  console.log("supabase:init", info);
  if (supabaseUrl && supabaseAnonKey) {
    fetch(`${supabaseUrl}/auth/v1/health`, { headers: { apikey: supabaseAnonKey } })
      .then((r) => {
        console.log("supabase:health", r.status);
      })
      .catch((e) => {
        console.error("supabase:health:error", e?.message ?? String(e));
      });
  }
}
