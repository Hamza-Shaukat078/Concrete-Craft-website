import { sanitizeText } from "./sanitize";

const EMAIL_RE = /^[^\s@,;<>"']+@[^\s@,;<>"']+\.[^\s@,;<>"']+$/;
const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

export function cleanEmail(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const e = v.trim().toLowerCase();
  return e.length <= 254 && EMAIL_RE.test(e) ? e : null;
}

export function cleanPhone(v: unknown): string | null {
  return typeof v === "string" && PHONE_RE.test(v.trim()) ? v.trim() : null;
}

/** Trimmed, tag-stripped string within [min, max], else null. */
export function cleanStr(v: unknown, min: number, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = sanitizeText(v, max);
  return s.length >= min ? s : null;
}

/** Finite number within [min, max], else null. */
export function cleanNum(v: unknown, min: number, max: number, int = false): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < min || n > max) return null;
  if (int && !Number.isInteger(n)) return null;
  return n;
}

/** Image URL must be our own upload or an allowed https host. */
export function cleanImageUrl(v: unknown): string | null {
  if (typeof v !== "string" || v.length > 500) return null;
  if (/^\/uploads\/[A-Za-z0-9._-]+$/.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.protocol === "https:" && ["res.cloudinary.com", "images.unsplash.com"].includes(u.hostname)) return v;
  } catch {}
  return null;
}
