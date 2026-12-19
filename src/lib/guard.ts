// Abuse protection: per-IP rate limit and a daily spend cap on the LLM key.
// shortcut: both live in process memory, so each serverless instance counts separately and
// they reset on a cold start. Upgrade to a shared store (Redis/KV) before real traffic. The
// provider-side spend limit on the API key is the true hard cap. See ARCHITECTURE.md.

const hits = new Map<string, number[]>();

/** True if the call is allowed. Allows `limit` calls per `windowMs` for each key. */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return true;
}

export function clientIp(req: Request): string {
  // Behind Vercel this header is set by the platform. Elsewhere a client could fake it.
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export function createSpendCap(capUsd: number) {
  let day = "";
  let spent = 0;
  const roll = (now: Date) => {
    const today = now.toISOString().slice(0, 10);
    if (today !== day) {
      day = today;
      spent = 0;
    }
  };
  return {
    /** Reserves `usd` for today. False means the daily cap would be exceeded. */
    reserve(usd: number, now = new Date()): boolean {
      roll(now);
      if (spent + usd > capUsd) return false;
      spent += usd;
      return true;
    },
    /** Corrects the reservation once the real cost is known. */
    adjust(deltaUsd: number, now = new Date()): void {
      roll(now);
      spent = Math.max(0, spent + deltaUsd);
    },
    spent: () => spent,
  };
}

// Default is $2 a day, well under the brief's $5 limit, so other instances and a retry
// storm still leave headroom.
export const spendCap = createSpendCap(Number(process.env.LLM_DAILY_CAP_USD ?? 2));

/**
 * Blocks cross-site POSTs (CSRF). Browsers always send Origin on a cross-site POST, so if it is
 * present it must be this site. Non-browser clients send none and cannot ride on a user's session,
 * because this app has no sessions or cookies.
 */
export function sameOrigin(req: Request): boolean {
  if (req.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const allowed = new Set<string>([new URL(req.url).origin]);
  const host = req.headers.get("host");
  if (host) allowed.add(`https://${host}`).add(`http://${host}`);
  if (process.env.NEXT_PUBLIC_SITE_URL) allowed.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
  return allowed.has(origin);
}
