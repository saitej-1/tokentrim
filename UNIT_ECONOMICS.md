# Unit economics

Everything below is an assumption unless it says it is measured. Replace the assumed numbers with real ones once there is traffic. The marked values are the ones I am least sure of.

## Cost to serve one visitor

- **Calculator and report:** run in the browser. Server cost is a page view on a free hosting tier: effectively $0 at this scale.
- **AI intake (measured from the code's own estimate):** about 800 tokens in and at most 500 out on Claude Haiku 5.5 at $0.10 and $0.50 per million tokens: 800 × 0.10 / 1,000,000 + 500 × 0.50 / 1,000,000 ≈ **$0.00033 per intake**. The daily cap of $2 allows about 6,000 intakes a day.
- **Lead email and storage:** a transactional email and one database row. Both providers have free tiers that cover thousands a month. Assume **$0.001 per lead** once past the free tier.

So the variable cost of a visitor who uses everything is under half a cent. The fixed cost is the domain.

## The funnel (assumed, per 1,000 visitors)

| Step | Rate | Count |
|---|---|---|
| Visitor runs a report | 40% (assumed) | 400 |
| Report is on their own numbers, not the example | 60% (assumed) | 240 |
| Leaves an email | 10% of reports (assumed) | 40 |
| Savings above $1,000 a month | 15% of leads (assumed) | 6 |

## Value of a qualified lead

Meterline's real deal size and close rate are not known to me. I used **a 10% close rate and a $12,000 first-year contract (both assumed, the least certain numbers here)**.

6 qualified leads × 10% × $12,000 = **$7,200 of first-year value per 1,000 visitors**, against well under $5 of serving cost. Even if every rate were a third of what I assumed, the cost per qualified lead is far below any normal acquisition cost.

## Where the model is fragile

1. **The traffic.** Serving cost does not matter if there are not enough visitors. The model says nothing about how to get them; `GTM.md` does.
2. **The 10% close rate.** If the real number is 2%, value per 1,000 visitors drops to about $1,440. Still positive, but the effort per lead matters more.
3. **Abuse.** The spend cap bounds the worst case to $2 a day, about $60 a month, even if every request is hostile. That is the maximum loss from the AI feature.
4. **Price drift.** If prices change and the table is stale, reports mislead. The cost of keeping prices current is human time, not money, and is the real running cost of the product. I would budget two hours a month.

## What I would measure first

Reports on user-entered numbers per visitor, emails per such report, and the share of emails above $1,000 a month. Those three replace the three assumed rates and show whether the funnel works before any money is spent on traffic.
