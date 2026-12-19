"use client";

import { useState, type FormEvent } from "react";
import { SPEND_BANDS } from "@/lib/schema";

const BAND_LABEL: Record<(typeof SPEND_BANDS)[number], string> = {
  "under-100": "Under $100 a month",
  "100-1k": "$100 to $1,000",
  "1k-10k": "$1,000 to $10,000",
  "over-10k": "Over $10,000",
};

type Status = { state: "idle" | "sending" } | { state: "done"; emailed: boolean } | { state: "error"; message: string };

const field = "mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2";

export function LeadForm({ token, verdict }: { token: string; verdict: "high" | "medium" | "low" }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const alert = verdict === "low";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          company: data.get("company") || undefined,
          role: data.get("role") || undefined,
          spendBand: data.get("spendBand") || undefined,
          wantsCall: data.get("wantsCall") === "on",
          kind: alert ? "price-alert" : "report",
          token,
          website: data.get("website") || undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; emailed?: boolean };
      if (!res.ok) {
        setStatus({ state: "error", message: body.error ?? "Something went wrong. Try again." });
        return;
      }
      setStatus({ state: "done", emailed: Boolean(body.emailed) });
    } catch {
      setStatus({ state: "error", message: "Could not reach the server. Try again." });
    }
  }

  if (status.state === "done") {
    return (
      <p role="status" className="rounded-2xl border border-accent bg-accent-soft p-5 text-sm">
        {alert ? "You are on the list. " : "Saved. "}
        {status.emailed
          ? "Check your inbox for the link, and click the confirm button in that email so we know it is you."
          : "We could not send the email yet, but the link above is your report and it will keep working."}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-card p-5" aria-labelledby="lead-h">
      <h3 id="lead-h" className="font-display text-xl font-semibold">
        {alert ? "Tell me when prices drop for my stack" : "Save this report"}
      </h3>
      <p className="mt-1 text-sm text-muted">
        We email the link. We store only what you type here. Your email and company never appear on the shared page.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">
          Email (required)
          <input name="email" type="email" placeholder="you@company.com" required maxLength={254} autoComplete="email" className={field} />
        </label>
        <label className="text-sm">
          Company (optional)
          <input name="company" type="text" placeholder="for example Acme Ltd" maxLength={100} autoComplete="organization" className={field} />
        </label>
        <label className="text-sm">
          Your role (optional)
          <input name="role" type="text" placeholder="for example Product manager" maxLength={100} autoComplete="organization-title" className={field} />
        </label>
        <label className="text-sm sm:col-span-2">
          Monthly LLM spend (optional)
          <select name="spendBand" defaultValue="" className={field}>
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((b) => (
              <option key={b} value={b}>
                {BAND_LABEL[b]}
              </option>
            ))}
          </select>
        </label>
        {verdict === "high" && (
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input name="wantsCall" type="checkbox" className="mt-1 size-4" />
            <span>Yes, I would like a call with Meterline about capturing more of these savings.</span>
          </label>
        )}
        {/* Honeypot: hidden from people and screen readers, bots fill it in. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>
            Website
            <input name="website" type="text" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </div>
      {status.state === "error" && (
        <p role="alert" className="mt-3 text-sm text-warn">
          {status.message}
        </p>
      )}
      <button
        type="submit"
        disabled={status.state === "sending"}
        className="mt-4 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {status.state === "sending" ? "Saving…" : alert ? "Add me to the list" : "Email me the report"}
      </button>
    </form>
  );
}
