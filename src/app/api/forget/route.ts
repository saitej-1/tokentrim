import { db, dbConfig } from "@/lib/db";
import { clientIp, rateLimit, sameOrigin } from "@/lib/guard";

// Deletes everything stored under the email that owns this secret token (from the link in their
// email). The token is 64 random hex characters, so only the mailbox owner has it.
const TOKEN = /^[a-f0-9]{64}$/;
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  if (!rateLimit(`forget:${clientIp(req)}`, 10, 60 * 60_000)) return fail("Too many tries. Try again later.", 429);
  let t = "";
  try {
    t = String((await req.json())?.t ?? "");
  } catch {
    return fail("Invalid request.", 400);
  }
  if (!TOKEN.test(t)) return fail("That link is not valid.", 400);
  if (!dbConfig()) return fail("Not available right now.", 503);
  try {
    const rows = await db(`leads?verify_token=eq.${t}`, { method: "DELETE", returning: true });
    const email = rows[0]?.email;
    if (typeof email !== "string") return fail("That link is not valid, or the data was already deleted.", 404);
    await db(`leads?email=eq.${encodeURIComponent(email.toLowerCase())}`, { method: "DELETE" });
    return Response.json({ deleted: true });
  } catch {
    return fail("We could not delete it just now. Please try again.", 503);
  }
}
