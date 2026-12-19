# Architecture

```mermaid
flowchart LR
  U[Visitor browser] -->|prose, max 1000 chars| I[/api/intake/]
  I -->|rate limit + spend cap| G[guard.ts]
  I -->|messages.create| A[(Anthropic API)]
  I -->|JSON checked by zod| U
  U -->|edited form, localStorage| E[engine.ts + report.ts]
  E --> R[Results view]
  R -->|token = base64url workload| S[/r/token page + OG image/]
  R -->|email, company| L[/api/lead/]
  L --> DB[(Supabase leads)]
  L --> M[Resend email]
```

## Data flow

1. The visitor types a description. The browser posts it to `/api/intake`. The route checks the per-IP rate limit, the length, the daily spend cap, then calls the model once. The reply is parsed as JSON and validated with a zod schema. Anything invalid is rejected with a message that sends the user to the manual form.
2. The visitor sees an editable form. Fields the model guessed are marked "guessed" until edited. The form state is saved in `localStorage`.
   Optionally, the visitor can paste a sample prompt and reply into the token counter, which counts them in the browser with a lazily loaded tokenizer and fills the token fields. Nothing pasted leaves the browser.
3. "Trim my bill" runs the engine in the browser. No server call is needed, so the report is instant and works offline after load.
4. The report encodes the workload into a URL token. `/r/[token]` decodes it, validates it with the same schema, and recomputes the report on the server. `opengraph-image.tsx` draws the share card from the same numbers.
5. If the visitor leaves an email, `/api/lead` validates it, stores the row in Supabase with the service-role key (row-level security on, no policies, so the browser can never read leads), and sends a transactional email.

## Why this stack

Next.js on Vercel gives server routes, a dynamic OG image and a free deployment in one repo. The engine is TypeScript shared by browser and server, so a report and its share page cannot disagree. Supabase is a plain Postgres table behind one REST call. Resend is one HTTP call. There is no queue, cache or auth service because nothing needs one yet.

## How LLM cost and latency are bounded

- One model call per intake, no retries (`maxRetries: 0`), 15 second timeout, `max_tokens` 2048, low effort.
- Input is capped at 1000 characters, so the prompt is a known size (about 1,000 tokens including instructions).
- The worst-case cost of a call is added to a daily counter before the call is made, then corrected afterwards. When the counter passes `LLM_DAILY_CAP_USD` (default $2) intake switches itself off for the day and the form still works.
- Per-IP limits: 5 intakes per 10 minutes, 5 lead submissions per hour. A hidden honeypot field catches simple bots.
- At Haiku 5.5 prices an intake costs well under a tenth of a cent, so the cap is about thousands of calls, not tens.

## What changes at 10,000 reports a day

| Today | At 10,000 a day |
|---|---|
| In-memory rate limit and spend counter, per instance | Shared store (Upstash Redis or Vercel KV) so limits are global |
| Provider spend limit is the true cap | Keep it, plus alert on 80% of the daily cap |
| Report maths runs in the browser; share page recomputes on each view | Add edge caching on `/r/[token]` (content is a pure function of the token and the price table version) |
| Price table is a TypeScript file | Versioned price table with a "prices checked on" date and a scheduled re-check |
| Leads inserted synchronously | Insert, then send email from a queue with retry; dedupe by email and token |
| Intake called directly | Cache identical descriptions by hash; consider batching low-priority work |

The first things that would break are the in-memory limits (they reset on every cold start) and the lack of lead de-duplication. Neither is a cost problem. The engine is arithmetic and scales with the CDN.

## Email verification

Anyone can type any email into the lead form, so a saved lead proves nothing. Each lead is stored with a random token and `verified_at` empty, and the email carries a confirm link (`/api/verify?t=...`). Clicking it sets `verified_at`. Sales should read the `verified_leads` view, never the raw table. Known limit: the confirm is a GET, so a mail scanner that opens links can confirm for the owner; that still proves the mailbox exists.

## Personal data

