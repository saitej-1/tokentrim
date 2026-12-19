"use client";

import { useState } from "react";

// With a token (from the email link): one button deletes. Without: ask for the link by email.
export function ForgetForm({ token }: { token?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [email, setEmail] = useState("");

  async function run(url: string, body: object, doneMsg: string) {
    setState("busy");
    try {
      const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setMsg(doneMsg);
      setState("done");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "done") return <p role="status" className="rounded-xl bg-accent-soft p-4 font-semibold text-accent">{msg}</p>;
  const btn = "rounded-full bg-ink px-6 py-2.5 font-semibold text-paper hover:bg-accent disabled:opacity-50";
  return (
    <div>
      {token ? (
        <button type="button" disabled={state === "busy"} className={btn} onClick={() => run("/api/forget", { t: token }, "Done. Your email and details have been deleted.")}>
          {state === "busy" ? "Deleting…" : "Yes, delete my data"}
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("/api/forget-request", { email }, "If that address is on our list, we have emailed it a delete link.");
          }}
          className="flex flex-wrap gap-3"
        >
          <label htmlFor="forget-email" className="sr-only">Your email address</label>
          <input id="forget-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className="min-w-64 flex-1 rounded-xl border border-line bg-card px-4 py-2.5" />
          <button type="submit" disabled={state === "busy"} className={btn}>{state === "busy" ? "Sending…" : "Email me the link"}</button>
        </form>
      )}
      {state === "error" && <p role="alert" className="mt-3 text-warn">{msg}</p>}
    </div>
  );
}
