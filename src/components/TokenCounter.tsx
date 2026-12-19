"use client";

import { useState } from "react";
import { MAX_SAMPLE_CHARS, countTokens } from "@/lib/tokens";

const area =
  "mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm font-mono";

// Lets someone paste one typical prompt and one typical reply instead of guessing token counts.
export function TokenCounter({ onApply }: { onApply: (input: number, output: number) => void }) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [counts, setCounts] = useState<{ input: number; output: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function count() {
    setBusy(true);
    setFailed(false);
    try {
      const [input, output] = await Promise.all([countTokens(prompt), countTokens(reply)]);
      setCounts({ input, output });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <button type="button" onClick={() => setOpen(true)} className="text-sm underline">
          Not sure of the token counts? Count them from a sample
        </button>
        <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs text-muted">
          <span aria-hidden="true">🔒 </span>Counted in your browser, never sent
        </span>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-line bg-paper p-4">
      <p className="text-sm font-semibold">Count tokens from one typical request</p>
      <p className="mt-1 text-xs text-muted">
        Counted in your browser. Nothing you paste here is sent anywhere. It uses one standard tokenizer, so other
        providers can differ by 10 to 20 percent. Pick a typical request, not your longest.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-sm" htmlFor="sample-prompt">Typical prompt (system prompt plus user message)</label>
          <textarea
            id="sample-prompt"
            placeholder="Paste one real example of what you send the AI, for example: You are a helpful support agent. Customer says: my order has not arrived."
            name="sample-prompt"
            autoComplete="off"
            spellCheck={false}
            rows={5}
            maxLength={MAX_SAMPLE_CHARS}
            value={prompt}
            onChange={(e) => { setPrompt(e.target.value); setCounts(null); }}
            className={area}
          />
        </div>
        <div>
          <label className="text-sm" htmlFor="sample-reply">Typical reply</label>
          <textarea
            id="sample-reply"
            placeholder="Paste one real example of what the AI sends back, for example: Sorry about that! I have checked and your order ships tomorrow."
            name="sample-reply"
            autoComplete="off"
            spellCheck={false}
            rows={5}
            maxLength={MAX_SAMPLE_CHARS}
            value={reply}
            onChange={(e) => { setReply(e.target.value); setCounts(null); }}
            className={area}
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3" aria-live="polite">
        <button
          type="button"
          onClick={count}
          disabled={busy || (!prompt && !reply)}
          className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-paper transition-colors hover:bg-accent disabled:opacity-50"
        >
          {busy ? "Counting…" : "Count tokens"}
        </button>
        {counts && (
          <>
            <span className="font-mono text-sm">
              {counts.input.toLocaleString("en-US")} in · {counts.output.toLocaleString("en-US")} out
            </span>
            <button
              type="button"
              onClick={() => { onApply(counts.input, counts.output); setOpen(false); }}
              className="rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-ink"
            >
              Use these numbers
            </button>
          </>
        )}
        {failed && <span className="text-sm text-warn">Could not load the counter. Type the numbers instead.</span>}
        <button type="button" onClick={() => setOpen(false)} className="ml-auto text-sm text-muted underline">
          Close
        </button>
      </div>
    </div>
  );
}
