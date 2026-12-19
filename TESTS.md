# Tests

Run everything with `npm test` (Vitest). CI runs lint, type-check and tests on every push to `main`. There are 113 tests in 20 files.

## Cost engine (`src/lib/engine.test.ts`, 12 tests)

- computes current monthly cost from per-token prices
- rejects an unknown model
- downgrades a simple task to the cheapest model that meets the tier
- never recommends an unrated model
- never recommends below frontier when the user says must stay frontier
- credits caching using the provider's cache price
- credits caching on the recommended model, not the one we replaced
- credits batch savings only on the share that can wait
- **does not double count: lever savings add up exactly to total savings**
- invents no savings for an already-efficient setup
- lists up to three rated options, cheapest first, none below the quality need
- annual savings are twelve times monthly savings

## LLM output validation (`src/lib/intake.test.ts`, 8 tests; `src/app/api/intake/route.test.ts`, 5 tests)

- accepts valid JSON and keeps the inferred markers
- accepts JSON wrapped in a code fence
- rejects text that is not JSON
- rejects a model id the model made up
- rejects out-of-range numbers
- rejects a missing field, an empty list and an unknown inferred name
- lists every valid model id in the prompt
- estimates a worst case far below the $5 daily limit for one call
- route: empty and over-long input rejected before any model call
- route: no API key falls back to 503 (manual form still works)
- route: good model output returns validated lines
- route: **model output that fails the schema returns 502 instead of being passed on**
- route: a failed model call becomes a friendly 504

## Credibility (`src/lib/credibility.test.ts`, 6 tests)

- the low end of the savings range is below the high end, and neither includes the commitment
- the commitment never turns a small saving into a "high" lead
- a workload that would cost billions a month is over the spend cap
- **a share link carrying that fake workload decodes to null, so the page returns 404**
- values beyond what any model supports are rejected by the schema
- a normal report still round-trips

## Token counter (`src/lib/tokens.test.ts`, 4 tests)

- counts a known phrase ("hello world" is 2 tokens)
- returns 0 for empty text
- stays in a sane range for ordinary English (about 4 characters a token)
- does not throw on special-token look-alikes, and caps very large input

## Context window and all-models table (`src/lib/context.test.ts`, 4 tests)

- a prompt larger than a model's input limit does not fit it
- every model has a positive input limit
- **no recommendation or top-three option ever exceeds its limit** at 1k, 130k, 300k, 900k and 1M input tokens
- the all-models table lists every model once, cheapest first, and the current model's plain cost matches the engine

## Email verification (`src/app/api/verify/route.test.ts`, 3 tests, plus 1 in the lead tests)

- the lead gets an unguessable 64-character token, the confirm link is in the email, and the lead starts unverified
- a malformed token is rejected without touching the database
- a matching unverified lead is confirmed with a single-row update
- an unknown or already-used token matches nothing and is reported invalid

## Currency display (`src/lib/currency.test.ts`, 4 tests)

- USD output is unchanged
- INR multiplies by the dated rate
- INR uses Indian digit grouping (lakh), for example 1,85,827
- ranges convert both ends

## Show the working (`src/lib/working.test.ts`, 3 tests)

- a cheaper-model switch shows the real prices of the model it lands on
- the savings stated in the working add up to the report's lever total
- a lever that saved nothing shows no working

## What-if and Markdown export (`src/lib/whatif.test.ts`, 6 tests)

- scaling changes only the request volume
- a factor of 1 reproduces the report, and costs and savings grow in proportion to volume
- scaled volume never exceeds the schema's request ceiling
- the Markdown has one row per line, states the assumptions, and keeps the commitment out of the range

## Data deletion and cross-site protection (`src/app/api/forget*/route.test.ts`, 8 tests)

- a delete token that is not 64 hex characters is refused before the database is touched, including an injection-shaped string
- a POST that comes from another website is refused with 403
- a valid token deletes its row, then every row for that email
- a used or unknown link says so, and the "lost the email" form answers identically whether or not the address is held
- the same-origin check allows this site and header-less clients and blocks other origins and `sec-fetch-site: cross-site`

## Built-in reader for short descriptions (`src/lib/localIntake.test.ts`, 9 tests)

