import { timingSafeEqual } from "node:crypto";

// slug: ছোট হাতের ইংরেজি অক্ষর, সংখ্যা আর হাইফেন (১-৬০ অক্ষর)
export const SLUG = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;

export function isAdmin(req) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real) return false;
  let got = "";
  try { got = decodeURIComponent(String(req.headers["x-admin-password"] || "")); } catch { return false; }
  const a = Buffer.from(got), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}
