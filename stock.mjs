import { getStore } from "@netlify/blobs";

const DEFAULT = {
  p52200: [35,36,38,39,41,43],
  p52197: [35,37,38],
  p52198: [39],
  p1906tb: [38,39,40,42,43],
  p530bs: [38,39,41,42,43],
  p530tw: [35,36,37,38,39,40]
};

export default async (req) => {
  const store = getStore("lunita");
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };

  if (req.method === "GET") {
    const saved = await store.get("stock", { type: "json" });
    return new Response(JSON.stringify({ stock: saved || DEFAULT }), { headers });
  }

  if (req.method === "POST") {
    const key = req.headers.get("x-key");
    if (!process.env.PANEL_KEY || key !== process.env.PANEL_KEY) {
      return new Response(JSON.stringify({ error: "clave" }), { status: 401, headers });
    }
    const body = await req.json();
    if (body.check) return new Response(JSON.stringify({ ok: true }), { headers });
    if (body.stock && typeof body.stock === "object") {
      const clean = {};
      for (const id of Object.keys(DEFAULT)) {
        const arr = Array.isArray(body.stock[id]) ? body.stock[id] : [];
        clean[id] = arr.map(Number).filter((n) => n >= 35 && n <= 43);
      }
      await store.setJSON("stock", clean);
      return new Response(JSON.stringify({ ok: true }), { headers });
    }
    return new Response(JSON.stringify({ error: "datos" }), { status: 400, headers });
  }

  return new Response("no", { status: 405 });
};

export const config = { path: "/.netlify/functions/stock" };
