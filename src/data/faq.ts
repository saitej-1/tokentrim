// Shared by the page and LANDING_COPY.md. Keep the two in step.
export const FAQ = [
  {
    q: "Is my data stored?",
    a: "Your form stays in your browser. If you ask us to email a report, we store the email and details you type, and nothing else. Shared report links contain models and volumes only: no email, no company. If you use the describe box, that text is sent once to an AI service and not stored by us. On the free tier, Google may use it to improve its products, so keep it free of private details.",
  },
  {
    q: "How accurate is this?",
    a: "It is an estimate from published list prices, shown as a range. The low end assumes no routing, no trimming and half the caching we model. The high end assumes every lever works. Caching ignores one-off cache write costs. Treat it as a strong first number, not an invoice.",
  },
  {
    q: "Where do the prices come from?",
    a: "From each provider's official pricing page, read on 15 December 2026. Every model, its source link and any caveat is listed in PRICING_SOURCES.md in the repository.",
  },
  {
    q: "Why does it only recommend some models?",
    a: "A model is recommended only if it has a sourced quality tier. Unrated models can be your current model, but we never suggest one we cannot support.",
  },
  {
    q: "What is Meterline?",
    a: "Meterline is a way to commit to LLM spend for 20% off list price. Reports show it as the last, separate lever, so you can see what it adds on its own.",
  },
] as const;
