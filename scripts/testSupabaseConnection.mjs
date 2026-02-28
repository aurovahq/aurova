import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.resolve(__dirname, "..", ".env");
const raw = fs.readFileSync(envPath, "utf8");
const env = {};
for (const line of raw.split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/i);
  if (m) {
    env[m[1]] = m[2];
  }
}

const url = env.VITE_SUPABASE_URL;
const anon = env.VITE_SUPABASE_ANON_KEY;

if (!url || !anon) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}

console.log("Testing Supabase connectivity...");
console.log("URL:", url);
console.log("Anon key present:", !!anon, "length:", anon.length);

try {
  const r = await fetch(`${url}/auth/v1/health`, { headers: { apikey: anon } });
  console.log("Auth health status:", r.status, r.ok ? "OK" : "NOT OK");
} catch (e) {
  console.error("Health check failed:", e?.message ?? String(e));
}

try {
  const supabase = createClient(url, anon);
  const { data, error } = await supabase.from("banners").select("*").limit(1);
  if (error) {
    console.log("REST query error:", error.message);
  } else {
    console.log("REST query success. Sample:", Array.isArray(data) ? data[0] : data);
  }
} catch (e) {
  console.error("Client query failed:", e?.message ?? String(e));
}

console.log("Done.");
