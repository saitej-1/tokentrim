// Thin Supabase REST helper. Server only: it uses the service-role key.
export function dbConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}

// New-style `sb_secret_...` keys are not JWTs, so Supabase rejects them as a Bearer token.
// They go in `apikey` only. Legacy service_role keys are JWTs (start with "eyJ") and want both.
export function dbAuthHeaders(key: string): Record<string, string> {
  return key.startsWith("eyJ") ? { apikey: key, authorization: `Bearer ${key}` } : { apikey: key };
}

export async function db(path: string, init: { method: string; body?: unknown; returning?: boolean }) {
  const c = dbConfig();
  if (!c) throw new Error("db unconfigured");
  const res = await fetch(`${c.url}/rest/v1/${path}`, {
    method: init.method,
    headers: {
      ...dbAuthHeaders(c.key),
      "content-type": "application/json",
      prefer: init.returning ? "return=representation" : "return=minimal",
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`db ${res.status}`);
  return init.returning ? ((await res.json()) as Record<string, unknown>[]) : [];
}

// True if some mail provider is configured. Brevo (free, no domain needed) wins over Resend.
export const mailConfigured = () => Boolean(process.env.BREVO_API_KEY || process.env.RESEND_API_KEY);

export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  const brevoKey = process.env.BREVO_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!brevoKey && !resendKey) return false;
  try {
    const res = brevoKey
      ? await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: { "api-key": brevoKey, "content-type": "application/json", accept: "application/json" },
          // The sender address must be one verified in Brevo (Senders & IP).
          body: JSON.stringify({ sender: { name: "Tokentrim", email: process.env.MAIL_FROM_EMAIL }, to: [{ email: to }], subject, htmlContent: html }),
          signal: AbortSignal.timeout(8000),
        })
      : await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { authorization: `Bearer ${resendKey}`, "content-type": "application/json" },
          body: JSON.stringify({ from: process.env.RESEND_FROM ?? "Tokentrim <onboarding@resend.dev>", to, subject, html }),
          signal: AbortSignal.timeout(8000),
        });
    if (!res.ok) console.error("mail failed:", res.status, (await res.text().catch(() => "")).slice(0, 200));
    return res.ok;
  } catch {
    return false;
  }
}
