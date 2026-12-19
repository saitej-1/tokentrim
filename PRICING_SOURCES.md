# Pricing sources

All prices are USD per 1M tokens, standard (synchronous) tier, read from each provider's official page on **2026-12-15**. None of the pages shows a "last updated" date, so "checked" is the date I read them. Prices are read from the pages, not from memory. Text and chat models only (no image, audio, video, embedding or fine-tuning rows). "-" means the page shows no value.

Batch is 50% off input and output where a provider lists it (noted per provider). Committed capacity from Meterline is not a provider price: the brief says to assume a flat 20% off list.

## Spot-check log

On 2026-12-19 I re-read the live pages and compared six models against the tables below. All six matched.

- OpenAI (developers.openai.com/api/docs/pricing): gpt-4o 2.50 in / 1.25 cached / 10.00 out; gpt-4o-mini 0.15 / 0.075 / 0.60.
- Anthropic (platform.claude.com/docs/en/about-claude/pricing): Fable 5.2 8 / 40; Opus 5.5 4 / 20; Sonnet 5.5 2 / 10; Haiku 5.5 0.10 / 0.50 (prompts up to 100k).

Gemini and the other providers were not re-checked on this date and keep their 2026-12-15 read.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing (redirected from docs.claude.com) — checked 2026-12-15
Cache write columns are 5-minute / 1-hour. Batch is 50% off input and output.

| Model | Input | Cache write 5m / 1h | Cache read | Output | Notes |
|---|---|---|---|---|---|
| Claude Fable 5.2 | 8 | 10 / 16 | 0.20 | 40 | |
| Claude Mythos 5.2 | 8 | 10 / 16 | 0.20 | 40 | limited availability |
| Claude Fable 5.1 | 10 | 12.50 / 20 | 0.25 | 50 | |
| Claude Mythos 5.1 | 10 | 12.50 / 20 | 0.25 | 50 | limited availability |
| Claude Fable 5 | 10 | 12.50 / 20 | 1 | 50 | |
| Claude Mythos 5 | 10 | 12.50 / 20 | 1 | 50 | limited availability |
| Claude Opus 5.5 | 4 | 5 / 8 | 0.20 | 20 | |
| Claude Opus 5 | 5 | 6.25 / 10 | 0.50 | 25 | |
| Claude Opus 4.8 | 5 | 6.25 / 10 | 0.50 | 25 | |
| Claude Opus 4.7 | 5 | 6.25 / 10 | 0.50 | 25 | |
| Claude Opus 4.6 | 5 | 6.25 / 10 | 0.50 | 25 | |
| Claude Opus 4.5 | 5 | 6.25 / 10 | 0.50 | 25 | |
| Claude Opus 4.1 | 15 | 18.75 / 30 | 1.50 | 75 | retired except on Google Cloud and Bedrock |
| Claude Opus 4 | 15 | 18.75 / 30 | 1.50 | 75 | retired except on Google Cloud |
| Claude Sonnet 5.5 | 2 | 2.50 / 4 | 0.10 | 10 | |
| Claude Sonnet 5 | 2 | 2.50 / 4 | 0.20 | 10 | page says the introductory price is now standard |
| Claude Sonnet 4.6 | 3 | 3.75 / 6 | 0.30 | 15 | |
| Claude Sonnet 4.5 | 3 | 3.75 / 6 | 0.30 | 15 | retired except on Bedrock |
| Claude Sonnet 4 | 3 | 3.75 / 6 | 0.30 | 15 | retired except on Google Cloud |
| Claude Haiku 5.5 (prompt up to 100k) | 0.10 | 0.125 / 0.20 | 0.01 | 0.50 | |
| Claude Haiku 5.5 (prompt over 100k) | 0.50 | 0.625 / 1 | 0.05 | 2.50 | long-context rate covers the whole request |
| Claude Haiku 4.5 | 1 | 1.25 / 2 | 0.10 | 5 | |

