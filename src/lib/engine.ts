import { MODELS, findModel, type Model, type Tier } from "@/data/models";

export type Task =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic"
  | "writing"
  | "extraction"
  | "translation"
  | "analysis";

export type Quality = "frontier" | "good" | "cheapest";

export interface WorkloadLine {
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: Task;
  quality: Quality;
  /** 0..1 share of input tokens that is a repeated prefix (system prompt etc.). */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24 hours. */
  batchableShare: number;
}

export type Lever = "downgrade" | "routing" | "trim" | "caching" | "batch" | "committed";

export interface LeverStep {
  lever: Lever;
  saving: number;
  costAfter: number;
  note: string;
  /** The model mix after this step, so the report can show the exact price rows behind it. */
  plan: { modelId: string; share: number }[];
}

export interface LineResult {
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  steps: LeverStep[];
  recommendation: { modelId: string; share: number }[];
}

// Assumptions, shown to the user on the results page.
export const COMMITTED_DISCOUNT = 0.2; // brief: Meterline gives a flat 20% off list price
export const ROUTING_EASY_SHARE = 0.5; // half of requests are simple enough for a small model

// Trim: send fewer tokens. Deliberately far below the published results (see LEVER_SOURCES.md).
export const TRIM_INPUT_CUT = 0.15; // 15% fewer input tokens, only for prompts of 500+ tokens
export const TRIM_OUTPUT_CUT = 0.2; // 20% fewer output tokens, only where answers are prose
const TRIM_OUTPUT_TASKS: Task[] = ["chat", "summarisation", "rag", "writing", "analysis"];

/** The share of tokens that trimming removes for this line. Zero where trimming would risk the result. */
export function trimCuts(line: WorkloadLine): { input: number; output: number } {
  return {
    input: line.inputTokens >= 500 ? TRIM_INPUT_CUT : 0,
    output: TRIM_OUTPUT_TASKS.includes(line.task) && line.outputTokens >= 100 ? TRIM_OUTPUT_CUT : 0,
  };
}

// Minimum tier per task for "good enough". Evidence and judgment calls: MODEL_TIERS.md.
const MIN_TIER_GOOD: Record<Task, Tier> = {
  classification: 3,
  extraction: 3,
  summarisation: 3,
  writing: 2,
  translation: 2,
  analysis: 2,
  chat: 2,
  rag: 2,
  code: 2,
  agentic: 2,
};

export function requiredTier(task: Task, quality: Quality): Tier {
  if (quality === "frontier") return 1;
  const good = MIN_TIER_GOOD[task];
  return quality === "good" ? good : ((Math.min(3, good + 1)) as Tier);
}

interface Slice {
  model: Model;
  share: number; // share of requests, slices sum to 1
}

interface Opts {
  trim: boolean;
  cache: boolean;
  batch: boolean;
  committed: boolean;
}

const PLAIN: Opts = { trim: false, cache: false, batch: false, committed: false };

/** A model can only be recommended if the line's prompt fits its input limit. */
export function fitsContext(m: Model, line: WorkloadLine): boolean {
  return line.inputTokens <= m.maxInput;
}

function perRequest(m: Model, line: WorkloadLine, o: Opts): number {
  // Only credit caching if the model has a cache price lower than its normal input price.
  const canCache = o.cache && m.cachedInput !== undefined && m.cachedInput < m.input;
  const cachedShare = canCache ? line.cachedPrefixShare : 0;
  const inputPrice = (1 - cachedShare) * m.input + cachedShare * (m.cachedInput ?? m.input);
  const cut = o.trim ? trimCuts(line) : { input: 0, output: 0 };
  const inTokens = line.inputTokens * (1 - cut.input);
  const outTokens = line.outputTokens * (1 - cut.output);
  const base = (inTokens * inputPrice + outTokens * m.output) / 1e6;
  const batchOff = o.batch ? line.batchableShare * m.batchDiscount : 0;
  return base * (1 - batchOff);
}

function monthlyCost(plan: Slice[], line: WorkloadLine, o: Opts): number {
  const total = plan.reduce(
    (sum, s) => sum + s.share * perRequest(s.model, line, o) * line.requestsPerMonth,
    0,
  );
  return o.committed ? total * (1 - COMMITTED_DISCOUNT) : total;
}

/**
 * Levers run in a fixed order, and each lever's saving is measured on the cost left by the
 * levers before it, so savings can never be counted twice:
 *   1 downgrade -> 2 routing -> 3 trim -> 4 caching -> 5 batch -> 6 committed capacity.
 * Model changes come first, so caching/batch are only credited on the model we recommend
 * (not on one we just replaced), and the 20% commit discount applies to what is left.
 */
const toIds = (p: Slice[]) => p.map((s) => ({ modelId: s.model.id, share: s.share }));

