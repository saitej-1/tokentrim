import { dbAuthHeaders } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/guard";

// Confirms an email address: the link in the email carries a random token stored with the lead.
// shortcut: a GET changes state, so a mail scanner that opens links can confirm for the owner.
// That still proves the mailbox exists. Move to a confirm button (POST) if scanners cause noise.
const TOKEN = /^[a-f0-9]{64}$/;

export async function GET(req: Request) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const back = (status: "ok" | "invalid") => Response.redirect(`${origin}/verified?status=${status}`, 303);

  if (!rateLimit(`verify:${clientIp(req)}`, 20, 60 * 60_000)) return back("invalid");
  const t = new URL(req.url).searchParams.get("t") ?? "";
  if (!TOKEN.test(t)) return back("invalid");

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return back("invalid");
  try {
    // Only rows that are still unverified match, so a second click changes nothing.
    const res = await fetch(`${url}/rest/v1/leads?verify_token=eq.${t}&verified_at=is.null`, {
      method: "PATCH",
      headers: { ...dbAuthHeaders(key), "content-type": "application/json", prefer: "return=representation" },
      body: JSON.stringify({ verified_at: new Date().toISOString() }),
      signal: AbortSignal.timeout(8000),
    });
    const rows: unknown = res.ok ? await res.json() : [];
    // An already-confirmed or unknown token is shown as confirmed only if it matched a row.
    return back(Array.isArray(rows) && rows.length > 0 ? "ok" : "invalid");
  } catch {
    return back("invalid");
  }
}