- Not listed on the page: any model older than Opus 4.1, Sonnet 4 or Haiku 4.5 (for example Haiku 3.5, Sonnet 3.7, Opus 3).

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (redirected from platform.openai.com/docs/pricing) — checked 2026-12-15
Short-context rates (up to 272K input tokens). Batch is 50% off for every row below.

| Model | Input | Cached input | Output | Long context (over 272K) input / cached / output |
|---|---|---|---|---|
| gpt-6.3-astra | 8.00 | 0.40 | 40.00 | 16.00 / 0.80 / 60.00 |
| gpt-6.2-astra | 8.00 | 0.40 | 40.00 | 16.00 / 0.80 / 60.00 |
| gpt-6-astra | 10.00 | 1.00 | 50.00 | 20.00 / 2.00 / 75.00 |
| gpt-6.2-sol | 2.00 | 0.10 | 10.00 | 4.00 / 0.20 / 15.00 |
| gpt-6.1-sol | 2.00 | 0.10 | 10.00 | 4.00 / 0.20 / 15.00 |
| gpt-6-sol | 2.00 | 0.20 | 10.00 | 4.00 / 0.40 / 15.00 |
| gpt-6.1-terra | 1.00 | 0.05 | 5.00 | 2.00 / 0.10 / 7.50 |
| gpt-6-luna | 0.10 | 0.01 | 0.50 | 0.20 / 0.02 / 0.75 |
| gpt-5.6-sol | 5.00 | 0.50 | 30.00 | 10.00 / 1.00 / 45.00 |
| gpt-5.6-terra | 2.00 | 0.20 | 12.00 | 4.00 / 0.40 / 18.00 |
| gpt-5.6-luna | 0.20 | 0.02 | 1.20 | 0.40 / 0.04 / 1.80 |
| gpt-5.5 | 5.00 | 0.50 | 30.00 | 10.00 / 1.00 / 45.00 |
| gpt-5.5-pro | 30.00 | - | 180.00 | 60.00 / - / 270.00 |
| gpt-5.4 | 2.50 | 0.25 | 15.00 | 5.00 / 0.50 / 22.50 |
| gpt-5.4-pro | 30.00 | - | 180.00 | 60.00 / - / 270.00 |
| gpt-5.4-mini | 0.75 | 0.075 | 4.50 | not shown |
| gpt-5.4-nano | 0.20 | 0.02 | 1.25 | not shown |
| gpt-5.2 | 1.75 | 0.175 | 14.00 | not shown |
| gpt-5.2-pro | 21.00 | - | 168.00 | not shown |
| gpt-5.1 | 1.25 | 0.125 | 10.00 | not shown |
| gpt-4.1 | 2.00 | 0.50 | 8.00 | not shown |
| gpt-4.1-mini | 0.40 | 0.10 | 1.60 | not shown |
| gpt-4o | 2.50 | 1.25 | 10.00 | not shown |
| gpt-4o-mini | 0.15 | 0.075 | 0.60 | not shown |

- The page has no o-series rows (o1, o3, o4-mini). It also has a "Specialized models" section (for example gpt-5.3-codex $1.75 / $0.175 / $14.00) that is not included here.
- The page does not say which model is mid-tier or smallest; tiering is my judgment (see MODEL_TIERS.md).

## Google (Gemini)
Source: https://aistudio.google.com/docs/pricing (redirected from ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-15
Paid tier. "A → B" means price changes from A to B on **2027-01-01**. Batch columns show input / output. Context-cache storage is billed per 1M tokens per hour.

