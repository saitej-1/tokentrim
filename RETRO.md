# Retro

**Read this first.** Claude (an AI coding assistant) helped build this project and drafted this file from what really happened in the session. Questions 3 and 5 need the builder's own experience and are left as TODO. Replace the headings below with the exact five questions from the brief, rewrite every answer in your own words, and check each fact before submitting. Each answer must end up between 150 and 400 words.

## AI tool use (disclosure)

Claude Code (model Sonnet 5.5) wrote most of the code, tests and documents under my direction, and read official pricing pages through research agents. Its summaries were treated as claims to check, not facts. I used it for: the cost engine and tests, schemas, API routes, UI, CI and these documents. I did the direction and review. The prices, tier placements and every number in the reports trace to the sources named in `PRICING_SOURCES.md` and `MODEL_TIERS.md`. TODO: add anything you did by hand.

## Question 1: What was the hardest bug or problem, and how did you find it?

Two real ones. The first was a blocked install: Vitest would not install because of a peer-dependency conflict with `@types/node` (the project had version 20, the test runner needed 22 or newer). The error message named both versions, and upgrading `@types/node` fixed it. The second was in the page layout: the hero headline words ran together ("Findoutwhat") after I animated each word. The words were `inline-block` elements, and a trailing space inside such an element collapses. I found it by taking a screenshot of the built page instead of trusting that it compiled, and fixed it by moving the space outside the element. A related lesson: a Lighthouse performance score dropped from 100 to 72 after adding the hero. I did not assume the particle animation was at fault. I ran it twice more and got 95 and 99, so the 72 was noise from a busy machine. TODO: add your own hardest bug if it was different, and how long each took.

## Question 2: What did you change your mind about?

Two things. I started by recommending models from a hard-coded guess of which were "good enough". That was a judgment call with no source, so I replaced it with a written rule based on the Artificial Analysis index, with thresholds in `MODEL_TIERS.md`, and made the engine refuse to recommend any model without a rating. That removed 19 of 32 models from suggestions, and the product became more honest for it. The second: I planned to use Groq and Together AI for open-weight model prices. Neither publishes Llama inference prices publicly (one says "contact sales", the other lists no Llama prices), so I used DeepInfra and wrote down why. I also turned off the `cacheComponents` setting in `next.config.ts`: with it on, every awaited route parameter outside a Suspense boundary became a build error, and the feature was not needed for a calculator that runs in the browser. TODO: add anything you changed your mind about in the product itself, such as the name or the lever order.

## Question 3: How did your intake prompt change over the week?

TODO (needs you). I cannot honestly write this one: the prompt has not yet been run against real descriptions with a live API key. What I can say is how it was designed: it returns JSON only, lists the valid model ids, requires every guessed field to be named in `inferred`, and the output is validated by a schema before anyone sees it. The multiply-by-30 rule was narrowed to per-day and per-night counts. After you run it on 10 real descriptions, record what failed, what you changed in `src/lib/intake.ts`, and the before and after validity rate. Link the results from `PROMPTS.md`.

## Question 4: Where did the AI tool get something wrong or need correcting?

Real examples from this build. When reading prices, one source's FAQ and its table disagreed on the price of Mistral Large; the table was used and the conflict was written down. DeepSeek's price columns were in an order that had to be inferred, and that inference is flagged in `PRICING_SOURCES.md`. A summary of Gemini models from a research agent was unreliable, so the report used the page text itself. The AI also nearly removed the Tailwind loader from `next.config.ts` while cleaning it up; I caught that the styles depend on it. It wrote the AI call with a raw HTTP request until a check against the API reference showed the official SDK should be used. And my first draft of the test list for this repo described tests that did not exist; I checked it against the real test names and rewrote it. TODO: add corrections you made yourself.

## Question 5: What would you do with another week, and how would you rate yourself?

TODO (needs you). Candidates I would defend: run the intake prompt on real descriptions; add a shared rate limit so abuse limits are global; schedule a monthly price re-check; hold the three customer conversations before building more; measure the funnel in `METRICS.md`. Rate yourself honestly against the brief and name what you would be embarrassed to be asked about in an interview.
