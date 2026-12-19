import { dbAuthHeaders } from "@/lib/db";
import { clientIp, rateLimit, sameOrigin } from "@/lib/guard";
import { analyseWorkload } from "@/lib/report";
import { LeadSchema } from "@/lib/schema";
import { decodeWorkload } from "@/lib/share";

const fail = (error: string, status: number) => Response.json({ error }, { status });

// 64 hex characters from two random UUIDs: unguessable, and easy to validate on the way back in.
export const newVerifyToken = () => (crypto.randomUUID() + crypto.randomUUID()).replace(/-/g, "");

async function storeLead(row: Record<string, unknown>): Promise<"ok" | "unconfigured" | "failed"> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return "unconfigured";
  try {
    const res = await fetch(`${url}/rest/v1/leads`, {
      method: "POST",
      headers: {
        ...dbAuthHeaders(key),
        "content-type": "application/json",
        prefer: "return=minimal",
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("lead save failed:", res.status, (await res.text().catch(() => "")).slice(0, 200));
    return res.ok ? "ok" : "failed";
  } catch {
    return "failed";
  }
}

async function sendReportEmail(to: string, link: string, confirmLink: string, forgetLink: string, kind: string): Promise<"sent" | "skipped" | "failed"> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "skipped";
  const subject = kind === "price-alert" ? "You are on the Tokentrim price-drop list" : "Your Tokentrim savings report";
  const html =
    kind === "price-alert"
      ? `<p>We will email you when prices change for your stack.</p><p><strong>Please confirm this is your address:</strong> <a href="${confirmLink}">${confirmLink}</a></p><p>Your report: <a href="${link}">${link}</a></p><p>Want your details deleted? <a href="${forgetLink}">Delete my data</a></p>`
      : `<p>Here is your AI cost report. The link is public, so share it freely.</p><p><a href="${link}">${link}</a></p><p><strong>Please confirm this is your address:</strong> <a href="${confirmLink}">${confirmLink}</a></p><p>Want your details deleted? <a href="${forgetLink}">Delete my data</a></p>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.RESEND_FROM ?? "Tokentrim <onboarding@resend.dev>", to, subject, html }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  if (!rateLimit(`lead:${clientIp(req)}`, 5, 60 * 60_000)) {
    return fail("Too many sign-ups from this connection. Try again later.", 429);
  }
  const raw = await req.text();
  if (raw.length > 5000) return fail("Request too large.", 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("Invalid request.", 400);
  }
  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) {
    const emailProblem = parsed.error.issues.some((i) => i.path[0] === "email");
    return fail(emailProblem ? "Please enter a valid email address." : "Invalid request.", 400);
  }
  const lead = parsed.data;

  // Honeypot: bots fill the hidden field. Pretend it worked and store nothing.
  if (lead.website) return Response.json({ saved: true, emailed: false });

  const lines = decodeWorkload(lead.token);
  if (!lines) return fail("That report link is not valid.", 400);
  const report = analyseWorkload(lines);

  const verifyToken = newVerifyToken();
  const stored = await storeLead({
    verify_token: verifyToken,
    email: lead.email.toLowerCase(),
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand ?? null,
    kind: lead.kind,
    wants_call: lead.wantsCall ?? false,
    report_token: lead.token,
    monthly_savings: Math.round(report.savingsHigh * 100) / 100,
  });
  if (stored !== "ok") {
    return fail("We could not save your details just now. Your report is still here, and its link works.", 503);
  }

  // One email per address per day, so the form cannot be used to spam someone else's inbox.
  // The lead is still saved; only the email is skipped.
  if (!rateLimit(`email:${lead.email.toLowerCase()}`, 1, 24 * 60 * 60_000)) {
    return Response.json({ saved: true, emailed: false });
  }
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
  const emailed = await sendReportEmail(lead.email, `${origin}/r/${lead.token}`, `${origin}/api/verify?t=${verifyToken}`, `${origin}/forget?t=${verifyToken}`, lead.kind);
  return Response.json({ saved: true, emailed: emailed === "sent", verifyPending: true });
}
