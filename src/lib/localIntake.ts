import { MODELS } from "@/data/models";
import type { Task } from "./engine";
import { IntakeSchema, type IntakeLine, type LineField } from "./schema";

// A rules-based reader for short, loose descriptions. It runs in the browser, needs no AI and no
// key, and is used when AI intake is switched off or unavailable. Everything it had to guess is
// marked "inferred", exactly like the AI path, so the user checks it before calculating.

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]+/g, " ").trim();
const words = (s: string) => norm(s).split(" ").filter(Boolean);

// How many models contain each word: rare words (astra, haiku) identify a model, common ones (gpt) do not.
const modelWords = MODELS.map((m) => ({ m, w: new Set([...words(m.id.replace(/-/g, " ")), ...words(m.name)].filter((x) => x !== "deepinfra")) }));
const df = new Map<string, number>();
for (const { w } of modelWords) for (const t of w) df.set(t, (df.get(t) ?? 0) + 1);
const weight = (t: string) => (/^[a-z]+$/.test(t) ? 1.5 : 1) / (df.get(t) ?? 1);

// Brand names with no model number: a sensible mid-range pick, always flagged as a guess.
const FAMILY: [RegExp, string][] = [
  [/\b(chat ?gpt|openai|gpt)\b/, "gpt-4o"],
  [/\b(claude|anthropic)\b/, "claude-sonnet-5.5"],
  [/\b(gemini|google|bard)\b/, "gemini-3.1-pro-preview"],
  [/\bmistral\b/, "mistral-large-4"],
  [/\bdeepseek\b/, "deepseek-v4-pro"],
  [/\b(llama|meta)\b/, "llama-3.3-70b"],
  [/\bqwen\b/, "qwen3-235b-a22b"],
];

function findModel(text: string): { id: string; guessed: boolean } | null {
  const t = new Set(words(text));
  let best: { id: string; score: number; exact: boolean } | null = null;
  for (const { m, w } of modelWords) {
    let score = 0;
    let rare = false;
    for (const x of w) if (t.has(x)) { score += weight(x); if ((df.get(x) ?? 99) <= 3) rare = true; }
    if (!rare) continue;
    for (const x of w) if (!t.has(x)) score -= 0.1; // prefer the model with the fewest words left over
    const exact = [...w].every((x) => t.has(x));
    if (!best || score > best.score) best = { id: m.id, score, exact };
  }
  if (best && best.score >= 0.6) return { id: best.id, guessed: !best.exact };
  const lower = norm(text);
  for (const [re, id] of FAMILY) if (re.test(lower)) return { id, guessed: true };
  return null;
}

// Order matters when two jobs score the same: the more specific one comes first.
const TASK_WORDS: [Task, RegExp][] = [
  ["agentic", /\b(agents?|autonomous|multi step|workflows?|automation|automate)\b/],
  ["code", /\b(code|coding|coder|developers?|devs?|programm\w+|software|front ?end|back ?end|engineers?|debug\w*|github|copilot|cursor)\b/],
  ["translation", /\b(translat\w+|locali[sz]\w+|multilingual|languages?)\b/],
  ["extraction", /\b(extract\w*|pull\w* out|pars\w+|invoices?|receipts?|forms?|data entry|structured data)\b/],
  ["summarisation", /\b(summar\w+|digest|condense|tl dr|minutes)\b/],
  ["rag", /\b(documents?|docs|knowledge base|pdfs?|policy|policies|faq|search|handbook|wiki|ask questions about)\b/],
  ["classification", /\b(classif\w+|sort\w*|tag\w*|label\w*|categor\w+|triage|spam|moderat\w+)\b/],
  ["writing", /\b(writ(?:e|es|ing|er|ers)|copywrit\w+|marketing|blogs?|articles?|content|emails?|ads?|newsletters?|drafts?|social posts?)\b/],
  ["analysis", /\b(analy[sz]\w+|research|forecast\w*|insights?|data science|spreadsheets?|statistics|financial)\b/],
  ["chat", /\b(chat\w*|support|bot|assistant|customers?|questions?|answers?|reply|replies|help)\b/],
];

const NOUNS = "chats?|requests?|questions?|tickets?|emails?|documents?|docs|reports?|messages?|calls?|queries|query|prompts?|conversations?|customers?|orders?|reviews?|articles?|pages?|files?|images?|tasks?|jobs?|items?|records?|sessions?|times|summaries|translations?|invoices?|cases?|posts?|comments?|transcripts?";
const PEOPLE = "developers?|devs?|engineers?|employees?|people|staff|team members|users|agents|analysts|writers|designers|students|teachers";
const MULT: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6 };
const WORKDAYS = 22;
const PER_PERSON_DAY = { code: 40, other: 15 };

const toNumber = (n: string, unit?: string) => Number(n.replace(/,/g, "")) * (unit ? MULT[unit] ?? 1 : 1);

function perMonth(count: number, period: string | undefined): number {
  if (period === "day") return count * 30;
  if (period === "week") return Math.round(count * 4.33);
  if (period === "year") return Math.round(count / 12);
  return count;
}

