# Guide: three real customer conversations

A working guide for the builder. It is not one of the graded files. The graded file is `CUSTOMER_CONVERSATIONS.md`, and only what really happened goes in it. Invented conversations mean instant rejection, so if a call does not happen, write that honestly instead.

Goal: three people who pay for LLM APIs look at the live app, and you write down what they actually say. Fifteen minutes each is enough. Plan on one day: reach out in the morning, talk in the afternoon, write up the same evening.

## 1. Who counts

Anyone who pays for, or helps decide, LLM API spend:
- a startup founder or CTO using OpenAI, Anthropic or Gemini
- a backend or ML engineer who owns the integration
- a team lead or an intern at a company that ships an AI feature
- a freelancer who builds AI features for clients and sees the bill

Aim for three different people, not three from one team. Friends who build things count, as long as they really use LLM APIs and you tell them to be blunt. Ask permission before you quote them and agree whether they are named, described by role or anonymous.

## 2. Where to find them today

- People you already know: college seniors and alumni working at startups, hackathon teammates, internship contacts.
- Developer communities you are already in (Discord, Slack, WhatsApp groups, LinkedIn). Ask in a post or a message.
- Founders you can message directly.
- Do not post identical messages to many strangers. Three good conversations beat thirty ignored messages.

## 3. The message (edit it to sound like you)

> Hi [name], I'm a student building a small free tool that estimates how much a team could save on LLM API costs (cheaper models, caching, batching). I'd love 15 minutes of honest feedback from someone who actually pays for these APIs. You'd try it on your own numbers (or made-up ones if you prefer), and I'll ask what you don't believe. Is there a time today or tomorrow? No sales pitch, and I'll only quote you if you say yes.

Rules for the message: say what you are, say it is free, ask for a specific small thing, offer made-up numbers so nobody has to share real spend. Do not claim any traction you don't have.

## 4. Before the call (5 minutes)

- Open the live site in a private window and run the example once.
- Have the link ready to paste into the chat.
- Open `CUSTOMER_CONVERSATIONS.md` or a blank note. Start writing during the call.
- If you can, ask whether you may take notes, and tell them nothing will be shared without their OK.

## 5. The call (about 15 minutes)

**Minutes 0 to 3, their world (ask before you show anything).**
1. What do you spend a month on LLM APIs, roughly, and did the last bill surprise you?
2. Which workload or feature costs the most? How do you know?
3. Have you tried a cheaper model, caching or batching? What stopped you?

Do not describe the product yet. Let them talk. Their words about the problem are the most useful part.

**Minutes 3 to 10, they use it (share the link, stay quiet).**
4. Ask them to describe their workload in the box, or use the example. Watch where they hesitate.
5. After the report: "Which number do you not believe, and why?"
6. "What would you need to see to trust it?" (Point at "Show the working" only if they ask where numbers come from.)
7. For the token counter: "Would you paste a real prompt here?" Notice if the privacy note changes the answer.

**Minutes 10 to 15, the value (ask for the truth).**
8. "Would you send this report to someone? Who, and what would you say?"
9. "If this told you to switch models, what would stop you?"
10. "What is missing that you expected?"
11. Last: "What is the one thing I should fix first?"

Rules while they use it: do not explain, do not defend, do not lead ("isn't it clear?"). If they are confused, that is the finding. Ask "what did you expect to happen?"

## 6. Notes to capture (while it is fresh)

Write these down in the same session. Write quotes as they said them, even if they are blunt.

- Role and company type, and how you reached them. (Date, too.)
- Spend range and setup in their words. Do not guess figures they did not give.
- The exact words they used about the problem.
- Where they got stuck or did not believe a number.
- One thing that surprised you.
- What you changed in the product because of it. If you changed nothing, say so and say why.

## 7. Turning notes into `CUSTOMER_CONVERSATIONS.md`

For each person: 150 to 300 words, using the headings already in that file. Rules:
- Only what happened. Use "they said" and quotes, not summaries that sound neat.
- If you only had a written chat, say so. Written conversations count.
- If their feedback was negative, keep it. Honest criticism with a real change is worth more than praise.
- Do not write a "what I changed" line unless you actually changed something. After you change the product, link the commit.
- Remove anything they asked you to keep private. Do not include names, companies or figures without their OK.

## 8. If you cannot get three

Say so in `CUSTOMER_CONVERSATIONS.md`: how many conversations happened, how you tried to reach the others, and what you learned. A short honest file is better than a padded one, and far better than an invented one. Ask for the three as early as you can today, because replies take time.

## 9. Things to avoid

- Do not offer money or gifts for praise. Do not ask for a testimonial.
- Do not show someone's real numbers publicly. The share link is public, so if they use real spend, tell them first.
- Do not email Credex questions during the week (the brief forbids it). These conversations are with your own contacts.
- Do not rewrite the quotes to sound better.
