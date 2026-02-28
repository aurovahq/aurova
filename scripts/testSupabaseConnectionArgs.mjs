import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const urlArg = process.argv[2];
const keyArg = process.argv[3];

if (!urlArg) {
  console.error("Usage: node scripts/testSupabaseConnectionArgs.mjs <SUPABASE_URL> [ANON_KEY]");
  process.exit(1);
}

let anon = keyArg;
if (!anon) {
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*VITE_SUPABASE_ANON_KEY\s*=\s*(.+)\s*$/i);
      if (m) {
        anon = m[1];
        break;
      }
    }
  }
}

if (!anon) {
  console.error("Missing anon key; provide as second arg or set VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}

console.log("Testing Supabase connectivity (args)...");
console.log("URL:", urlArg);
console.log("Anon key present:", !!anon, "length:", anon.length);

try {
  const r = await fetch(`${urlArg}/auth/v1/health`, { headers: { apikey: anon } });
  console.log("Auth health status:", r.status, r.ok ? "OK" : "NOT OK");
} catch (e) {
  console.error("Health check failed:", e?.message ?? String(e));
}

try {
  const supabase = createClient(urlArg, anon);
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
