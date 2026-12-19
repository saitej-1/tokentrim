# Deploy and submit checklist

Deadline: **21 Dec 2026, 11:59 PM IST**. Do the steps in order. Each one says how to know it worked.
Everything here needs your own accounts, so it is yours to do. Never paste a key into chat or commit it.

## 1. GitHub (about 10 minutes)

- [ ] Create an empty **public** repo on GitHub (no README, no .gitignore).
- [ ] `git remote add origin <repo url>` then `git push -u origin main`.
- [ ] Open the **Actions** tab. The CI run must be **green** (lint, type-check, tests). Fix red before anything else.
- [ ] Check the repo page: no `.env*` file except `.env.example`.

## 2. Supabase (leads database)

- [ ] Create a project. Open **SQL editor**, paste all of `supabase/schema.sql`, run it.
- [ ] Check: Table editor shows `leads` with `verify_token` and `verified_at`, and the `verified_leads` view exists.
- [ ] Copy the project URL and the **service role** key (Settings, API). The service role key is secret: server only.

## 3. Resend (email)

- [ ] Create an account and an API key.
- [ ] Without a verified domain, Resend only delivers to your own sign-up address. That is fine for the demo, but then **test with that address**. With a domain, set `RESEND_FROM` to a sender on it.

## 4. Anthropic key (AI intake)

- [ ] Create an API key in the Console.
- [ ] **Set a monthly spend limit on that key or workspace.** The app's $2/day cap lives in memory per instance, so the provider limit is the real cap.

## 5. Vercel

- [ ] Import the GitHub repo. Framework: Next.js (auto). Build settings stay default.
- [ ] Add environment variables (Production):

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | free key from Google AI Studio (used first). Optional if you set the Anthropic key |
| `ANTHROPIC_API_KEY` | optional paid alternative; leave empty to use only Gemini |
| `INTAKE_MODEL` | leave empty (default `claude-haiku-5-5`) |
| `LLM_DAILY_CAP_USD` | `2` |
| `SUPABASE_URL` | project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key |
| `BREVO_API_KEY` | Brevo key (SMTP & API, API keys). Mails anyone, no domain needed |
| `MAIL_FROM_EMAIL` | the sender address you verified in Brevo |
| `RESEND_API_KEY` | optional fallback key |
| `RESEND_FROM` | verified sender, or leave empty for the default |
| `NEXT_PUBLIC_SITE_URL` | the deployed URL, no trailing slash (set after the first deploy, then redeploy) |

- [ ] Deploy, then set `NEXT_PUBLIC_SITE_URL` to the real URL and **redeploy** (share links and emails use it).
- [ ] Only `NEXT_PUBLIC_SITE_URL` may be public. Never prefix a secret with `NEXT_PUBLIC_`.

## 6. Test the live site like a stranger (private window)

- [ ] Home page loads; hero and calculator work.
- [ ] "Try the example" gives a report with a savings range.
- [ ] Describe a workload in words, press **Fill the form for me**. It should fill the form. If it errors, check the Anthropic key and Vercel logs.
- [ ] Token counter: paste a sample, press Count tokens, then Use these numbers.
- [ ] Save the report with **your Resend address**. Check: email arrives, the report link opens, the confirm link shows "Email confirmed", and `verified_at` is filled in Supabase.
- [ ] Open the report link and paste it into a chat app or a social-card checker: the preview image shows the savings range.
- [ ] Open a made-up link like `/r/abc`: it must show a 404.

## 7. Quality gates

- [ ] Lighthouse (Chrome DevTools, **mobile**, in a private window) on the live URL: Performance 85+, Accessibility 90+, Best Practices 90+. I measured 95 to 100 locally, but the live number is the one that counts.
- [ ] Secret check: `git grep -nE "sk-|service_role|eyJ"` in the repo returns nothing. Search the live page source for your key prefixes too.

## 8. Docs you must finish yourself (rejection risk)

- [ ] **CUSTOMER_CONVERSATIONS.md**: three REAL conversations, 150 to 300 words each. Invented ones mean instant rejection. If you have not spoken to anyone yet, do it today and write only what happened.
- [ ] **README.md**: replace the TODOs: deployed URL and demo video link.
- [ ] **BUILD_LOG.md**: real hours per day, and the reason for each zero day.
- [ ] **RETRO.md**: rewrite in your own words, answer Q3 and Q5, keep the exact question headings, 150 to 400 words each, disclose the AI use.
- [ ] **PROMPTS.md**: run the intake on about 10 real descriptions and record what happened.
- [ ] Spot-check 3 or 4 prices in `PRICING_SOURCES.md` against the provider pages.
- [ ] Re-run Lighthouse and refresh screenshots in `docs/screenshots/` if the live site looks different.

## 9. Demo video (2 to 3 minutes)

Screen-record: example report, AI intake, token counter, save report and confirm email, shared link and its preview, then the tests passing. Upload (YouTube unlisted works), paste the link into README.

## 10. Commits and the 5-day rule

- [ ] The brief asks for commits on 5 different calendar days. Current commits are on **15 and 19 Dec only**. With 20 and 21 Dec that is at most 4. I will not backdate commits, so either accept this or explain it honestly in BUILD_LOG. Make small real commits on 20 and 21 Dec (docs, your own edits).
- [ ] The **latest commit on main must have a green CI run**. Check Actions after your last push.

## 11. Submit

- [ ] Open the Google Form and paste the public repo URL and the live URL.
- [ ] Re-read the list of required files in the brief once, then submit before the deadline. Do not email Credex questions during the week.

## After you submit

- [ ] Calendar reminder for 12 months out to delete old leads (see ARCHITECTURE.md, Personal data).
