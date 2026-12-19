"use client";

import { TokenCounter } from "@/components/TokenCounter";
import { useEffect, useMemo, useState } from "react";
import { EXAMPLE_DESCRIPTION, EXAMPLE_LINES } from "@/data/example";
import { MODELS, type Provider } from "@/data/models";
import {
  MAX_LINES,
  blankLine,
  fromIntakeLine,
  fromWorkloadLine,
  isFormLine,
  toWorkloadLine,
  type FormLine,
} from "@/lib/form";
import { MAX_INTAKE_CHARS } from "@/lib/intake";
import { MAX_MONTHLY_SPEND_USD, analyseWorkload, formatUsd, formatUsdRange, withinSpendCap, type WorkloadReport } from "@/lib/report";
import { IntakeSchema, QUALITIES, TASKS, type LineField } from "@/lib/schema";
import { encodeWorkload } from "@/lib/share";
import { liveEstimate } from "@/lib/live";
import { readDescription } from "@/lib/localIntake";
import { LeadForm } from "./LeadForm";
import { ResultsView } from "./ResultsView";

const STORAGE_KEY = "tokentrim:v1";

const PROVIDER_LABEL: Record<Provider, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  "open-weight": "Open-weight (DeepInfra)",
};

const TASK_LABEL: Record<(typeof TASKS)[number], string> = {
  chat: "Answering questions (chat)",
  writing: "Writing emails, ads or articles",
  code: "Writing code",
  summarisation: "Summarising text",
  rag: "Answering from your own documents",
  classification: "Sorting or labelling things",
  extraction: "Pulling details out of text (names, dates, amounts)",
  translation: "Translating text",
  analysis: "Analysing data or writing reports",
  agentic: "Doing multi-step jobs on its own",
};

const QUALITY_LABEL: Record<(typeof QUALITIES)[number], string> = {
  frontier: "The very best, no compromise",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
};

// Typical request sizes, so most people never need to know what a token is.
const SIZES = [
  { id: "short", label: "Short: a quick question and answer", input: 300, output: 150 },
  { id: "medium", label: "Medium: a page or two of text", input: 1500, output: 400 },
  { id: "long", label: "Long: a big document or a long chat", input: 6000, output: 800 },
] as const;

function Help({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-xs text-muted">{children}</p>;
}

const DESCRIBE_IDEAS = [
  { label: "Customer support bot", text: "Our support chatbot answers about 20,000 customer questions a month. It uses ChatGPT and replies are short." },
  { label: "Summarising documents", text: "We summarise about 5,000 long reports a month with Claude. Each report is around ten pages." },
  { label: "Writing code", text: "Our developers use an AI coding assistant, roughly 50,000 requests a month, mostly writing and fixing code." },
  { label: "Translating text", text: "We translate about 8,000 product descriptions a month from English into five languages." },
  { label: "Reading invoices", text: "Every month we pull supplier names, dates and amounts out of about 20,000 invoices." },
  { label: "Sorting emails", text: "Every night an AI sorts about 100,000 emails into categories. Nothing about it is urgent." },
] as const;

interface Saved {
  lines: FormLine[];
  text: string;
}

// Form state survives a reload. Saved data is checked before it is trusted.
function load(): Saved | null {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (d?.v !== 1 || !Array.isArray(d.lines) || d.lines.length < 1 || d.lines.length > MAX_LINES) return null;
    if (!d.lines.every(isFormLine) || typeof d.text !== "string") return null;
    return { lines: d.lines, text: d.text.slice(0, MAX_INTAKE_CHARS) };
  } catch {
    return null;
  }
}

type Intake = { state: "idle" | "loading" } | { state: "ok"; local?: boolean; notes?: string[] } | { state: "failed"; message: string };

const input = "mt-1 w-full rounded-lg border border-line bg-paper px-3 py-2";

