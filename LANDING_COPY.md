# Landing copy

The live copy is in `src/components/hero/Hero.tsx`, `src/components/Sections.tsx` and `src/data/faq.ts`. This file mirrors it.

**Hero headline (8 words):** Find out if you are overpaying for AI.

**Subheadline (22 words):** ChatGPT, Claude and Gemini charge per use. Tell us how your team uses them and see what you could save. No account.

**Primary call to action:** Trim my bill

**Secondary link:** See how it works

**Trust line:** Free · No login · Sourced prices. Prices read from the official pages of Anthropic, OpenAI, Google, Mistral, DeepSeek and DeepInfra on 15 December 2026.

## Social proof (MOCKED: placeholders, not real customers)

The product has no users yet, so the page carries no testimonials or logos. If the page needs a block while testing layout, use this one and keep the label:

> "Our bill dropped by two thirds and the report told us why." (mocked quote, not a real customer)

Remove it before real traffic. Never present it as a real person.

## How it works

1. **Describe it.** Type how you use LLMs, in your own words. AI turns it into a form, and marks every number it had to guess.
2. **Check the numbers.** Fix anything that is off. Nothing is calculated until you say so, and the calculation never calls an AI.
3. **Trim and share.** Get a per-line breakdown, the top three model options and a link you can send, with no email or company in it.

## FAQ

**Is my data stored?** Your form stays in your browser. If you ask us to email a report, we store the email and details you type, and nothing else. Shared report links contain models and volumes only: no email, no company. If you use the describe box, that text is sent once to an AI service and not stored by us. On the free tier, Google may use it to improve its products, so keep it free of private details.

**How accurate is this?** It is an estimate from published list prices, shown as a range. The low end assumes no routing, no trimming and half the caching we model. The high end assumes every lever works. Caching ignores one-off cache write costs. Treat it as a strong first number, not an invoice.

**Where do the prices come from?** From each provider's official pricing page, read on 15 December 2026. Every model, its source link and any caveat is listed in PRICING_SOURCES.md in the repository.

**Why does it only recommend some models?** A model is recommended only if it has a sourced quality tier. Unrated models can be your current model, but we never suggest one we cannot support.

**What is Meterline?** Meterline is a way to commit to LLM spend for 20% off list price. Reports show it as the last, separate lever, so you can see what it adds on its own.

## Small-spender message

When savings are under $50 a month the report says so honestly and offers a price-drop email instead of a sales call.
