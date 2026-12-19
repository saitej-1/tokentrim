import type { Lever } from "@/lib/engine";
import { Working } from "@/components/Working";
import { LEVERS, formatUsd, type WorkloadReport } from "@/lib/report";

// "Show your working": each saving is a card with the number, the engine step behind it and where
// its inputs come from. Computed from the real engine, never typed in. The cube stack is the
// saving as a share of today's bill, one cube per 5%.
const WORKING: Record<Lever, { name: string; record: string; source: string }> = {
  downgrade: { name: "Switch to a cheaper model", record: "Step 1 of 6: the cheapest AI that is still good enough for the job", source: "Price lists the providers publish, plus public quality scores" },
  routing: { name: "Send easy jobs to a cheaper model", record: "Step 2 of 6: half the requests are simple enough for a small, cheap model", source: "Our assumption (50%), stated in every report" },
  trim: { name: "Trim wasted words", record: "Step 3 of 6: tighter prompts and shorter answers mean fewer tokens to pay for", source: "OpenAI cost guide, LLMLingua research. Our cuts are much smaller (15% and 20%)" },
  caching: { name: "Reuse text you repeat", record: "Step 4 of 6: text you send every time is charged at a lower price", source: "Price lists the providers publish" },
  batch: { name: "Run non-urgent work overnight", record: "Step 5 of 6: work that can wait a day gets the provider's batch discount", source: "Price lists the providers publish" },
  committed: { name: "Promise a minimum spend", record: "Step 6 of 6: a flat 20% off what is left, optional", source: "Needs a spending promise, so it is shown separately" },
};

export function ProofCards({ report }: { report: WorkloadReport }) {
  const cards = LEVERS.filter((l) => l !== "committed" && report.byLever[l] > 0);
  return (
    <section aria-labelledby="proof-h" className="mx-auto w-full max-w-6xl px-5 pb-6 sm:px-8">
      <h2 id="proof-h" className="font-display text-3xl font-semibold tracking-tight">Every number shows its working.</h2>
      <p className="mt-2 max-w-2xl text-muted">
        These cards come from the example workload above, calculated by the same engine your report uses.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((lever, ci) => {
          const w = WORKING[lever];
          const saving = report.byLever[lever];
          const cubes = Math.max(1, Math.round((saving / report.currentMonthly) * 20));
          return (
            <li
              key={lever}
              data-reveal=""
              style={{ "--reveal-delay": `${ci * 90}ms` } as React.CSSProperties}
              className="lift spot rounded-2xl border border-line bg-card p-5"
            >
              <p className="text-sm text-muted">{w.name}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-accent">{formatUsd(saving)}/mo</p>
              <div className="mt-3 flex flex-wrap gap-[3px]" role="img" aria-label={`${Math.round((saving / report.currentMonthly) * 100)}% of today's bill`}>
                {Array.from({ length: 20 }, (_, i) => (
                  <span key={i} className={`size-2.5 rounded-[2px] ${i < cubes ? "bg-accent" : "bg-line"}`} />
                ))}
              </div>
              <dl className="mt-4 space-y-2 border-t border-line pt-3 text-xs">
                <div><dt className="font-mono uppercase tracking-wider text-muted">Record</dt><dd>{w.record}</dd></div>
                <div><dt className="font-mono uppercase tracking-wider text-muted">Source</dt><dd>{w.source}</dd></div>
              </dl>
              <div className="mt-3">
                <Working report={report} lever={lever} summary="Show the price rows" />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