function Label({ id, guessed, children }: { id: string; guessed: boolean; children: string }) {
  return (
    <label htmlFor={id} className="text-sm">
      {children}
      {guessed && <span className="ml-2 rounded bg-warn-soft px-1.5 py-0.5 text-xs font-medium text-warn">guessed</span>}
    </label>
  );
}

function LineEditor({
  line,
  index,
  canRemove,
  onChange,
  onRemove,
}: {
  line: FormLine;
  index: number;
  canRemove: boolean;
  onChange: (next: FormLine) => void;
  onRemove: () => void;
}) {
  const guessed = (f: LineField) => line.inferred.includes(f);
  // Editing a guessed field confirms it, so it stops being marked as a guess.
  const set = <K extends keyof FormLine>(key: K, value: FormLine[K], field: LineField) =>
    onChange({ ...line, [key]: value, inferred: line.inferred.filter((f) => f !== field) });

  const cls = (f: LineField) => `${input} ${guessed(f) ? "border-warn bg-warn-soft" : ""}`;
  const id = (n: string) => `${n}-${line.id}`;

  const providers = Object.keys(PROVIDER_LABEL) as Provider[];

  return (
    <fieldset className="rounded-2xl border border-line bg-card p-5">
      <legend className="px-2 font-display text-lg font-semibold">
        Line {index + 1}
        {line.label ? `: ${line.label}` : ""}
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label id={id("model")} guessed={guessed("modelId")}>Which AI model do you use today?</Label>
          <select id={id("model")} className={cls("modelId")} value={line.modelId} onChange={(e) => set("modelId", e.target.value, "modelId")}>
            {providers.map((p) => (
              <optgroup key={p} label={PROVIDER_LABEL[p]}>
                {MODELS.filter((m) => m.provider === p).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <Help>Pick the closest one if yours is not listed. Names like ChatGPT, Claude and Gemini are the AI’s makers.</Help>
        </div>
        <div>
          <Label id={id("req")} guessed={guessed("requestsPerMonth")}>How many times a month is it used?</Label>
          <input id={id("req")} name="req" placeholder="for example 40000" autoComplete="off" spellCheck={false} className={cls("requestsPerMonth")} inputMode="numeric" value={line.requests} onChange={(e) => set("requests", e.target.value, "requestsPerMonth")} />
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Quick picks for monthly use">
            {[["1,000", "1000"], ["10,000", "10000"], ["100,000", "100000"], ["1 million", "1000000"]].map(([label, v]) => (
              <button key={v} type="button" onClick={() => set("requests", v, "requestsPerMonth")} className="rounded-full border border-line px-2.5 py-0.5 text-xs hover:border-ink">
                {label}
              </button>
            ))}
          </div>
          <Help>Each question, chat or document counts as one. Not sure? Tap a guess.</Help>
        </div>
        <div>
          <Label id={id("task")} guessed={guessed("task")}>What is it used for?</Label>
          <select id={id("task")} className={cls("task")} value={line.task} onChange={(e) => set("task", e.target.value as FormLine["task"], "task")}>
            {TASKS.map((t) => (
              <option key={t} value={t}>{TASK_LABEL[t]}</option>
            ))}
          </select>
        </div>
      </div>

      <details
        className="mt-4 rounded-xl border border-line bg-paper p-4"
        open={
          (["inputTokens", "outputTokens", "cachedPrefixShare", "batchableShare"] as LineField[]).some(guessed) || undefined
        }
      >
        <summary className="cursor-pointer text-sm font-semibold">More options (optional)</summary>
        <p className="mt-2 text-xs text-muted">
          Skip all of this and we assume a medium-sized request, good-enough quality, nothing repeated and nothing that can
          wait. The report always states what it assumed.
        </p>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <Label id={id("size")} guessed={guessed("inputTokens") || guessed("outputTokens")}>How big is a typical request?</Label>
          <select
            id={id("size")}
            className={`${input} ${guessed("inputTokens") || guessed("outputTokens") ? "border-warn bg-warn-soft" : ""}`}
            value={SIZES.find((z) => String(z.input) === line.input && String(z.output) === line.output)?.id ?? "custom"}
            onChange={(e) => {
              const z = SIZES.find((x) => x.id === e.target.value);
              if (!z) return;
              onChange({
                ...line,
                input: String(z.input),
                output: String(z.output),
                inferred: line.inferred.filter((f) => f !== "inputTokens" && f !== "outputTokens"),
              });
            }}
          >
            {!SIZES.some((z) => String(z.input) === line.input && String(z.output) === line.output) && (
              <option value="custom">Your own numbers ({line.input || "?"} in, {line.output || "?"} out)</option>
            )}
            {SIZES.map((z) => (
              <option key={z.id} value={z.id}>{z.label}</option>
            ))}
          </select>
        </div>
        <div>
          <Label id={id("quality")} guessed={guessed("quality")}>How good must the answers be?</Label>
          <select id={id("quality")} className={cls("quality")} value={line.quality} onChange={(e) => set("quality", e.target.value as FormLine["quality"], "quality")}>
            {QUALITIES.map((q) => (
              <option key={q} value={q}>{QUALITY_LABEL[q]}</option>
            ))}
          </select>
        </div>
          <div>
            <Label id={id("in")} guessed={guessed("inputTokens")}>Exact size of what you send (tokens)</Label>
            <input id={id("in")} name="in" placeholder="for example 1500" autoComplete="off" spellCheck={false} className={cls("inputTokens")} inputMode="numeric" value={line.input} onChange={(e) => set("input", e.target.value, "inputTokens")} />
            <Help>A token is about three-quarters of a word.</Help>
          </div>
          <div>
            <Label id={id("out")} guessed={guessed("outputTokens")}>Exact size of the answer (tokens)</Label>
            <input id={id("out")} name="out" placeholder="for example 400" autoComplete="off" spellCheck={false} className={cls("outputTokens")} inputMode="numeric" value={line.output} onChange={(e) => set("output", e.target.value, "outputTokens")} />
          </div>
          <div>
            <Label id={id("cache")} guessed={guessed("cachedPrefixShare")}>How much of each request is the same every time? (%)</Label>
            <input id={id("cache")} name="cache" placeholder="for example 60, or 0 if none" autoComplete="off" spellCheck={false} className={cls("cachedPrefixShare")} inputMode="numeric" value={line.cachePct} onChange={(e) => set("cachePct", e.target.value, "cachedPrefixShare")} />
            <Help>For example, standing instructions you send every time. Providers charge less to reuse that text.</Help>
          </div>
          <div>
            <Label id={id("batch")} guessed={guessed("batchableShare")}>How much of the work is not urgent? (%)</Label>
            <input id={id("batch")} name="batch" placeholder="for example 30, or 0 if none" autoComplete="off" spellCheck={false} className={cls("batchableShare")} inputMode="numeric" value={line.batchPct} onChange={(e) => set("batchPct", e.target.value, "batchableShare")} />
            <Help>Work that can wait up to a day can run in a cheaper overnight batch.</Help>
          </div>
        </div>
      <TokenCounter
        onApply={(i, o) =>
          onChange({
            ...line,
            // Only overwrite what was actually counted; an empty box must not zero the other field.
            input: i > 0 ? String(i) : line.input,
            output: o > 0 ? String(o) : line.output,
            inferred: line.inferred.filter((f) => !(f === "inputTokens" && i > 0) && !(f === "outputTokens" && o > 0)),
          })
        }
      />
      </details>
      {canRemove && (
        <button type="button" onClick={onRemove} className="mt-3 text-sm text-muted underline">
          Remove this line
        </button>
      )}
    </fieldset>
  );
}

export default function Calculator() {
  const [initial] = useState(load);
  const [lines, setLines] = useState<FormLine[]>(() => initial?.lines ?? [blankLine()]);
  const [text, setText] = useState(initial?.text ?? "");
  const [intake, setIntake] = useState<Intake>({ state: "idle" });
  const [error, setError] = useState("");
  const [report, setReport] = useState<{ data: WorkloadReport; token: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, lines, text }));
    } catch {
      // Private mode or full storage: the form still works, it just will not persist.
    }
  }, [lines, text]);

  const edit = (next: FormLine[]) => {
    setLines(next);
    setReport(null);
    setError("");
  };

  // When the AI is off, busy or wrong, a simple rules-based reader fills the form instead, so short
  // sentences like "I use Claude as a developer" still work. It marks every guess, like the AI does.
  function readLocally() {
    const r = readDescription(text);
    if (!r) {
      setIntake({ state: "failed", message: "We could not pick out a model, a job or a number from that. Tap an idea above, or fill in the form below." });
      return;
    }
    edit(r.lines.map(fromIntakeLine));
    setIntake({ state: "ok", local: true, notes: r.notes });
  }

  async function runIntake() {
    setIntake({ state: "loading" });
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        readLocally();
        return;
      }
      // The server already checked this. Check again: the browser should not trust any reply.
      const parsed = IntakeSchema.safeParse(body);
      if (!parsed.success) {
        readLocally();
        return;
      }
      edit(parsed.data.lines.map(fromIntakeLine));
      setIntake({ state: "ok" });
    } catch {
      readLocally();
    }
  }

  // Live estimate: recomputed shortly after typing stops, so it never flickers per keystroke.
  const [liveLines, setLiveLines] = useState(lines);
  useEffect(() => {
    const t = setTimeout(() => setLiveLines(lines), 400);
    return () => clearTimeout(t);
  }, [lines]);
  const live = useMemo(() => liveEstimate(liveLines), [liveLines]);

  function calculate() {
    const converted = lines.map(toWorkloadLine);
    const bad = converted.findIndex((c) => !c.ok);
    if (bad >= 0) {
      const c = converted[bad];
      setError(`Line ${bad + 1}: ${c.ok ? "" : c.error}`);
      setReport(null);
      return;
    }
    const valid = converted.flatMap((c) => (c.ok ? [c.line] : []));
    if (!withinSpendCap(valid)) {
      setError(`That is above ${formatUsd(MAX_MONTHLY_SPEND_USD)} a month, which is too large for a form-based estimate. Check the volumes, or ask us for a call.`);
      setReport(null);
      return;
    }
    setError("");
    setReport({ data: analyseWorkload(valid), token: encodeWorkload(valid) });
    // The report mounts on the next render; wait one frame so there is something to scroll to.
    requestAnimationFrame(() => document.getElementById("step3")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
  }

  const loadExample = () => {
    setText(EXAMPLE_DESCRIPTION);
    edit(EXAMPLE_LINES.map((e) => fromWorkloadLine(e.line, e.label)));
    setIntake({ state: "idle" });
  };

  const shareUrl = report ? `${window.location.origin}/r/${report.token}` : "";

  return (
    <div className="space-y-8">
      <section aria-labelledby="step1" className="rounded-2xl border border-line bg-card p-5">
        <h2 id="step1" className="font-display text-xl font-semibold">
          1. Describe how you use AI (optional)
        </h2>
        <p className="mt-1 text-sm text-muted">
          Say it your way. AI turns it into the form below, and you check every number before anything is calculated. Keep private details out of this box.
        </p>
        <label htmlFor="describe" className="sr-only">Describe how you use AI</label>
        <textarea
          id="describe"
          rows={3}
          maxLength={MAX_INTAKE_CHARS}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets…"
          className={`${input} mt-3`}
        />
        <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Example descriptions to start from">
          <span className="text-xs text-muted">Tap an idea:</span>
          {DESCRIBE_IDEAS.map((i) => (
            <button key={i.label} type="button" onClick={() => setText(i.text)} className="rounded-full border border-line px-2.5 py-0.5 text-xs hover:border-ink">
              {i.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={runIntake}
            disabled={!text.trim() || intake.state === "loading"}
            className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper transition-colors hover:bg-accent disabled:opacity-50"
          >
            {intake.state === "loading" ? "Reading…" : "Fill the form for me"}
          </button>
          <button type="button" onClick={loadExample} className="text-sm underline">
            Try the example
          </button>
          <span className="ml-auto text-xs text-muted">{text.length}/{MAX_INTAKE_CHARS}</span>
        </div>
        <div aria-live="polite">
          {intake.state === "ok" && (
            <div className="mt-3 rounded-lg bg-accent-soft p-3 text-sm">
              <p>
                Done{intake.local ? ", using simple built-in reading (the AI is off here)" : ""}. Values we had to guess are
                highlighted and marked guessed. Check them, then calculate.
              </p>
              {intake.notes?.map((n) => (
                <p key={n} className="mt-1 font-semibold">{n}</p>
              ))}
            </div>
          )}
          {intake.state === "failed" && (
            <p className="mt-3 rounded-lg bg-warn-soft p-3 text-sm text-warn">{intake.message}</p>
          )}
        </div>
      </section>

      <section aria-labelledby="step2" className="space-y-4">
        <h2 id="step2" className="font-display text-xl font-semibold">
          2. Check the details
        </h2>
        <p className="text-sm text-muted">
          Each line is one way you use AI, such as a support chatbot. Answer the three questions. Everything else is
          optional and has a sensible default. You can add more lines for other uses.
        </p>
        {lines.map((l, i) => (
          <LineEditor
            key={l.id}
            line={l}
            index={i}
            canRemove={lines.length > 1}
            onChange={(next) => edit(lines.map((x) => (x.id === l.id ? next : x)))}
            onRemove={() => edit(lines.filter((x) => x.id !== l.id))}
          />
        ))}
        <div className="flex flex-wrap gap-4">
          {lines.length < MAX_LINES && (
            <button type="button" onClick={() => edit([...lines, blankLine()])} className="text-sm underline">
              Add another line
            </button>
          )}
        </div>
        <div aria-live="polite">
          {error && <p className="rounded-lg bg-warn-soft p-3 text-sm text-warn">{error}</p>}
        </div>
        <div role="status" className="rounded-xl border border-line bg-paper px-4 py-3 text-sm" data-testid="live-estimate">
          {live ? (
            <>
              <span className="text-muted">Live estimate: you spend about </span>
              <strong className="font-mono">{formatUsd(live.monthly)}/mo</strong>
              <span className="text-muted"> and could save </span>
              <strong className="font-mono text-accent">{formatUsdRange(live.yearlyLow, live.yearlyHigh)}</strong>
              <span className="text-muted"> a year. Press the button for the full breakdown.</span>
            </>
          ) : (
            <span className="text-muted">Fill in how many times a month it is used, and your savings estimate appears here as you type.</span>
          )}
        </div>
        <button
          type="button"
          onClick={calculate}
          className="rounded-full bg-accent px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-ink"
        >
          Trim my bill
        </button>
      </section>

      {report && (
        <section aria-labelledby="step3" className="rise scroll-mt-6 space-y-5">
          <h2 id="step3" className="font-display text-2xl font-semibold">
            3. Your report
          </h2>
          <ResultsView report={report.data} />
          <div className="rounded-2xl border border-line bg-card p-5 text-sm">
            <p className="font-semibold">Share this report</p>
            <p className="mt-1 break-all font-mono text-xs text-muted">{shareUrl}</p>
            <div className="mt-3 flex gap-4">
              <button
                type="button"
                className="rounded-full border border-ink px-4 py-1.5"
                onClick={() => {
                  void navigator.clipboard.writeText(shareUrl).then(() => setCopied(true));
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </button>
              <a className="underline" href={`/r/${report.token}`}>
                Open public page
              </a>
            </div>
          </div>
          <LeadForm token={report.token} verdict={report.data.verdict} />
        </section>
      )}
    </div>
  );
}
