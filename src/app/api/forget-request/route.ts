import { z } from "zod";
import { db, dbConfig, sendMail } from "@/lib/db";
import { clientIp, rateLimit, sameOrigin } from "@/lib/guard";

// "I lost the email, delete my data." Sends the delete link to the address, if we hold it.
// The answer is always the same, so nobody can use this to find out who is on the list.
const Body = z.object({ email: z.string().trim().toLowerCase().email().max(254) });
const same = () => Response.json({ ok: true });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Request blocked." }, { status: 403 });
  if (!rateLimit(`forgetreq:${clientIp(req)}`, 5, 60 * 60_000)) return Response.json({ error: "Too many tries." }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  const { email } = parsed.data;
  if (!dbConfig() || !rateLimit(`forgetmail:${email}`, 1, 24 * 60 * 60_000)) return same();
  try {
    const rows = await db(`leads?email=eq.${encodeURIComponent(email)}&select=verify_token&order=created_at.desc&limit=1`, {
      method: "GET",
      returning: true,
    });
    const token = rows[0]?.verify_token;
    if (typeof token === "string") {
      const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(req.url).origin;
      const link = `${origin}/forget?t=${token}`;
      await sendMail(email, "Delete your Tokentrim data", `<p>Click to delete everything Tokentrim holds about this address:</p><p><a href="${link}">${link}</a></p><p>If you did not ask for this, ignore this email.</p>`);
    }
  } catch {
    // Same answer either way.
  }
  return same();
}