| Model | Input | Output | Cached input | Batch in / out |
|---|---|---|---|---|
| gemini-4-carbon | 4.00 | 20.00 | 0.20 (implicit only) | 2.00 / 10.00 |
| gemini-4-neon | 3.00 | 15.00 | 0.15 (implicit only) | 1.50 / 7.50 |
| gemini-4-hydrogen | 1.50 | 7.50 | 0.075 (implicit only) | 0.75 / 3.75 |
| gemini-4-argon (deprecated, routes to carbon from 2026-12-15) | 4.00 | 20.00 | 0.20 | 2.00 / 10.00 |
| gemini-3.8-flash | 0.75 → 1.50 | 3.75 → 7.50 | 0.075 → 0.15 | 0.375 / 1.875 → 0.75 / 3.75 |
| gemini-3.6-flash | 0.75 → 1.50 | 3.75 → 7.50 | 0.075 → 0.15 | 0.375 / 1.875 → 0.75 / 3.75 |
| gemini-3.5-flash-lite | 0.30 | 2.50 | 0.03 | 0.15 / 1.25 |
| gemini-3.1-flash-lite | 0.25 (audio 0.50) | 1.50 | 0.025 (audio 0.05) | 0.125 / 0.75 |
| gemini-3.1-pro-preview | 2.00 (up to 200k), 4.00 (above) | 12.00, 18.00 above | 0.20, 0.40 above | 1.00 / 6.00 (up to 200k), 2.00 / 9.00 above |
| gemini-3-flash-preview (legacy Flash) | 0.50 (audio 1.00) | 3.00 | 0.05 (audio 0.10) | 0.25 / 1.50 |
| gemini-2.5-flash-lite | 0.10 (audio 0.30) | 0.40 | 0.01 (audio 0.03) | 0.05 / 0.20 |

- Cache storage: Pro $4.50; Flash-Lite and 3-flash-preview $1.00 (3.1-flash-lite $1.00); 3.8 / 3.6 Flash $0.50 → $1.00. Gemini 4 storage is not listed.
- From 2027-01-12, cache writes on all Gemini 4 models cost 1.25x the base input price.
- Gemini 2.5 Flash, 2.5 Pro, 2.0 Flash and 2.0 Flash-Lite are not on this page as text models. Gemma 4 has no paid tier here.
- The "Contributor" invite-only tier has two unlabelled price blocks; not used.

## Mistral
Source: https://docs.mistral.ai/inference/pricing (linked from mistral.ai/pricing), Standard view — checked 2026-12-15

| Model | Input | Cached input | Output |
|---|---|---|---|
| Mistral Large 4 | 0.70 | 0.07 | 2.10 |
| Mistral Small 4 | 0.15 | - | 0.60 |
| Ministral 3 (14B) | 0.20 | - | 0.20 |
| Ministral 3 (8B) | 0.15 | - | 0.15 |
| Ministral 3 (3B) | 0.10 | - | 0.10 |
| Mistral 7B | 0.25 | - | 0.25 |
| Magistral Medium | 2.00 | - | 5.00 |
| Magistral Small | 0.50 | - | 1.50 |
| GLM-5.4 (third-party, served by Mistral) | 1.40 | 0.14 | 4.40 |
| GLM 5.3 (third-party) | 1.40 | 0.14 | 4.40 |
| GLM 5.3 Flash (third-party) | 0.15 | 0.03 | 0.50 |
| DeepSeek V4.1 Flash 1017 (third-party) | 0.30 | 0.007 | 1.20 |

- Batch: the FAQ says batch "reduces the price by 50%"; the per-model Batch and Priority tab values did not load, so this is the general statement only.
- **Conflict:** the FAQ on https://mistral.ai/pricing says Mistral Large costs $0.50 in / $1.50 out, which disagrees with the table above. I use the table because it names the model version.
- Regional (EU) inference adds 10%.
- No Codestral, Devstral, Pixtral or plain "Medium" rows are in the Standard table. Mistral Medium 3.5 is on the models overview as deprecated (retires 2027-04-30) with no price.

## DeepSeek (direct)
Source: https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15

| Model | Input cache-miss peak / off-peak | Input cache-hit peak / off-peak | Output peak / off-peak |
|---|---|---|---|
| deepseek-flash | 0.30 / 0.15 | 0.006 / 0.003 | 1.20 / 0.60 |
| deepseek-v4-pro | 1.32 / 0.66 | 0.044 / 0.022 | 3.96 / 1.98 |

- Off-peak is half the peak price. Peak hours are 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday (not Chinese public holidays).
- No batch price is listed.
- **To verify:** the page does not label columns by model; I matched values by order (every off-peak value is exactly half the peak value, which fits).

