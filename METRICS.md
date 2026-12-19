# Metrics

Daily active users is the wrong number for this product. People come once, when a bill surprises them, and again only if prices move. A product like that can be healthy with almost no daily users and broken with many. These are the numbers I would watch instead.

## The one number that matters: real reports

**Reports run on the visitor's own numbers, per 100 visitors.** A report on the built-in example does not count. A visitor who types or edits their own workload has told us something true about their spend. Everything else depends on this. Measure it by flagging whether any field differs from the example when "Trim my bill" is pressed.

## Supporting numbers

1. **Intake success rate.** Of AI intake attempts, how many produce a form the visitor accepts without starting over. If it is low, the prompt or the model is the problem and the manual form is carrying the product. Also record how often the fallback message appears.
2. **Guess correction rate.** Of fields marked "guessed", how many are edited. If nobody edits them, either the guesses are good or nobody is reading them. Compare with how far the final report moves from the first one.
3. **Email rate per real report.** How many leave an email. This is the test of whether the report is worth something.
4. **Qualified share.** Of emails, how many have savings above $1,000 a month. This is what Meterline wants and it decides whether the audience is right.
5. **Share rate.** Reports whose link is copied or opened by someone else. The shared page is the growth loop, so a link opened by a stranger is worth more than a page view.
6. **Run-your-own from a shared page.** Of strangers who open a shared report, how many start their own. This measures whether the loop closes.

## Guardrail numbers

Daily AI spend against the $2 cap, rate-limit hits, and honeypot hits. If the cap is reached on most days, either the tool is working or it is being abused, and the logs say which.

## What I would not track

Page views, session length and bounce rate. A visitor who gets a number in 30 seconds and leaves is a success.

## How it would be collected

A small event table (report run, intake result, email left, link copied, shared page opened) without personal data. No third-party analytics script until there is a reason to load one, because every script costs performance and the product's promise includes privacy.

## Review habit

Look at the funnel weekly. Change one thing at a time. If real reports per 100 visitors does not rise after two changes, the problem is the first screen, not the report.
