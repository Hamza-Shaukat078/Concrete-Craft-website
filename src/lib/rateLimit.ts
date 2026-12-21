/**
 * Rate limiter. Uses Upstash Redis (REST) when UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN are set — REQUIRED on Vercel, because serverless
 * instances don't share memory. Falls back to in-memory (dev / single server).
 * Returns true when the caller has exceeded the limit.
 */
const store = new Map<string, { count: number; resetAt: number }>();

function memoryLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const e = store.get(key);
  if (!e || now > e.resetAt) {
    if (store.size > 5000) for (const [k, v] of store) if (now > v.resetAt) store.delete(k);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  e.count++;
  return e.count > max;
}

export async function rateLimit(key: string, max: number, windowMs: number): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return memoryLimit(key, max, windowMs);

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", `rl:${key}`],
        ["PEXPIRE", `rl:${key}`, windowMs, "NX"],
      ]),
      cache: "no-store",
    });
    const data = (await res.json()) as { result: number }[];
    return data[0].result > max;
  } catch {
    return memoryLimit(key, max, windowMs); // Redis down: degrade, don't open up
  }
}

/** Client IP. On Vercel, x-forwarded-for is set by the platform (not spoofable). */
export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}
