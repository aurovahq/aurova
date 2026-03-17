import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const url = process.env.VITE_SUPABASE_URL as string | undefined;
  const secret = process.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  
  if (!url || !secret) {
    res.status(500).json({ ok: false, error: "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY" });
    return;
  }
  
  try {
    const r = await fetch(`${url}/auth/v1/health`, { headers: { apikey: secret } });
    res.status(r.status).json({ ok: r.ok, status: r.status });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e?.message ?? "health check failed" });
  }
}