function volume(seg: string, task: Task, firstPerson: boolean): { n: number; guessed: boolean } {
  const s = seg.toLowerCase();
  const period =
    s.match(/\b(?:per|a|an|each|every|\/)\s*(day|week|month|year)\b/)?.[1] ??
    (/\bdaily\b/.test(s) ? "day" : /\bweekly\b/.test(s) ? "week" : /\byearly|annually\b/.test(s) ? "year" : undefined);
  const noun = s.match(new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s*(k|m|million|thousand)?\\s+(?:\\w+\\s+){0,2}?(?:${NOUNS})\\b`));
  if (noun) return { n: Math.round(perMonth(toNumber(noun[1], noun[2]), period)), guessed: false };
  const people = s.match(new RegExp(`(\\d[\\d,]*)\\s*(k)?\\s+(?:\\w+\\s+)?(?:${PEOPLE})\\b`));
  const perDay = task === "code" ? PER_PERSON_DAY.code : PER_PERSON_DAY.other;
  if (people) return { n: toNumber(people[1], people[2]) * perDay * WORKDAYS, guessed: true };
  const bare = s.match(/(\d[\d,]*(?:\.\d+)?)\s*(k|m|million|thousand)?\s*(?:a|per|each|\/)\s*(day|week|month|year)\b/);
  if (bare) return { n: Math.round(perMonth(toNumber(bare[1], bare[2]), bare[3])), guessed: false };
  if (firstPerson) return { n: perDay * WORKDAYS, guessed: true };
  return { n: 10_000, guessed: true };
}

const SIZE: Record<Task, [number, number]> = {
  chat: [1500, 400],
  writing: [500, 700],
  extraction: [800, 150],
  translation: [600, 650],
  analysis: [4000, 900],
  classification: [400, 20],
  summarisation: [6000, 800],
  code: [2000, 700],
  rag: [4000, 500],
  agentic: [5000, 1000],
};
const LABEL: Record<Task, string> = {
  chat: "Chat or questions",
  writing: "Writing",
  extraction: "Pulling out details",
  translation: "Translating",
  analysis: "Analysis and reports",
  classification: "Sorting or labelling",
  summarisation: "Summarising",
  code: "Writing code",
  rag: "Answering from documents",
  agentic: "Multi-step jobs",
};

function pickTask(s: string): { task: Task; guessed: boolean } {
  let best: { task: Task; n: number } | null = null;
  for (const [task, re] of TASK_WORDS) {
    const n = (s.match(new RegExp(re.source, "g")) ?? []).length;
    if (n > 0 && (!best || n > best.n)) best = { task, n };
  }
  return best ? { task: best.task, guessed: false } : { task: "chat", guessed: true };
}

export interface LocalReading {
  lines: IntakeLine[];
  notes: string[];
}

/** Reads a plain-English description. Null if nothing useful (no model, job or number) was found. */
export function readDescription(text: string): LocalReading | null {
  const clean = text.trim().slice(0, 1000);
  if (!clean) return null;
  const firstPerson = /\b(i|i'm|im|my|me)\b/i.test(clean);
  const textModel = findModel(clean);
  const segments = clean.split(/[.;]+(?=\s|$)|\n+|,?\s+(?:and also|also|plus|and)\s+(?=(?:a|an|the|our|my|we|another)\b)/i).map((x) => x.trim()).filter(Boolean);
  const lines: IntakeLine[] = [];
  const notes: string[] = [];

  for (const seg of segments.slice(0, 6)) {
    const own = findModel(seg);
    const model = own ?? textModel;
    const { task, guessed: taskGuessed } = pickTask(norm(seg));
    const hasNumber = /\d/.test(seg);
    if (!own && !hasNumber && taskGuessed) continue; // nothing in this sentence to read
    const vol = volume(seg, task, firstPerson);
    const [inTok, outTok] = SIZE[task];
    const lower = seg.toLowerCase();
    const inferred: LineField[] = ["inputTokens", "outputTokens"];
    if (!model || model.guessed) inferred.push("modelId");
    if (vol.guessed) inferred.push("requestsPerMonth");
    if (taskGuessed) inferred.push("task");
    const quality = /\b(best|top|frontier|no compromise|critical|must be accurate|highest quality)\b/.test(lower)
      ? "frontier"
      : /\b(cheap|cheapest|budget|low cost)\b/.test(lower)
        ? "cheapest"
        : "good";
    lines.push({
      label: LABEL[task],
      modelId: model?.id ?? "gpt-4o",
      requestsPerMonth: Math.min(vol.n, 1e9),
      inputTokens: inTok,
      outputTokens: outTok,
      task,
      quality,
      cachedPrefixShare: /\b(system prompt|same instructions|template|boilerplate)\b/.test(lower) ? 0.5 : 0,
      batchableShare: /\b(nightly|overnight|batch|not urgent|background|offline)\b/.test(lower) ? 1 : 0,
      inferred,
    });
    if (model?.guessed) {
      const m = MODELS.find((x) => x.id === model.id)!;
      notes.push(`We matched your wording to ${m.name}. Check the model is the one you use.`);
    }
  }
  if (lines.length === 0) return null;
  const parsed = IntakeSchema.safeParse({ lines });
  return parsed.success ? { lines: parsed.data.lines, notes: [...new Set(notes)] } : null;
}
