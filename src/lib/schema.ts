import { z } from "zod";
import { findModel } from "@/data/models";

// Skip zod's "can I use new Function?" probe. Our Content-Security-Policy forbids eval, and the probe
// would be logged as a violation even though it is caught. Validation is identical, just not JIT-compiled.
z.config({ jitless: true });

export const TASKS = ["chat", "writing", "code", "summarisation", "rag", "classification", "extraction", "translation", "analysis", "agentic"] as const;
export const QUALITIES = ["frontier", "good", "cheapest"] as const;

export const LINE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;
export type LineField = (typeof LINE_FIELDS)[number];

// The single definition of a valid workload line. Used for the manual form, the AI intake
// output, share links and the lead endpoint, so nothing unchecked reaches the engine.
export const LineSchema = z.object({
  modelId: z.string().refine((id) => findModel(id) !== undefined, "unknown model id"),
  requestsPerMonth: z.number().min(0).max(1_000_000_000),
  inputTokens: z.number().min(0).max(1_000_000),
  outputTokens: z.number().min(0).max(128_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const WorkloadSchema = z.array(LineSchema).min(1).max(10);

// What the AI is asked to return: a line plus a label and the fields it had to guess.
export const IntakeLineSchema = LineSchema.extend({
  label: z.string().max(80),
  inferred: z.array(z.enum(LINE_FIELDS)),
});
export const IntakeSchema = z.object({ lines: z.array(IntakeLineSchema).min(1).max(6) });
export type IntakeLine = z.infer<typeof IntakeLineSchema>;

export const SPEND_BANDS = ["under-100", "100-1k", "1k-10k", "over-10k"] as const;

export const LeadSchema = z.object({
  email: z.email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  kind: z.enum(["report", "price-alert"]),
  wantsCall: z.boolean().optional(),
  token: z.string().regex(/^[A-Za-z0-9_-]{1,3000}$/),
  // Honeypot: real users never fill this in.
  website: z.string().max(200).optional(),
});
