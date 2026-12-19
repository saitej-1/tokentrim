# Cost levers: what each one does and where the numbers come from

Levers run in a fixed order. Each is measured on the cost left by the ones before it, so nothing is counted twice.

| # | Lever | What it assumes | Evidence |
|---|---|---|---|
| 1 | Switch to a cheaper model | The cheapest model whose sourced quality tier meets the job and whose input limit fits the prompt | `MODEL_TIERS.md`, `PRICING_SOURCES.md` |
| 2 | Send easy jobs to a cheaper model | 50% of requests are easy enough for a light model. Skipped for "no compromise" quality and for multi-step agents | Our assumption, stated in every report |
| 3 | **Trim wasted words** | **15% fewer input tokens** (only for prompts of 500+ tokens) and **20% fewer output tokens** (only for chat, summarising and document Q&A with 100+ output tokens). Never applied to code or sorting jobs | Below |
| 4 | Reuse text you repeat | The repeated share of the prompt is billed at the provider's cached price. Assumes a high hit rate, ignores cache-write fees | Provider price pages |
| 5 | Run non-urgent work overnight | The share that can wait 24 hours gets the provider's batch discount | Provider price pages |
| 6 | Promise a minimum spend | Flat 20% off what is left. Optional, shown separately, never in the headline range | The brief |

## Why trim is set so low

- OpenAI's cost optimization guide lists using fewer input tokens and shorter outputs as core cost levers: <https://developers.openai.com/api/docs/guides/cost-optimization>
- Output tokens are priced several times higher than input tokens (about 3x to 5x on the models in `PRICING_SOURCES.md`), so shortening answers is worth more per token than shortening prompts.
- Microsoft's LLMLingua paper reports up to 20x prompt compression with about a 1.5 point accuracy drop on some benchmarks, and 3x to 9x on conversation and summarisation: <https://arxiv.org/abs/2310.05736>. That needs a compression model and engineering. We assume only 15%, which a person can reach by tidying a prompt.
- A hard cap on answer length can cut the useful part of an answer. So answers are only trimmed for prose tasks, and the result is a range whose low end leaves trim out entirely.

## Researched and deliberately not modelled

- **Semantic (response) caching.** Redis advertises up to 90% savings on cache hits, but that is a vendor figure. The savings equal the hit rate times the avoided output cost, and we found no independent hit-rate data. We will not invent one.
- **Lower reasoning effort.** Anthropic's effort documentation calls `low` and `medium` the main control for token cost where quality holds: <https://platform.claude.com/docs/build-with-claude/effort>. Whether a team uses a reasoning model, and at what setting, is not something the form asks, so it is not in the estimate.
- **Fine-tuning a small model.** Real, but it needs training data and an up-front cost the form cannot know.

Both unmodelled ideas are worth a conversation with a customer who has a high bill.
