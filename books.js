import { put, list, del, head } from "@vercel/blob";
import { isAdmin, SLUG } from "../lib/auth.js";

const PREFIX = "books/";
const MAX = 4_000_000; // Vercel-এর রিকোয়েস্ট সীমা প্রায় ৪.৫MB

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: "ADMIN_PASSWORD সেট করা হয়নি (Vercel → Settings → Environment Variables)" });
  if (!isAdmin(req)) return res.status(401).json({ error: "পাসওয়ার্ড ভুল" });

  try {
    if (req.method === "GET") {
      const out = [];
      let cursor;
      do {
        const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
        out.push(...r.blobs);
        cursor = r.cursor;
      } while (cursor);
      const books = out
        .map((b) => ({ slug: b.pathname.slice(PREFIX.length).replace(/\.html$/, ""), size: b.size, uploadedAt: b.uploadedAt }))
        .sort((x, y) => new Date(y.uploadedAt) - new Date(x.uploadedAt));
      return res.status(200).json({ books });
    }

    if (req.method === "POST") {
      const { slug, html } = req.body || {};
      if (!SLUG.test(slug || "")) return res.status(400).json({ error: "slug ঠিক নয় (শুধু a-z, 0-9, হাইফেন)" });
      if (typeof html !== "string" || html.length < 20) return res.status(400).json({ error: "HTML কোড খালি বা ছোট" });
      if (Buffer.byteLength(html) > MAX) return res.status(413).json({ error: "ফাইল ৪MB-র বেশি" });
      await put(PREFIX + slug + ".html", html, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "text/html; charset=utf-8",
        cacheControlMaxAge: 60,
      });
      return res.status(200).json({ ok: true, slug });
    }

    if (req.method === "DELETE") {
      const slug = String(req.query.slug || "");
      if (!SLUG.test(slug)) return res.status(400).json({ error: "slug ঠিক নয়" });
      const meta = await head(PREFIX + slug + ".html");
      await del(meta.url);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "সার্ভারে সমস্যা: " + (e && e.message ? e.message : "অজানা") });
  }
}
