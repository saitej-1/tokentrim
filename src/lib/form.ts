import type { Quality, Task, WorkloadLine } from "./engine";
import { LINE_FIELDS, LineSchema, QUALITIES, TASKS, type IntakeLine, type LineField } from "./schema";

// Form state keeps everything as text so people can type freely. Conversion and checking
// happen once, when they press Calculate.
export interface FormLine {
  id: string;
  label: string;
  modelId: string;
  requests: string;
  input: string;
  output: string;
  task: Task;
  quality: Quality;
  cachePct: string;
  batchPct: string;
  /** Fields the AI guessed. A field leaves this list as soon as the user edits it. */
  inferred: LineField[];
}

export const MAX_LINES = 6;

export function blankLine(): FormLine {
  return {
    id: crypto.randomUUID(),
    label: "",
    modelId: "gpt-4o",
    requests: "",
    input: "1500",
    output: "400",
    task: "chat",
    quality: "good",
    cachePct: "0",
    batchPct: "0",
    inferred: [],
  };
}

export function fromWorkloadLine(line: WorkloadLine, label: string, inferred: LineField[] = []): FormLine {
  return {
    id: crypto.randomUUID(),
    label,
    modelId: line.modelId,
    requests: String(line.requestsPerMonth),
    input: String(line.inputTokens),
    output: String(line.outputTokens),
    task: line.task,
    quality: line.quality,
    cachePct: String(Math.round(line.cachedPrefixShare * 100)),
    batchPct: String(Math.round(line.batchableShare * 100)),
    inferred,
  };
}

export function fromIntakeLine(l: IntakeLine): FormLine {
  return fromWorkloadLine(l, l.label, l.inferred);
}

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

export type Converted = { ok: true; line: WorkloadLine } | { ok: false; error: string };

export function toWorkloadLine(f: FormLine): Converted {
  const parsed = LineSchema.safeParse({
    modelId: f.modelId,
    requestsPerMonth: num(f.requests),
    inputTokens: num(f.input),
    outputTokens: num(f.output),
    task: f.task,
    quality: f.quality,
    cachedPrefixShare: num(f.cachePct) / 100,
    batchableShare: num(f.batchPct) / 100,
  });
  if (parsed.success) return { ok: true, line: parsed.data };
  const issue = parsed.error.issues[0];
  const names: Record<string, string> = {
    requestsPerMonth: "Requests per month",
    inputTokens: "Input tokens",
    outputTokens: "Output tokens",
    cachedPrefixShare: "Repeated share",
    batchableShare: "Can-wait share",
    modelId: "Model",
  };
  const field = names[String(issue?.path[0])] ?? "A field";
  return { ok: false, error: `${field} needs a valid number in range.` };
}

// Saved data is untrusted: it may be old, edited by hand or from another version.
export function isFormLine(x: unknown): x is FormLine {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    ["id", "label", "modelId", "requests", "input", "output", "cachePct", "batchPct"].every(
      (k) => typeof o[k] === "string",
    ) &&
    (TASKS as readonly unknown[]).includes(o.task) &&
    (QUALITIES as readonly unknown[]).includes(o.quality) &&
    Array.isArray(o.inferred) &&
    o.inferred.every((f) => (LINE_FIELDS as readonly unknown[]).includes(f))
  );
}
