import type { VercelRequest, VercelResponse } from "@vercel/node";
import { supabaseServer } from "./_utils/supabaseServer";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!supabaseServer) {
    res.status(500).json({ ok: false, error: "Supabase server client not initialized" });
    return;
  }
  if (req.method === "GET") {
    const { data, error } = await supabaseServer.from("orders").select("*");
    if (error) {
      res.status(500).json({ ok: false, error: error.message });
      return;
    }
    res.status(200).json({ ok: true, data });
    return;
  }
  if (req.method === "POST") {
    const payload = req.body;
    const { error } = await supabaseServer.from("orders").insert(payload);
    if (error) {
      res.status(500).json({ ok: false, error: error.message });
      return;
    }
    res.status(201).json({ ok: true });
    return;
  }
  res.status(405).json({ ok: false, error: "Method not allowed" });
}
