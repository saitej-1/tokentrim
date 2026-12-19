import { CalculatorLoader } from "@/components/CalculatorLoader";
import { EXAMPLE_LINES } from "@/data/example";
import { analyseWorkload, formatUsd } from "@/lib/report";

// The receipt in the hero is computed by the real engine from the example workload, not typed in.
const example = analyseWorkload(EXAMPLE_LINES.map((e) => e.line));

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-20">
      <header className="grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-20">
        <div>
          <p className="font-display text-lg font-semibold">Tokentrim</p>
          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Find out what your LLM bill should be.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Describe your AI workload in plain English. See what cheaper models, caching and batching would save you, in
            seconds, with sources.
          </p>
          <p className="mt-4 text-sm text-muted">
            Free. No login. Prices read from official pages on 15 December 2026.
          </p>
        </div>
        <aside
          aria-label="Example report"
          className="rise -rotate-1 rounded-sm border border-line bg-card p-6 shadow-[6px_6px_0_var(--line)]"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Example workload</p>
          <p className="mt-1 text-sm text-muted">A support bot and a nightly tagging job, both on GPT-4o.</p>
          <div className="mt-4 flex items-end text-sm">
            <span>Today</span>
            <span className="leader" />
            <span className="font-mono">{formatUsd(example.currentMonthly)}/mo</span>
          </div>
          <div className="flex items-end text-sm">
            <span>Trimmed</span>
            <span className="leader" />
            <span className="font-mono">{formatUsd(example.optimisedMonthly)}/mo</span>
          </div>
          <div className="mt-3 border-t-2 border-ink pt-3">
            <p className="text-sm text-muted">Saved in a year</p>
            <p className="font-mono text-4xl font-semibold text-accent">{formatUsd(example.annualSavings)}</p>
          </div>
        </aside>
      </header>

      <main id="main">
        <CalculatorLoader />
      </main>

      <footer className="mt-16 border-t border-line pt-6 text-sm text-muted">
        <p>
          Is my data stored? Your form stays in your browser. If you ask us to save a report, we store the email and
          details you type, and nothing else. How accurate is this? It is an estimate from published prices and stated
          assumptions, shown with every report.
        </p>
      </footer>
    </div>
  );
}