## Open-weight models (DeepInfra)
Source: https://deepinfra.com/pricing — checked 2026-12-15
Standard service tier. Where the page shows a discount badge, the price is "list → current" (my reading of the badge order). Priority tier is 1.5x and Flex (batch and async) is 0.8x of the base price; Flex availability varies by model. No batch discount is stated per model.

| Family | Model | Context | Input | Cached input | Output |
|---|---|---|---|---|---|
| Llama | Llama-3.3-70B-Instruct-Turbo | 128k | 0.10 | - | 0.32 |
| Llama | Llama-4-Scout-17B-16E | 320k | 0.10 | - | 0.30 |
| Llama | Meta-Llama-3.1-8B-Instruct-Turbo | 128k | 0.02 | - | 0.04 |
| Qwen | Qwen4-Max | 976k | 1.413 | 0.071 | 4.24 |
| Qwen | Qwen3.8-Max | 250k | 1.65 | 0.206 | 4.951 |
| Qwen | Qwen3.7-Max | 250k | 2.50 | 0.50 | 7.50 |
| Qwen | Qwen4-35B-A3B | 1024k | 0.06 | 0.003 | 0.36 |
| Qwen | Qwen3.8-Flash | 976k | 0.113 | 0.0141 | 0.382 |
| Qwen | Qwen3.8-27B | 256k | 0.20 → 0.15 | 0.05 → 0.0375 | 2.50 → 1.875 |
| Qwen | Qwen3.6-27B | 256k | 0.32 | - | 3.20 |
| Qwen | Qwen3.6-35B-A3B | 256k | 0.10 | 0.10 | 0.95 |
| Qwen | Qwen3.5-397B-A17B | 256k | 0.45 | 0.22 | 3.00 |
| Qwen | Qwen3.5-35B-A3B | 256k | 0.14 | 0.05 | 1.00 |
| Qwen | Qwen3.5-27B | 256k | 0.26 | - | 2.60 |
| Qwen | Qwen3.5-9B | 256k | 0.10 | - | 0.15 |
| Qwen | Qwen3-Next-80B-A3B-Instruct | 256k | 0.09 | - | 1.10 |
| Qwen | Qwen3-Coder-480B-A35B-Instruct-Turbo | 256k | 0.30 | 0.10 | 1.00 |
| Qwen | Qwen3-235B-A22B-Instruct-2507 | 256k | 0.09 | - | 0.55 |
| Qwen | Qwen3-32B | 40k | 0.08 | - | 0.28 |
| Qwen | Qwen3-30B-A3B | 40k | 0.12 | - | 0.50 |
| Qwen | Qwen3-14B | 40k | 0.12 | - | 0.24 |
| Qwen | Qwen2.5-72B-Instruct | 32k | 0.36 | - | 0.40 |
| DeepSeek | DeepSeek-V4.1-Flash (and -1017, -1214) | 1024k | 0.20 → 0.14 (-1017, -1214: → 0.098) | 0.006 → 0.0042 (-1017, -1214: → 0.0029) | 0.60 → 0.42 (-1017, -1214: → 0.294) |
| DeepSeek | DeepSeek-V4-Pro (and -0813) | 1024k | 1.30 | 0.10 | 2.60 |
| DeepSeek | DeepSeek-V4-Flash | 1024k | 0.09 | 0.018 | 0.18 |
| DeepSeek | DeepSeek-V4-Flash-0731 | 1024k | 0.06 | 0.015 | 0.18 |
| DeepSeek | DeepSeek-V3.2 | 160k | 0.26 | 0.13 | 0.38 |
| DeepSeek | DeepSeek-V3.1 | 160k | 0.25 | 0.13 | 0.95 |
| DeepSeek | DeepSeek-V3 | 160k | 0.32 | - | 0.89 |
| DeepSeek | DeepSeek-R1-0528 | 160k | 0.50 | 0.35 | 2.15 |
| Kimi | Kimi-K3.1-Pro | 1024k | 2.00 → 1.90 | 0.20 → 0.19 | 10.00 → 9.50 |
| Kimi | Kimi-K3 | 1024k | 2.85 | 0.285 | 14.25 |
| Kimi | Kimi-K2.6 | 256k | 0.75 | 0.15 | 3.50 |
| GLM | GLM-5.3 | 1024k | 0.90 → 0.5625 | 0.20 → 0.125 | 4.00 → 2.50 |
| GLM | GLM-5.3-Flash | 1024k | 0.15 | 0.03 | 0.50 |
| GLM | GLM-5.2 | 1024k | 0.75 → 0.5625 | 0.14 → 0.105 | 2.40 → 1.80 |
| GLM | GLM-4.7 | 198k | 0.40 | 0.08 | 1.75 |
| GLM | GLM-4.6 | 198k | 0.50 | 0.10 | 2.00 |
| Mistral | Mistral-Small-3.2-24B-Instruct-2506 | 125k | 0.075 | - | 0.20 |
| Mistral | Mistral-Small-24B-Instruct-2501 | 32k | 0.05 | - | 0.08 |
| Mistral | Mistral-Nemo-Instruct-2407 | 128k | 0.029 | - | 0.03 |
| Gemma | gemma-4-31B-it-Ultra | 128k | 0.27 | - | 0.76 |
| Gemma | gemma-4-31B-it-turbo | 256k | 0.09 | 0.05 | 0.34 |
| Gemma | gemma-4-31B-it | 256k | 0.20 | - | 0.40 |
| Gemma | gemma-4-26B-A4B-it | 256k | 0.07 | - | 0.34 |
| Gemma | gemma-3-27b-it | 128k | 0.08 | - | 0.16 |
| Gemma | gemma-3-12b-it | 128k | 0.05 | - | 0.15 |
| Gemma | gemma-3-4b-it | 128k | 0.05 | - | 0.10 |
| NVIDIA | NVIDIA-Nemotron-3-Ultra-550B-A55B | 256k | 0.50 | 0.10 | 2.20 |
| NVIDIA | NVIDIA-Nemotron-3-Super-120B-A12B | 256k | 0.075 | - | 0.40 |
| NVIDIA | NVIDIA-Nemotron-3.5-Lightning | 256k | 0.06 | 0.03 | 0.16 |

