# Tokentrim

Tokentrim tells a team what their LLM bill should be. They describe their workload in plain English, check the numbers, and get a sourced report: what they could save by switching models, routing, caching, batching and committing, with a shareable link.

**Live app:** https://tokentrim-sooty.vercel.app · **Demo video:** TODO: paste the video link here

![Home page](docs/screenshots/home.png)
![A shared report](docs/screenshots/shared-report.png)
![The share card people see when the link is pasted](docs/screenshots/share-card.png)

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you have; every key is optional for local use
npm run dev                  # http://localhost:3000
npm run lint && npm run typecheck && npm test
```

| Variable | What it does | Without it |
|---|---|---|
| `GEMINI_API_KEY` | Free option: powers the plain-English intake with Google Gemini (server side only). Used first if set | Falls back to Anthropic, then to the built-in reader |
| `GEMINI_MODEL` | Gemini model, default `gemini-3.5-flash-lite` (fallback `gemini-3.8-flash`, `GEMINI_FALLBACK_MODEL`) | Default is used |
| `ANTHROPIC_API_KEY` | Paid option for the intake, used only if no Gemini key is set | The built-in reader and the manual form still work |
| `INTAKE_MODEL` | Model for intake, default `claude-haiku-5-5` | Default is used |
| `LLM_DAILY_CAP_USD` | Hard daily spend cap for intake, default `2` | Default is used |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Lead storage (run `supabase/schema.sql` once) | Lead form returns a friendly error; reports still work |
| `BREVO_API_KEY`, `MAIL_FROM_EMAIL` | Emails the report link to anyone (free, no domain; the sender address must be verified in Brevo) | Falls back to Resend, else no email |
| `RESEND_API_KEY`, `RESEND_FROM` | Alternative sender. Without a verified domain it only mails its own account | Lead is saved, no email sent |
| `NEXT_PUBLIC_SITE_URL` | Absolute URL used in share cards | Falls back to localhost |

The calculator also has a **token counter**: paste one typical prompt and reply and it fills in the token fields. It runs in the browser with one standard tokenizer (OpenAI's `o200k`), so nothing pasted is sent anywhere, and counts for other providers can differ by 10 to 20 percent. The 1 MB vocabulary downloads only when someone opens the counter.

Results can be shown in US dollars or Indian rupees. The switch only changes display: prices and the engine stay in USD, and rupees are converted at a fixed, dated FBIL reference rate (`src/data/fx.ts`), so rupee figures are approximate. The home-page example, link previews and share cards stay in USD.

Every saving has a **Show the working** section that lists the exact price rows and arithmetic behind it (for example `40,000 requests x (2,500 in x $1 + 350 out x $5) / 1M`). It is built from the same engine steps as the numbers, so it cannot drift from them. The working is always in US dollars, even when the page is switched to rupees.

No key is ever sent to the browser. The calculator never depends on any of them.

## Decisions

1. **The engine is plain code, not an LLM.** Savings are arithmetic over a sourced price table, so the same input always gives the same answer and the numbers can be tested. The LLM only turns prose into form fields, and the user reviews them.
2. **Levers run in a fixed order and each is measured on what the earlier ones left.** Downgrade, routing, caching, batch, then the 20% commitment. That is why savings add up exactly and nothing is counted twice. The cost is that the order shapes each lever's share of the total.
3. **Only models with a sourced quality tier are ever recommended.** Tiers come from the Artificial Analysis index with written thresholds (`MODEL_TIERS.md`). 19 of the 32 priced models are unrated and can be a "current model" but never a recommendation. Fewer suggestions, but none unsupported.
4. **Share links hold the workload, not the report.** The URL encodes models and volumes only, so no email or company can ever appear in it, and no database is needed to render it. The trade-off: old links are recomputed with today's prices, and very large workloads make long URLs.
5. **Abuse limits live in memory, with the provider's own spend limit as the real cap.** Per-IP rate limits and the $2/day cap are in-process, which is per serverless instance, not global. It was the smallest thing that works for a free tool. Set a spend limit on the API key too; `ARCHITECTURE.md` explains the change for 10,000 reports a day.

Reports show a range, not a single number: the low end assumes no routing, no trimming and half the modelled caching, the high end assumes every lever works, and the optional Meterline commitment is shown on its own so the vendor's lever never inflates the headline or decides what counts as a big lead. Workloads above $2,000,000 a month, or with values no model supports, are refused, so a hand-made link cannot display an absurd claim under the Tokentrim name.

Also: `cacheComponents` is off in `next.config.ts` because it turned every awaited param outside `<Suspense>` into a build error, and open-weight prices come from DeepInfra because Groq and Together do not publish Llama prices.

## Documents

[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [RETRO](RETRO.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY](LANDING_COPY.md) · [METRICS](METRICS.md)

Every cost lever, its assumptions and its evidence, including ideas we researched but did not model, are in [LEVER_SOURCES.md](LEVER_SOURCES.md).

**Known limit, email:** reports are sent through Brevo from a verified Gmail address because the project has no domain of its own. Brevo rewrites the sender, and in testing the message reached the Gmail inbox, but a free-mail sender can land in spam elsewhere. A verified domain would fix it.