export function analyseLine(line: WorkloadLine): LineResult {
  const current = findModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const need = requiredTier(line.task, line.quality);
  const currentCost = monthlyCost([{ model: current, share: 1 }], line, PLAIN);
  const steps: LeverStep[] = [];
  let plan: Slice[] = [{ model: current, share: 1 }];
  let opts: Opts = { ...PLAIN };
  let running = currentCost;

  const record = (lever: Lever, nextPlan: Slice[], nextOpts: Opts, note: string) => {
    const after = monthlyCost(nextPlan, line, nextOpts);
    // A lever that would not help is skipped, so a step never shows a negative saving.
    if (after < running) {
      steps.push({ lever, saving: running - after, costAfter: after, note, plan: toIds(nextPlan) });
      plan = nextPlan;
      opts = nextOpts;
      running = after;
    } else {
      steps.push({ lever, saving: 0, costAfter: running, note: "No saving available.", plan: toIds(plan) });
    }
  };

  // 1. Downgrade: cheapest model whose tier meets the requirement and whose context fits the prompt.
  // If nothing fits, the current model stays (it already runs this prompt).
  const cheapestOk =
    MODELS.filter((m) => m.tier !== undefined && m.tier <= need && fitsContext(m, line)).sort(
      (a, b) => monthlyCost([{ model: a, share: 1 }], line, PLAIN) - monthlyCost([{ model: b, share: 1 }], line, PLAIN),
    )[0] ?? current;
  record("downgrade", [{ model: cheapestOk, share: 1 }], opts, `Switch to ${cheapestOk.name}.`);

  // 2. Routing: send an easy share to the cheapest light model. Skipped for "must stay
  // frontier" and for multi-step agents, where mixing models can break consistency.
  const mainModel = plan[0].model;
  const small = MODELS.filter((m) => m.tier === 3 && fitsContext(m, line)).sort(
    (a, b) => monthlyCost([{ model: a, share: 1 }], line, PLAIN) - monthlyCost([{ model: b, share: 1 }], line, PLAIN),
  )[0];
  if (line.quality !== "frontier" && line.task !== "agentic" && small && small.id !== mainModel.id) {
    record(
      "routing",
      [
        { model: mainModel, share: 1 - ROUTING_EASY_SHARE },
        { model: small, share: ROUTING_EASY_SHARE },
      ],
      opts,
      `Route ${ROUTING_EASY_SHARE * 100}% of easy requests to ${small.name}.`,
    );
  } else {
    steps.push({ lever: "routing", saving: 0, costAfter: running, note: "Not applicable.", plan: toIds(plan) });
  }

  // 3. Trim: fewer tokens through tighter prompts and shorter answers, priced on the final model mix.
  record("trim", plan, { ...opts, trim: true }, "Trim wasted words from prompts and cap answer length.");

  // 4. Caching: only on the models in the final plan.
  // shortcut: assumes a high cache hit rate and ignores the one-off cache-write premium.
  record("caching", plan, { ...opts, cache: true }, "Cache the repeated prefix.");

  // 5. Batch.
  record("batch", plan, { ...opts, batch: true }, "Batch the requests that can wait.");

  // 6. Committed capacity.
  record("committed", plan, { ...opts, committed: true }, `Meterline commit, flat ${COMMITTED_DISCOUNT * 100}% off.`);

  return {
    currentMonthly: currentCost,
    optimisedMonthly: running,
    monthlySavings: currentCost - running,
    annualSavings: (currentCost - running) * 12,
    steps,
    recommendation: plan.map((s) => ({ modelId: s.model.id, share: s.share })),
  };
}

export interface ModelOption {
  modelId: string;
  name: string;
  tier: Tier;
  monthly: number;
  savingVsCurrent: number;
  isCurrent: boolean;
  tradeoff: string;
}

const TIER_NAME: Record<Tier, string> = { 1: "frontier", 2: "strong", 3: "light" };

export interface ModelPrice {
  modelId: string;
  name: string;
  tier?: Tier;
  fits: boolean;
  /** Plain list-price monthly cost for this line, with no levers applied. */
  monthly: number;
}

/** Every priced model for a line, cheapest first. Unrated models are listed but never recommended. */
export function allModelPrices(line: WorkloadLine): ModelPrice[] {
  return MODELS.map((m) => ({
    modelId: m.id,
    name: m.name,
    tier: m.tier,
    fits: fitsContext(m, line),
    monthly: monthlyCost([{ model: m, share: 1 }], line, PLAIN),
  })).sort((a, b) => a.monthly - b.monthly);
}

/** The cheapest rated models that meet the line's quality need, with the trade-off for each. */
export function topOptions(line: WorkloadLine, n = 3): ModelOption[] {
  const current = findModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const need = requiredTier(line.task, line.quality);
  const cost = (m: Model) => monthlyCost([{ model: m, share: 1 }], line, PLAIN);
  const currentCost = cost(current);
  return MODELS.filter((m): m is Model & { tier: Tier } => m.tier !== undefined && m.tier <= need && fitsContext(m, line))
    .sort((a, b) => cost(a) - cost(b))
    .slice(0, n)
    .map((m) => {
      const sameProvider = m.provider === current.provider;
      const quality =
        m.tier < need
          ? `Higher quality (${TIER_NAME[m.tier]}) than this job needs.`
          : `Meets the ${TIER_NAME[need]} quality this job needs.`;
      const move = m.id === current.id
        ? "Your current model."
        : sameProvider
          ? "Same provider, so an easy swap."
          : "Different provider, so it needs an API integration change.";
      return {
        modelId: m.id,
        name: m.name,
        tier: m.tier,
        monthly: cost(m),
        savingVsCurrent: currentCost - cost(m),
        isCurrent: m.id === current.id,
        tradeoff: `${quality} ${move}`,
      };
    });
}