- "i use gpt 6.2 astra as a front end dev" gives `gpt-6.3-astra` (the only model with "astra"), Writing code, and one developer's volume, with the guesses marked
- a model named exactly is not marked as guessed; a brand name alone (ChatGPT) gets a flagged default
- the built-in example reads as two lines with the stated volumes; "nightly" marks work as batchable
- per-day volumes become per-month, headcounts are multiplied by a stated per-person assumption, and "k", "million" and decimals like "2.5k" are understood
- text with no model, job or number returns nothing; absurd volumes are capped to what the form accepts

## New uses: writing, extraction, translation, analysis (`engine.test.ts`, 3 tests; `localIntake.test.ts`, 1 test)

- extraction is handled by a light (tier 3) model as the main model
- translation, writing and analysis keep at least a strong (tier 2) main model
- the trim lever shortens answers for writing and analysis but only prompts for translation and extraction
- everyday wording ("we translate...", "pull names out of invoices", "marketing writes blog articles", "analysts use gemini for research") maps to the right use, and summarising and sorting still map correctly

## Gemini provider (`intake.test.ts`, 6 tests; `route.test.ts`, 1 test)

- Gemini is chosen when its key is set, then Anthropic, then nothing
- the Google call puts the key in a header (never the URL), asks for JSON, and its reply passes the same schema check as Anthropic's
- an HTTP error, a blocked answer or a cut-off answer is thrown, so the page falls back to the built-in reader
- an overloaded first model (503) falls back to a second model once, and both calls count against the daily cap
- a bad request (400) does not fall back, because another model would reject it too
- a reply with no candidates is rejected by validation
- the intake route uses Gemini when only a Gemini key is set

These use a mocked network. The real call was run once on the deployed site: Google accepted the request and answered 503 "high demand" and then hung for `gemini-3.8-flash`, and the first fallback (`gemini-2.5-flash-lite`) was retired, so the defaults were changed.

## Trim lever (`src/lib/engine.test.ts`, 4 tests)

- cuts 15% of the prompt and 20% of a prose answer, priced on the model in use (hand-checked: $7.50 -> $6.125)
- leaves code answers alone and trims only the prompt
- does nothing for a short prompt with a short, non-prose answer
- is not applied twice: caching and batch are measured on the trimmed token counts, and savings still add up exactly

The caching and batch tests were re-derived by hand for the order downgrade, routing, trim, caching, batch, commitment.

## Live estimate (`src/lib/live.test.ts`, 4 tests)

- empty form gives no estimate
- the live number matches the full report for the same lines
- an unfinished line is skipped, not an error
- an absurd volume gives no estimate instead of a silly number

## Lead endpoint (`src/app/api/lead/route.test.ts`, 3 tests)

- rejects a bad token and a bad email
- stores nothing when the honeypot field is filled
- emails an address at most once a day, even from different IPs

## Share links, abuse limits, report, form

- `share.test.ts` (3): round trip; garbage, tampered or oversized tokens decode to null; a token naming an unknown model is rejected
- `guard.test.ts` (5): rate limit allows the limit then blocks then resets; keys counted separately; spend cap refuses a reservation past the cap; unused reservation is given back; new UTC day starts fresh
- `report.test.ts` (3): lines and levers add up to the same total; big savings flagged high and an efficient setup low; money formatting keeps cents on small numbers
- `form.test.ts` (3): typed text becomes a valid line with percents as shares; empty, negative and over-100% input gives a readable message; the example round-trips

## Not tested automatically

The real Anthropic call (costs money, needs a key), Supabase and Resend (need accounts), and visual layout. These were checked by hand: Lighthouse mobile on the production build scored Performance 100, Accessibility 100, Best Practices 100, SEO 100 on 19 December 2026.

## Database auth header and mail sender (`db.test.ts`, 4 tests)

Found by the live email test: a new-style `sb_secret_` key sent as a Bearer token made Supabase reject every lead save.
- a new-style secret key is sent only as `apikey`
- a legacy JWT key is sent as both `apikey` and `Bearer`
- Brevo is used when its key is set (with the verified sender address); Resend is the fallback; no key sends nothing