The only personal data stored is what a visitor types into the lead form: email, and optionally company, role and a spend band. Purpose: send the report and, if they ticked the box or the savings are large, follow up about Meterline. Stored in one Supabase table that the browser cannot read (row-level security on, no policies). Retention: delete leads after 12 months unless the person became a customer. Deletion on request: delete the row by email. Both are manual today (there is no automatic deletion: leads older than 12 months are removed by hand with the query in the comments of `supabase/schema.sql`). Nothing is sent to analytics, and shared report links never contain personal data.

## Security review (19 December 2026)

Checked: `npm audit` (0 known vulnerabilities), a search of the repo and the built client for keys, every API route's input handling, and the response headers.

| Risk | What we do |
|---|---|
| Cross-site form posts (CSRF) | `sameOrigin()` refuses any POST whose `Origin` is another site or whose `Sec-Fetch-Site` is `cross-site`. There are no cookies or sessions to ride on. |
| Injection into the database | Tokens are checked against `^[a-f0-9]{64}$` before use. Emails are validated by schema, lower-cased and URL-encoded in filters. All other fields go in the JSON body, never into a query string. |
| Script injection (XSS) | React escapes all output. A Content-Security-Policy limits scripts, styles, images and connections to this site, forbids plugins, framing and foreign form targets. |
| Clickjacking, sniffing, downgrade | `frame-ancestors 'none'`, `X-Frame-Options`, `nosniff`, HSTS for two years. |
| Email abuse | One email per address per day, per-IP limits, honeypot field, double opt-in. |
| Data we hold | Delete-my-data by secret link or by asking for the link (same answer whether or not the address exists, so the list cannot be probed). `/privacy` states what is stored. |
| Secrets | Server-only environment variables. No key reaches the client bundle. The database accepts only the service-role key; row level security blocks the public key. |

Known limits, unchanged: per-instance in-memory rate limits (use a shared store before real traffic); `x-forwarded-for` can be faked off Vercel; CSP keeps `'unsafe-inline'` for scripts because Next.js inlines its bootstrap (a nonce setup would remove it); the confirm link is a GET that a mail scanner can open.

## Live estimate and caching

The form shows a live savings estimate 400 ms after typing stops. It calls the same `analyseWorkload` as the report, in the browser, so there is no server cost and the two numbers always agree. Share pages (`/r/...`) and their preview images depend only on the link, so they are sent with `s-maxage=86400` and `stale-while-revalidate`: a CDN serves repeats without rendering again. Zod runs in `jitless` mode so the strict Content-Security-Policy (no `eval`) produces no browser warnings.

## Intake without the AI

`src/lib/localIntake.ts` reads short descriptions with rules, in the browser. It runs whenever AI intake is off, over its budget, rate-limited or returns something that fails validation, so "I use Claude as a developer" still fills the form. Models are matched by their distinctive words (a word found in one model identifies it; "gpt" does not), tasks by keywords, volumes by number-plus-noun with day/week/year converted to months. Anything it assumed is marked `inferred`, the same as AI output, and the result passes the same schema. Assumptions: one person is 40 requests a day for coding and 15 otherwise, over 22 working days.

## Which AI runs the intake

`intakeProvider()` picks the provider from the environment: Gemini if `GEMINI_API_KEY` is set (free tier), else Anthropic if `ANTHROPIC_API_KEY` is set, else none (the built-in reader and manual form still work). Both providers get the same system prompt, and both replies go through the same `parseIntake` schema check, so a bad answer from either is rejected the same way. Gemini is called over plain HTTPS with the key in a header, a 7 second timeout per attempt, the main model `gemini-3.5-flash-lite` (`GEMINI_MODEL`) with `gemini-3.8-flash` (`GEMINI_FALLBACK_MODEL`) tried once if the first answers 503, 429, 500, 404 or times out. Live testing showed why: `gemini-3.8-flash` returned "high demand" and then hung, and `gemini-2.5-flash-lite` was retired for new users, JSON output requested and the lowest thinking level the model accepts. The free tier has no dollar cost, so each Gemini call counts as a notional 1 cent against the daily cap (200 calls a day at the default $2) to protect the free quota. Free-tier Gemini may use inputs to improve Google's products, which the privacy page, FAQ and the form itself say. Limit: I could not find the free-tier request limits for this model in Google's docs, so the call cap is my own estimate.
