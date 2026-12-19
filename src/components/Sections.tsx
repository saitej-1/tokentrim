import { FAQ } from "@/data/faq";

export function CalculatorSection({ children }: { children: React.ReactNode }) {
  return (
    <section id="calculator" aria-labelledby="calc-h" className="scroll-mt-6 border-y border-line bg-card/60 py-16">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <h2 id="calc-h" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Your workload
        </h2>
        <p className="mt-2 mb-10 max-w-xl text-muted">It takes about a minute. Nothing leaves your browser until you ask for an email.</p>
        {children}
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section aria-labelledby="faq-h" className="mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
      <h2 id="faq-h" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Questions
      </h2>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {f.q}
              <span aria-hidden="true" className="font-mono text-xl text-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-2xl text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-5 py-8 text-center text-sm text-muted">
      <p>Tokentrim is an independent estimate tool. Prices change; check the provider before you buy.</p>
      <p className="mt-2">
        <a className="underline" href="/privacy">Privacy</a> · <a className="underline" href="/forget">Delete my data</a>
      </p>
    </footer>
  );
}

const TERMS = [
  { t: "AI model", d: "The AI behind a product, such as GPT behind ChatGPT, Claude or Gemini. Bigger models cost more per use." },
  { t: "LLM", d: "Short for large language model: an AI model that reads and writes text." },
  { t: "Token", d: "The small piece of text an AI is charged by. One token is about three-quarters of a word." },
  { t: "Reusing text (caching)", d: "If you send the same instructions every time, the provider charges less to reuse them." },
  { t: "Overnight batch", d: "Work that can wait up to a day runs in a batch, at a discount." },
  { t: "Quality level", d: "How strong a model needs to be. We only suggest models with a published quality score, so a cheaper one is not a worse guess." },
] as const;

export function Glossary() {
  return (
    <section aria-labelledby="gloss-h" className="mx-auto w-full max-w-3xl px-5 pb-6 sm:px-8">
      <h2 id="gloss-h" className="font-display text-2xl font-semibold tracking-tight">
        Words used on this page
      </h2>
      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {TERMS.map((x) => (
          <div key={x.t}>
            <dt className="font-semibold">{x.t}</dt>
            <dd className="mt-0.5 text-sm text-muted">{x.d}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
