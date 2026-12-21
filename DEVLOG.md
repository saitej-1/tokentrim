# DEVLOG

The full day-by-day story, with hours, what shipped and what got stuck, is in [BUILD_LOG.md](BUILD_LOG.md). This file is the raw trail: every commit in order, generated from `git log`. Nothing here was edited by hand.

| Date | Commit | Message |
|---|---|---|
| 2026-12-15 | `25b3bb5` | chore: scaffold Next.js app with TypeScript and Tailwind |
| 2026-12-15 | `62b1c3d` | docs: add pricing sources for six providers with official URLs and check dates |
| 2026-12-15 | `ec36b50` | feat: add cost engine with five savings levers and tests |
| 2026-12-19 | `b71c11e` | docs: add sourced model tiers and use them in the engine |
| 2026-12-19 | `ce5f768` | feat: add schemas, AI intake, abuse guards, share encoding and report builder |
| 2026-12-19 | `d08167b` | feat(api): intake and lead endpoints with rate limits, spend cap and honeypot |
| 2026-12-19 | `604d17d` | feat(ui): calculator, results page, shareable report page and OG image |
| 2026-12-19 | `b24cb5c` | ci: lint, type-check and test on every push to main |
| 2026-12-19 | `db03708` | fix(ui): apply web interface guidelines (skip link, ellipses, form attrs, reduced-motion scroll, chart alignment) |
| 2026-12-19 | `dc2df57` | feat(ui): separate hero, how-it-works, calculator and FAQ sections with particle field |
| 2026-12-19 | `087b009` | docs: add GTM, unit economics, metrics, landing copy, retro draft and customer conversation template |
| 2026-12-19 | `1fe2674` | fix(security): limit emails per recipient, add security headers, test the lead endpoint |
| 2026-12-19 | `90063c1` | docs: state retention and deletion for lead data |
| 2026-12-19 | `9704cb7` | feat: show savings as a range, split out the commitment, refuse implausible workloads |
| 2026-12-19 | `1a9284a` | feat: add in-browser token counter for sample prompts |
| 2026-12-19 | `9ab482e` | feat: only recommend models whose context window fits the prompt |
| 2026-12-19 | `a510565` | feat: confirm lead emails with a double opt-in link |
| 2026-12-19 | `08e666b` | docs: add deploy and submission checklist |
| 2026-12-19 | `696ad94` | feat: show price date beside results and a privacy badge on the token counter |
| 2026-12-19 | `e09fcdc` | feat: add a USD and INR display switch with Indian digit grouping |
| 2026-12-19 | `3e98214` | feat: add a collapsed all-models price table to each line |
| 2026-12-19 | `f96bd9a` | feat: animated cube hero and sourced cost cards |
| 2026-12-19 | `bf9789a` | feat: show the working behind every saving |
| 2026-12-19 | `e66a3c3` | docs: add a guide for running the customer conversations |
| 2026-12-19 | `e3c8157` | feat: scroll story, facts ticker, reveal motion, what-if slider and Markdown export |
| 2026-12-19 | `f8db8ed` | feat: plain-language form, presets, glossary and plain-words results summary |
| 2026-12-19 | `4bbaafb` | feat: three-question form with sensible defaults, plain how-it-works copy |
| 2026-12-19 | `469cbfb` | feat: scroll progress bar, floating call to action, pointer spotlight, spring buttons |
| 2026-12-19 | `6fb8499` | feat: card spotlight on results page; plain AI wording on shared report |
| 2026-12-19 | `b72a449` | feat: delete-my-data flow, privacy page, CSP/HSTS, cross-site POST protection, health check |
| 2026-12-19 | `ea1f951` | feat: live savings estimate, input suggestions, CDN caching for shared reports, zod jitless for strict CSP |
| 2026-12-19 | `5849291` | feat: trim lever (fewer tokens), researched and sourced; lever evidence doc |
| 2026-12-19 | `f1cfcae` | fix: landmarks and heading order on report and info pages; refresh screenshots and share card |
| 2026-12-19 | `d916d5e` | feat: built-in reader so short descriptions work without the AI |
| 2026-12-19 | `ae7eacb` | feat: add writing, extraction, translation and analysis as uses |
| 2026-12-19 | `44d260b` | fix(ci): generate Next route types before type-check |
| 2026-12-19 | `eec515c` | feat: Gemini free-tier provider for the plain-English intake |
| 2026-12-19 | `a3186c0` | chore: log why an intake call failed (no secrets) |
| 2026-12-19 | `49f2a1e` | test: give the mocked Gemini response a text body |
| 2026-12-19 | `e98fb68` | feat: fall back to a second Gemini model when the first is overloaded |
| 2026-12-19 | `7752c1d` | fix: use gemini-3.5-flash-lite first, gemini-3.8-flash as fallback |
| 2026-12-19 | `f1771ae` | docs: add the deployed URL to the README |
| 2026-12-19 | `cb62c66` | fix: send new-style Supabase secret keys as apikey only |
| 2026-12-19 | `8642d89` | fix(db): grant service_role access in schema.sql |
| 2026-12-19 | `ef170bf` | feat: send email through Brevo so reports reach any address |
| 2026-12-19 | `f8c70fa` | docs: record the reason for the two days off in the build log |
| 2026-12-20 | `4681c6c` | docs: answer the retro to match the brief, add live intake results and price spot-check |
| 2026-12-20 | `e8bb804` | docs: document the 12-month lead retention query |
| 2026-12-20 | `2819948` | docs: add real hours and the day 5 and 6 entries to the build log |
| 2026-12-20 | `45b013e` | docs: add the demo video link to the README |
| 2026-12-20 | `f1623ac` | docs: add day 6 hours to the build log |
| 2026-12-20 | `8789077` | docs: replace the outdated hours note in the build log |
