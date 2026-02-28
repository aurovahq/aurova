import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const urlArg = process.argv[2];
const emailArg = process.argv[3];
const passArg = process.argv[4];

if (!urlArg) {
  console.error("Usage: node scripts/testAllRls.mjs <SUPABASE_URL> [USER_EMAIL] [USER_PASSWORD]");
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

const anonClient = createClient(urlArg, anon);

const rid = (p) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

async function publicReadSanity() {
  console.log("Public reads sanity (expect success)...");
  const tables = ["products","articles","categories","palettes","banners","trends_categories","design_guides"];
  for (const t of tables) {
    const { error } = await anonClient.from(t).select("*").limit(1);
    console.log(`  ${t}:`, error ? `ERROR: ${error.message}` : "OK");
  }
}

async function anonWriteShouldFail(table, payload) {
  const { error } = await anonClient.from(table).insert(payload);
  if (error) {
    console.log(`Anon write to ${table} blocked: ${error.message}`);
  } else {
    console.log(`Anon write to ${table} unexpectedly succeeded. Review RLS.`);
  }
}

async function authClient() {
  if (!emailArg || !passArg) return null;
  const client = createClient(urlArg, anon);
  const { data, error } = await client.auth.signInWithPassword({ email: emailArg, password: passArg });
  if (error) {
    console.log("Sign-in failed:", error.message);
    return null;
  }
  const u = data.session?.user ?? data.user;
  console.log("Signed in as:", u?.email, "is_admin:", !!(u?.user_metadata || {}).is_admin);
  return client;
}

async function adminWriteCheck(client, table, payload, expectsAdmin) {
  if (!client) {
    console.log(`Skip ${table} admin check (no credentials).`);
    return;
  }
  const u = (await client.auth.getUser()).data.user;
  const isAdmin = !!(u?.user_metadata || {}).is_admin;
  const { error } = await client.from(table).insert(payload);
  if (error) {
    console.log(`User write to ${table} blocked: ${error.message}`);
    if (expectsAdmin && isAdmin) {
      console.log("  Note: user is admin but write failed; verify RLS and metadata.");
    }
  } else {
    console.log(`User write to ${table} succeeded.`);
    if (expectsAdmin && !isAdmin) {
      console.log("  Note: non-admin write succeeded; review RLS.");
    }
  }
}

async function run() {
  await publicReadSanity();
  console.log("Checking anon write blocks on admin-managed tables...");

  await anonWriteShouldFail("products", {
    id: rid("prod"),
    name: "Test Product",
    price: 10,
    image: "https://example.com/p.jpg",
    category: "test",
    rating: 0,
    reviewCount: 0,
    inStock: true,
    description: "test",
  });

  await anonWriteShouldFail("articles", {
    id: rid("art"),
    title: "Test Article",
    excerpt: "ex",
    image: "https://example.com/a.jpg",
    category: "test",
    date: new Date().toISOString(),
    readTime: "1 min",
    body: "Body",
    featured: false,
  });

  await anonWriteShouldFail("categories", {
    id: rid("cat"),
    name: "Test Cat",
    image: "https://example.com/c.jpg",
    count: 0,
  });

  await anonWriteShouldFail("palettes", {
    id: rid("pal"),
    name: "Test Palette",
    description: "desc",
    colors: ["#000000","#FFFFFF"],
    mood: "test",
    spaceType: "living",
    image: "https://example.com/pal.jpg",
  });

  await anonWriteShouldFail("banners", {
    id: rid("ban"),
    title: "Test Banner",
    subtitle: "sub",
    buttonLabel: "Go",
    href: "/home",
    image: "https://example.com/b.jpg",
    active: false,
    placement: "home",
  });

  await anonWriteShouldFail("trends_categories", {
    id: rid("tc"),
    label: "Test",
    value: "test",
    iconName: "Sparkles",
  });

  await anonWriteShouldFail("design_guides", {
    id: rid("dg"),
    title: "Test Guide",
    description: "desc",
    price: 0,
    discountPrice: 0,
    pdfUrl: "https://example.com/guide.pdf",
    coverImage: "https://example.com/cover.jpg",
    active: false,
  });

  const client = await authClient();
  console.log("Testing user writes (expect success only for admin-managed tables if is_admin=true)...");
  await adminWriteCheck(client, "products", {
    id: rid("prod"),
    name: "U Test Product",
    price: 1,
    image: "https://example.com/p.jpg",
    category: "test",
    rating: 0,
    reviewCount: 0,
    inStock: true,
    description: "test",
  }, true);

  await adminWriteCheck(client, "articles", {
    id: rid("art"),
    title: "U Test Article",
    excerpt: "ex",
    image: "https://example.com/a.jpg",
    category: "test",
    date: new Date().toISOString(),
    readTime: "1 min",
    body: "Body",
    featured: false,
  }, true);

  await adminWriteCheck(client, "categories", {
    id: rid("cat"),
    name: "U Test Cat",
    image: "https://example.com/c.jpg",
    count: 0,
  }, true);

  await adminWriteCheck(client, "palettes", {
    id: rid("pal"),
    name: "U Test Palette",
    description: "desc",
    colors: ["#000","#fff"],
    mood: "test",
    spaceType: "living",
    image: "https://example.com/pal.jpg",
  }, true);

  await adminWriteCheck(client, "banners", {
    id: rid("ban"),
    title: "U Test Banner",
    subtitle: "sub",
    buttonLabel: "Go",
    href: "/home",
    image: "https://example.com/b.jpg",
    active: false,
    placement: "home",
  }, true);

  await adminWriteCheck(client, "trends_categories", {
    id: rid("tc"),
    label: "U Test",
    value: "test",
    iconName: "Sparkles",
  }, true);

  await adminWriteCheck(client, "design_guides", {
    id: rid("dg"),
    title: "U Test Guide",
    description: "desc",
    price: 0,
    discountPrice: 0,
    pdfUrl: "https://example.com/guide.pdf",
    coverImage: "https://example.com/cover.jpg",
    active: false,
  }, true);

  console.log("Orders checks (anon should fail insert; authenticated should succeed insert)...");
  // Anon insert (expect failure)
  await anonWriteShouldFail("orders", {
    id: rid("ord"),
    customer: "Anon",
    email: "anon@example.com",
    items: [],
    totalUsd: 0,
    status: "Processing",
    date: new Date().toISOString(),
  });
  // Auth insert (expect success if logged in)
  if (client) {
    await adminWriteCheck(client, "orders", {
      id: rid("ord"),
      customer: "Auth User",
      email: emailArg ?? "user@example.com",
      items: [],
      totalUsd: 0,
      status: "Processing",
      date: new Date().toISOString(),
    }, false);
  } else {
    console.log("Skip authenticated orders insert (no credentials).");
  }
}

run().then(() => {
  console.log("Done.");
}).catch((e) => {
  console.error("Error:", e?.message ?? String(e));
  process.exit(1);
});

