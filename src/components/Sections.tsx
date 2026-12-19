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
    </footer>
  );
}
