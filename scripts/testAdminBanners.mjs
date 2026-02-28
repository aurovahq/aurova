import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const urlArg = process.argv[2];
const emailArg = process.argv[3];
const passArg = process.argv[4];

if (!urlArg) {
  console.error("Usage: node scripts/testAdminBanners.mjs <SUPABASE_URL> [USER_EMAIL] [USER_PASSWORD]");
  process.exit(1);
}

let anon = undefined;
{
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
  console.error("Missing anon key; set VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}

console.log("Testing banner write with anon key (should be blocked)...");
const anonClient = createClient(urlArg, anon);
try {
  const banner = {
    id: "test-" + Math.random().toString(36).slice(2, 8),
    title: "Test Banner",
    subtitle: "RLS Check",
    buttonLabel: "Shop Now",
    href: "/shop",
    image: "https://example.com/test.jpg",
    active: false,
    placement: "home",
  };
  const { error } = await anonClient.from("banners").insert(banner);
  if (error) {
    console.log("Anon insert blocked as expected:", error.message);
  } else {
    console.log("Anon insert unexpectedly succeeded. Review RLS policies.");
  }
} catch (e) {
  console.error("Anon insert threw error:", e?.message ?? String(e));
}

if (emailArg && passArg) {
  console.log("Signing in user and testing banner write according to is_admin...");
  const userClient = createClient(urlArg, anon);
  const { data: signInData, error: signInErr } = await userClient.auth.signInWithPassword({ email: emailArg, password: passArg });
  if (signInErr) {
    console.error("Sign-in failed:", signInErr.message);
    process.exit(1);
  }
  const sessionUser = signInData.session?.user || signInData.user || null;
  const isAdmin = !!(sessionUser && (sessionUser.user_metadata || {}).is_admin);
  console.log("User is_admin:", isAdmin);
  try {
    const banner = {
      id: "test-" + Math.random().toString(36).slice(2, 8),
      title: "Admin Test Banner",
      subtitle: "RLS Check",
      buttonLabel: "Explore",
      href: "/home",
      image: "https://example.com/admin-test.jpg",
      active: false,
      placement: "trends",
    };
    const { error } = await userClient.from("banners").insert(banner);
    if (error) {
      console.log("User insert blocked:", error.message);
      if (isAdmin) {
        console.log("This user claims is_admin but insert failed; verify metadata and policies.");
      } else {
        console.log("This is expected if user is not admin.");
      }
    } else {
      console.log("User insert succeeded.");
      if (!isAdmin) {
        console.log("Insert succeeded for non-admin; review RLS policies.");
      }
    }
  } catch (e) {
    console.error("User insert threw error:", e?.message ?? String(e));
  }
} else {
  console.log("No user credentials provided; skipped admin write test.");
}

console.log("Done.");
