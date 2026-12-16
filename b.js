import { head } from "@vercel/blob";
import { SLUG } from "../lib/auth.js";

const NOT_FOUND = '<!DOCTYPE html><html lang="bn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>পাওয়া যায়নি</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#050102;color:#f3e6c8;font-family:sans-serif;text-align:center}</style></head><body><div><h1>৪০৪</h1><p>এই পেজটি পাওয়া যায়নি।</p></div></body></html>';

export default async function handler(req, res) {
  const slug = String(req.query.slug || "").toLowerCase();
  const miss = () => { res.setHeader("Content-Type", "text/html; charset=utf-8"); return res.status(404).send(NOT_FOUND); };
  if (!SLUG.test(slug)) return miss();
  try {
    const meta = await head("books/" + slug + ".html");
    const r = await fetch(meta.url);
    if (!r.ok) return miss();
    const html = await r.text();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).send(html);
  } catch {
    return miss();
  }
}