- Not listed on the page: gpt-oss, Mixtral, Llama 4 Maverick, Llama 3.1 70B/405B. Llama-Guard-4-12B is listed but is a safety classifier, so it is excluded. Vision models (for example Qwen3-VL) are also excluded.
- Why not Groq or Together AI: Groq shows "ContactSales" for Llama; Together AI lists no Llama inference prices on its pricing page, as of 2026-12-15.

## Input limits (`maxInput`)

Read from the official pages on **2026-12-19**. The engine only recommends a model if the line's input tokens fit its limit. "1M" is stored as 1,000,000 and "256K" as 256,000, the cautious readings. Output tokens are not subtracted, a known simplification.

| Provider | Page | Value |
|---|---|---|
| Anthropic | platform.claude.com/docs/en/about-claude/models/overview | Fable 5.2, Opus 5.5, Sonnet 5.5, Sonnet 4.6, Haiku 5.5: 1M; Haiku 4.5: 200K |
| OpenAI | developers.openai.com/api/docs/models and each model's .md page | GPT-6.x family and gpt-5.5, gpt-5.4: 1.05M; gpt-4.1 and gpt-4.1-mini: 1,047,576; gpt-4o and gpt-4o-mini: 128,000; gpt-5.4-mini and gpt-5.4-nano: 272,000 max input (400,000 total context) |
| Google | aistudio.google.com/docs/models and each model page | Gemini 4 Carbon: 1M; the other four: input token limit 1,048,576 |
| Mistral | docs.mistral.ai/models/<model> | Large 4: 1M; Small 4 and Ministral 3 (3B): 256K |
| DeepSeek | api-docs.deepseek.com/quick_start/pricing | V4 Pro and Flash: 1M (one shared table row) |
| DeepInfra | deepinfra.com/pricing (table above) | Llama 3.3 70B and 3.1 8B: 128k; Qwen3 235B: 256k; Llama 4 Scout: 320k |
