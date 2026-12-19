import { callIntakeModel, estimateWorstCaseUsd, intakeProvider, MAX_INTAKE_CHARS, parseIntake } from "@/lib/intake";
import { clientIp, rateLimit, sameOrigin, spendCap } from "@/lib/guard";

// Every failure here returns a plain message, and the page then falls back to the manual form.
// The calculator never depends on this endpoint.
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  if (!rateLimit(`intake:${clientIp(req)}`, 5, 10 * 60_000)) {
    return fail("Too many requests. Wait a few minutes, or fill in the form yourself.", 429);
  }

  const raw = await req.text();
  if (raw.length > 4000) return fail("Request too large.", 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("Invalid request.", 400);
  }
  const description = typeof (body as { text?: unknown })?.text === "string" ? (body as { text: string }).text.trim() : "";
  if (!description) return fail("Describe your workload first.", 400);
  if (description.length > MAX_INTAKE_CHARS) {
    return fail(`Keep it under ${MAX_INTAKE_CHARS} characters.`, 400);
  }

  const provider = intakeProvider();
  if (!provider) return fail("AI intake is not switched on here. Use the form below.", 503);

  // Reserve the worst-case cost first, so a burst of calls cannot overshoot the daily cap.
  const reserved = estimateWorstCaseUsd(description.length);
  if (!spendCap.reserve(reserved)) {
    return fail("AI intake has hit its daily budget. Use the form below, or try tomorrow.", 503);
  }

  try {
    const { text, costUsd } = await callIntakeModel(description, provider.key, provider.kind);
    spendCap.adjust(costUsd - reserved);
    const parsed = parseIntake(text);
    if (!parsed.ok) {
      return fail(`The AI gave an answer we could not use (${parsed.error}) Use the form below.`, 502);
    }
    return Response.json({ lines: parsed.lines });
  } catch (e) {
    console.error("intake failed:", e instanceof Error ? e.message : "unknown error");
    // The reservation stays charged: a failed call may still have cost money.
    return fail("The AI took too long or failed. Use the form below.", 504);
  }
}
