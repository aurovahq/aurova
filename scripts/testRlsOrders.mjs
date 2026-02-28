import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const urlArg = process.argv[2];
const keyArg = process.argv[3];

if (!urlArg) {
  console.error("Usage: node scripts/testRlsOrders.mjs <SUPABASE_URL> [ANON_KEY]");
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

console.log("Testing RLS on 'orders' with anon key...");
const supabase = createClient(urlArg, anon);

try {
  const { data, error } = await supabase.from("orders").select("*").limit(1);
  if (error) {
    console.log("Orders select blocked as expected by RLS:", error.message);
  } else {
    console.log("Orders select returned:", data);
    if (Array.isArray(data)) {
      console.log("If you expected RLS to block anon reads, review policies.");
    }
  }
} catch (e) {
  console.error("Orders query threw error:", e?.message ?? String(e));
}

try {
  const now = new Date().toISOString();
  const payload = {
    id: "test-" + Math.random().toString(36).slice(2, 8),
    customer: "Test User",
    email: "test@example.com",
    items: [],
    totalUsd: 0,
    status: "Processing",
    date: now,
  };
  const { error: insErr } = await supabase.from("orders").insert(payload);
  if (insErr) {
    console.log("Orders insert blocked as expected by RLS:", insErr.message);
  } else {
    console.log("Orders insert unexpectedly succeeded with anon key. Review policies.");
  }
} catch (e) {
  console.error("Orders insert threw error:", e?.message ?? String(e));
}

console.log("Done.");
