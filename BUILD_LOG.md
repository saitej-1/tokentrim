# Build log

Hours are marked TODO where only the builder knows them. Days with no work say so.

## Day 1 — 2026-12-15
**Hours worked:** 4
**Shipped today:** Read the brief. Scaffolded Next.js, TypeScript, Tailwind. Collected prices for six providers from their official pages into PRICING_SOURCES.md. Built the cost engine with five levers and its first tests.
**Learned:** Savings only add up if each lever is measured on the cost the earlier levers left. Fixing the order made "no double counting" provable by a test.
**Stuck on:** Vitest would not install (peer dependency conflict with `@types/node`). Upgraded `@types/node`.
**Tomorrow:** Quality tiers, so recommendations are not guesses.

## Day 2 — 2026-12-16
**Hours worked:** 3
**Shipped today:** Read the Artificial Analysis index and Arena leaderboards and drafted the tier rule for MODEL_TIERS.md (not committed until 19 Dec).
**Learned:** Groq and Together do not publish Llama prices, so open-weight prices come from DeepInfra.
**Stuck on:** Some leaderboard pages are rendered by JavaScript and could not be read, so SWE-bench is not used.
**Tomorrow:** Finish tiers and wire them into the engine.

## Day 3 — 2026-12-17
**Hours worked:** 0
**Shipped today:** Nothing.
**Learned:** —
**Stuck on:** No work this day. I took the day off because of college.
**Tomorrow:** Resume.

## Day 4 — 2026-12-18
**Hours worked:** 0
**Shipped today:** Nothing.
**Learned:** —
**Stuck on:** No work this day. I took the day off because of college.
**Tomorrow:** Resume.

## Day 5 — 2026-12-19
**Hours worked:** 7
**Shipped today:** Sourced tiers wired into the engine. Zod schemas, AI intake route (official Anthropic SDK), abuse limits and spend cap, share links, report builder, lead endpoint, full UI, share page with generated preview image, CI. Applied the Web Interface Guidelines review. Lighthouse mobile on the production build: 100 / 100 / 100 / 100. 39 tests. All the written documents. Deployed to Vercel with a Supabase database. Switched the describe box to Google Gemini (free tier) with a fallback model. Fixed live bugs found in the logs: new-style Supabase keys, table permissions. Moved email from Resend to Brevo so reports reach any address, and tested the confirm link end to end. Lighthouse on the live site: 99 / 100 / 100 / 100.
**Learned:** An unrated model must never be recommended; that rule removed 19 of 32 models from suggestions and made the product more honest. The `claude-api` skill caught that I had used raw `fetch` where the SDK exists.
**Stuck on:** Next 16 `cacheComponents` made every awaited param a build error, so it was turned off.
**Tomorrow:** Deploy, add keys, run the intake prompt on real descriptions, hold three real customer conversations.

## Day 6 — 2026-12-20
**Hours worked:** TODO
**Shipped today:** Ran 10 test descriptions through the live describe box and recorded the results in PROMPTS.md. Re-checked six prices against the providers' live pages. Rewrote RETRO.md to the brief's five questions. Added the 12-month lead deletion query. Emailed two Hyderabad AI companies the five customer questions; no replies yet.
**Learned:** The describe box marks too many fields as guessed, which is safe but noisy, and it did not leak its prompt when told to.
**Stuck on:** Waiting for real customer replies, so CUSTOMER_CONVERSATIONS.md is still empty.
**Tomorrow:** Submit.
