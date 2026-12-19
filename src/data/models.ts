// Prices are USD per 1M tokens, standard tier, read from official pages on 2026-12-15.
// Every row traces to PRICING_SOURCES.md. Add more rows from there as needed.
//
// `tier` (1 = frontier, 2 = strong, 3 = light) comes from MODEL_TIERS.md. A model without a
// tier is "unrated": we price it as a visitor's current model but never recommend it.

export type Provider =
  | "anthropic"
  | "openai"
  | "google"
  | "mistral"
  | "deepseek"
  | "open-weight";

export type Tier = 1 | 2 | 3;

export interface Model {
  id: string;
  provider: Provider;
  name: string;
  input: number;
  output: number;
  /** Price for cached input tokens. Missing = provider shows no cache price. */
  cachedInput?: number;
  /** Fraction off for batch (0.5 = 50% off). 0 = no batch price published. */
  batchDiscount: number;
  /** Largest prompt, in tokens, the provider's page says the model accepts (MODEL_TIERS.md has the sources). */
  maxInput: number;
  /** Missing = unrated (see MODEL_TIERS.md). */
  tier?: Tier;
}

export const MODELS: Model[] = [
  // Anthropic
  { id: "claude-fable-5.2", provider: "anthropic", name: "Claude Fable 5.2", input: 8, output: 40, cachedInput: 0.2, batchDiscount: 0.5, maxInput: 1_000_000, tier: 1 },
  { id: "claude-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5", input: 4, output: 20, cachedInput: 0.2, batchDiscount: 0.5, maxInput: 1_000_000, tier: 1 },
  { id: "claude-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5", input: 2, output: 10, cachedInput: 0.1, batchDiscount: 0.5, maxInput: 1_000_000, tier: 2 },
  { id: "claude-sonnet-4.6", provider: "anthropic", name: "Claude Sonnet 4.6", input: 3, output: 15, cachedInput: 0.3, batchDiscount: 0.5, maxInput: 1_000_000 },
  // Haiku 5.5 has a higher rate for prompts over 100k tokens; this is the up-to-100k rate.
  { id: "claude-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5", input: 0.1, output: 0.5, cachedInput: 0.01, batchDiscount: 0.5, maxInput: 1_000_000, tier: 3 },
  { id: "claude-haiku-4.5", provider: "anthropic", name: "Claude Haiku 4.5", input: 1, output: 5, cachedInput: 0.1, batchDiscount: 0.5, maxInput: 200_000 },

  // OpenAI (short-context rates, up to 272K input tokens)
  { id: "gpt-6.3-astra", provider: "openai", name: "gpt-6.3-astra", input: 8, output: 40, cachedInput: 0.4, batchDiscount: 0.5, maxInput: 1_050_000, tier: 1 },
  { id: "gpt-5.5", provider: "openai", name: "gpt-5.5", input: 5, output: 30, cachedInput: 0.5, batchDiscount: 0.5, maxInput: 1_050_000 },
  { id: "gpt-6.2-sol", provider: "openai", name: "gpt-6.2-sol", input: 2, output: 10, cachedInput: 0.1, batchDiscount: 0.5, maxInput: 1_050_000, tier: 2 },
  { id: "gpt-6.1-terra", provider: "openai", name: "gpt-6.1-terra", input: 1, output: 5, cachedInput: 0.05, batchDiscount: 0.5, maxInput: 1_050_000, tier: 2 },
  { id: "gpt-5.4", provider: "openai", name: "gpt-5.4", input: 2.5, output: 15, cachedInput: 0.25, batchDiscount: 0.5, maxInput: 1_050_000 },
  { id: "gpt-4.1", provider: "openai", name: "gpt-4.1", input: 2, output: 8, cachedInput: 0.5, batchDiscount: 0.5, maxInput: 1_047_576 },
  { id: "gpt-4o", provider: "openai", name: "gpt-4o", input: 2.5, output: 10, cachedInput: 1.25, batchDiscount: 0.5, maxInput: 128_000 },
  { id: "gpt-6-luna", provider: "openai", name: "gpt-6-luna", input: 0.1, output: 0.5, cachedInput: 0.01, batchDiscount: 0.5, maxInput: 1_050_000, tier: 3 },
  { id: "gpt-5.4-mini", provider: "openai", name: "gpt-5.4-mini", input: 0.75, output: 4.5, cachedInput: 0.075, batchDiscount: 0.5, maxInput: 272_000 },
  { id: "gpt-5.4-nano", provider: "openai", name: "gpt-5.4-nano", input: 0.2, output: 1.25, cachedInput: 0.02, batchDiscount: 0.5, maxInput: 272_000 },
  { id: "gpt-4.1-mini", provider: "openai", name: "gpt-4.1-mini", input: 0.4, output: 1.6, cachedInput: 0.1, batchDiscount: 0.5, maxInput: 1_047_576 },
  { id: "gpt-4o-mini", provider: "openai", name: "gpt-4o-mini", input: 0.15, output: 0.6, cachedInput: 0.075, batchDiscount: 0.5, maxInput: 128_000 },

  // Google Gemini (prompts up to 200k where tiered).
  // Gemini 3.8 Flash price below is the one that starts 2027-01-01 (doubles from 2026-12-31).
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", input: 4, output: 20, cachedInput: 0.2, batchDiscount: 0.5, maxInput: 1_000_000, tier: 1 },
  { id: "gemini-3.1-pro-preview", provider: "google", name: "Gemini 3.1 Pro Preview", input: 2, output: 12, cachedInput: 0.2, batchDiscount: 0.5, maxInput: 1_048_576 },
  { id: "gemini-3.8-flash", provider: "google", name: "Gemini 3.8 Flash", input: 1.5, output: 7.5, cachedInput: 0.15, batchDiscount: 0.5, maxInput: 1_048_576, tier: 2 },
  { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", input: 0.3, output: 2.5, cachedInput: 0.03, batchDiscount: 0.5, maxInput: 1_048_576, tier: 3 },
  { id: "gemini-2.5-flash-lite", provider: "google", name: "Gemini 2.5 Flash-Lite", input: 0.1, output: 0.4, cachedInput: 0.01, batchDiscount: 0.5, maxInput: 1_048_576 },

  // Mistral (table price; batch is the FAQ's general "reduces the price by 50%")
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", input: 0.7, output: 2.1, cachedInput: 0.07, batchDiscount: 0.5, maxInput: 1_000_000, tier: 3 },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", input: 0.15, output: 0.6, batchDiscount: 0.5, maxInput: 256_000 },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", input: 0.1, output: 0.1, batchDiscount: 0.5, maxInput: 256_000 },

  // DeepSeek direct, peak-hour price (off-peak is half). No batch price published.
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", input: 1.32, output: 3.96, cachedInput: 0.044, batchDiscount: 0, maxInput: 1_000_000, tier: 3 },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek Flash", input: 0.3, output: 1.2, cachedInput: 0.006, batchDiscount: 0, maxInput: 1_000_000 },

  // Open-weight via DeepInfra. No cached or batch price published.
  { id: "llama-3.3-70b", provider: "open-weight", name: "Llama 3.3 70B (DeepInfra)", input: 0.1, output: 0.32, batchDiscount: 0, maxInput: 128_000 },
  { id: "qwen3-235b-a22b", provider: "open-weight", name: "Qwen3 235B A22B (DeepInfra)", input: 0.09, output: 0.55, batchDiscount: 0, maxInput: 256_000 },
  { id: "llama-4-scout", provider: "open-weight", name: "Llama 4 Scout (DeepInfra)", input: 0.1, output: 0.3, batchDiscount: 0, maxInput: 320_000 },
  { id: "llama-3.1-8b", provider: "open-weight", name: "Llama 3.1 8B (DeepInfra)", input: 0.02, output: 0.04, batchDiscount: 0, maxInput: 128_000 },
];

export function findModel(id: string): Model | undefined {
  return MODELS.find((m) => m.id === id);
}
