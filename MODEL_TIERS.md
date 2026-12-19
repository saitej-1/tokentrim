# Model tiers

Every recommendation the engine makes rests on a quality tier. A model is only ever **recommended** if it has a tier backed by a public source below. Models without a source are marked **unrated**: they can be the model a visitor uses today (we still price it), but the engine never suggests switching to them.

All sources were read on **2026-12-16**.

## Tiers

| Tier | Meaning | Rule |
|---|---|---|
| 1 | Frontier | Artificial Analysis Intelligence Index 59 or higher |
| 2 | Strong, everyday work | Index 40 to 58 |
| 3 | Light, high-volume work | Index 10 to 39 |
| unrated | Not recommended | No index score, or below 10 |

The thresholds are my judgment (see "Where I used judgment"). The scores are not.

## Sources

- **AA** — Artificial Analysis Intelligence Index, https://artificialanalysis.ai/leaderboards/models (one composite score; rows are measured at the effort level the page names, mostly "Max").
- **Arena Text** — https://arena.ai/leaderboard/text (updated Dec 15, 2026, 430 models; only the top 15 are readable).
- **Arena WebDev** — https://arena.ai/leaderboard/code/webdev (updated Dec 15, 2026, 172 models; top 15 readable).
- **Arena Agent Index** — https://arena.ai/leaderboard (overview page; top entries only).
- **Anthropic docs** — https://platform.claude.com/docs/en/about-claude/models/overview
- **OpenAI docs** — https://developers.openai.com/api/docs/models
- **Google docs** — https://aistudio.google.com/docs/models

## Placements

| Model | Tier | Evidence |
|---|---|---|
| Claude Fable 5.2 | 1 | AA 65. Arena Text 1,507 (rank 6). Anthropic docs: for the most demanding reasoning and long-running agent work. |
| gpt-6.3-astra | 1 | AA 64. Arena Text 1,549 (rank 1). OpenAI docs: flagship for the hardest projects. |
| Gemini 4 Carbon | 1 | AA 60. Arena Text 1,528 (rank 2). Google docs: strongest reasoning model. |
| Claude Opus 5.5 | 1 | AA 59. Arena Text 1,504 (rank 7). Anthropic docs: recommended starting model for most workloads. |
| gpt-6.2-sol | 2 | AA 57. OpenAI docs: go-to model for everyday work. |
| Claude Sonnet 5.5 | 2 | AA 55. Anthropic docs: best combination of speed and intelligence. |
| gpt-6.1-terra | 2 | AA 51. |
| Gemini 3.8 Flash | 2 | No AA score. Arena Text 1,496 (rank 14 of 430). **Judgment**, see below. |
| Claude Haiku 5.5 | 3 | AA 37. Anthropic docs: for high-volume tasks such as classification, extraction and routing. |
| gpt-6-luna | 3 | AA 28. OpenAI docs: most efficient model for focused, high-volume tasks. |
| Mistral Large 4 | 3 | AA 26. |
| DeepSeek V4 Pro | 3 | AA 23 (listed as "V4 Pro 0813 Max"). |
| Gemini 3.5 Flash-Lite | 3 | AA 12. Google docs: fastest, most cost-effective 3.5 model for high-throughput work. |
| Mistral Small 4 | unrated | AA lists it as "Reasoning" with index 4, below our floor of 10. |
| Every other model in the price table | unrated | No score on AA, and no readable Arena score. |

## Minimum tier by task

The user chooses a quality level. "Must stay frontier" always means tier 1. "Good enough is fine" uses the task's minimum below. "Cheapest that works" goes one tier lower (never below 3).

| Task | Minimum tier for "good enough" | Evidence |
|---|---|---|
| Classification | 3 | Anthropic and OpenAI docs name their smallest models for classification, extraction and high-volume focused work. |
| Extraction (pulling names, dates, amounts out of text) | 3 | Same docs: Anthropic names Haiku for extraction; OpenAI names its smallest models for it. |
| Summarisation | 3 | Same docs. **Judgment**: neither provider names summarisation specifically. |
| Writing (emails, ads, articles) | 2 | Same Arena Text evidence as chat: tier-3 models are not in the readable top 15. **Judgment**: no benchmark isolates marketing or email writing. |
| Translation | 2 | **Judgment**: no public benchmark found. Held at tier 2 because quality varies by language and small models are weaker outside the major ones. |
| Analysis and reports | 2 | **Judgment**: the AA Intelligence Index is a reasoning composite, which supports tier 2 as the floor. Hard analysis should use "no compromise". |
| Chat | 2 | Arena Text shows tier 1 and the tier-2 Gemini 3.8 Flash at the top. Tier-3 models are not in the readable top 15. |
| RAG / Q&A | 2 | **Judgment**: no public benchmark found for retrieval-based Q&A. Treated like chat. |
| Code generation | 2 | Arena WebDev top 9 includes Sonnet 5.5 (1,771, rank 5) and gpt-6.2-sol (1,755, rank 9). No tier-3 model is in the readable top 15. |
| Agentic / multi-step | 2 | OpenAI docs position gpt-6.2-sol for powering agents at scale. Arena's Agent Index shows only tier-1 models in its readable top entries (Fable 5.2 1,433, Opus 5.5 1,361, gpt-6.3-astra 1,340). **Judgment.** |

## Where I used judgment

1. **The tier thresholds (59 and 40, 10).** I picked them so the provider's own "everyday" models (Sol 57, Sonnet 5.5 55) fall in tier 2 and its "high-volume" models (Haiku 37, Luna 28) fall in tier 3. A different cut would move some models.
2. **Gemini 3.8 Flash.** It has no AA score. I placed it in tier 2 from its Arena Text rank (14th of 430, close to Opus 5.5) and Google's "most intelligent Flash model" wording.
3. **RAG, summarisation, agentic, writing, translation and analysis minimums** (marked above). The evidence is indirect.
4. **One tier per model, not one per task.** The sources give a general score, not a score per task. The task only changes the minimum tier required.

## Limits

- The AA index is one composite number, measured at high effort settings. A model can score lower than a cheaper one on a particular job.
- Arena pages show only the top 15 rows, so a missing model means "not shown", not "bad".
- SWE-bench could not be read (its table loads by JavaScript), so no coding placement relies on it.
- Many popular models (gpt-5.5, gpt-5.4, gpt-4.1, gpt-4o and their minis, Claude Sonnet 4.6 and Haiku 4.5, Gemini 3.1 Pro and 2.5 Flash-Lite, Llama, Qwen) have no score on these pages. They stay unrated until a source is found. Recommendations are therefore conservative.
