"use client";

import { MODELS, findModel } from "@/data/models";
import { COMMITTED_DISCOUNT, ROUTING_EASY_SHARE, allModelPrices, type Lever, type LineResult } from "@/lib/engine";
import { useMoney, CurrencyProvider } from "@/components/Currency";
import { Spotlight } from "@/components/Spotlight";
import { ReportTools } from "@/components/ReportTools";
import { Working } from "@/components/Working";
import { LEVERS, type LineReport, type WorkloadReport } from "@/lib/report";

const LEVER_LABEL: Record<Lever, string> = {
  downgrade: "Switch to a cheaper AI model",
  routing: "Send easy jobs to a cheaper model",
  trim: "Trim wasted words (shorter prompts and answers)",
  caching: "Reuse text you repeat",
  batch: "Run non-urgent work overnight",
  committed: `Optional: promise a minimum spend (${COMMITTED_DISCOUNT * 100}% off)`,
};

const name = (id: string) => findModel(id)?.name ?? id;

function recommendationText(r: LineResult, currentId: string): string {
  if (r.recommendation.length === 1) {
    return r.recommendation[0].modelId === currentId ? "Stay on your current model" : name(r.recommendation[0].modelId);
  }
  return r.recommendation.map((s) => `${Math.round(s.share * 100)}% ${name(s.modelId)}`).join(" + ");
}

function reason(r: LineResult): string {
  const best = [...r.steps].sort((a, b) => b.saving - a.saving)[0];
  if (!best || best.saving <= 0) return "Already efficient: none of our levers saves money on this line.";
  return `Biggest saving: ${best.note.replace(/\.$/, "")}.`;
}

function Headline({ label, value, tone }: { label: string; value: string; tone?: "good" }) {
  return (
    <div className="spot rounded-2xl border border-line bg-card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p
        className={`mt-1 font-mono text-2xl font-semibold tracking-tight sm:text-3xl ${tone === "good" ? "text-accent" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}

function LeverChart({ report }: { report: WorkloadReport }) {
  const { fmt } = useMoney();
  const max = Math.max(...LEVERS.map((l) => report.byLever[l]), 0.0001);
  return (
    <section aria-labelledby="chart-h" className="spot rounded-2xl border border-line bg-card p-5">
      <h3 id="chart-h" className="font-display text-xl font-semibold">
        Where the savings come from
      </h3>
      <ul className="mt-4 space-y-3">
        {LEVERS.map((l) => (
          <li key={l} className="grid grid-cols-[minmax(0,9rem)_1fr_6.5rem] items-center gap-3 text-sm sm:grid-cols-[13rem_1fr_7rem]">
            <span>{LEVER_LABEL[l]}</span>
            <span className="h-3 rounded-full bg-paper" aria-hidden="true">
              <span
                className="bar-grow block h-3 rounded-full bg-accent"
                style={{ width: `${(report.byLever[l] / max) * 100}%`, "--d": `${LEVERS.indexOf(l) * 120}ms` } as React.CSSProperties}
              />
            </span>
            <span className="text-right font-mono">{fmt(report.byLever[l])}/mo</span>
            <div className="col-span-3">
              <Working report={report} lever={l} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        Levers are applied in this order. Each saving is measured after the one before it, so nothing is counted twice.
      </p>
    </section>
  );
}

function LineCard({ lr, index }: { lr: LineReport; index: number }) {
  const { fmt } = useMoney();
  const { line, result, options } = lr;
  // Line totals leave out the optional commitment, so they add up to the headline range's high end.
  const commitment = result.steps.filter((x) => x.lever === "committed").reduce((t, x) => t + x.saving, 0);
  const withoutCommitment = result.optimisedMonthly + commitment;
  return (
    <article className="spot rounded-2xl border border-line bg-card p-5">
      <h4 className="font-display text-lg font-semibold">
        Line {index + 1}: {name(line.modelId)}
        <span className="ml-2 text-sm font-normal text-muted">
          {line.requestsPerMonth.toLocaleString("en-US")} requests a month, {line.task}
        </span>
      </h4>
      <div className="mt-3 flex items-end text-sm">
        <span>Now</span>
        <span className="leader" />
        <span className="font-mono">{fmt(result.currentMonthly)}/mo</span>
      </div>
      <div className="flex items-end text-sm">
        <span>
          Recommended: <strong>{recommendationText(result, line.modelId)}</strong>
        </span>
        <span className="leader" />
        <span className="font-mono">{fmt(withoutCommitment)}/mo</span>
      </div>
      <div className="flex items-end text-sm font-semibold text-accent">
        <span>You save</span>
        <span className="leader" />
        <span className="font-mono">{fmt(result.monthlySavings - commitment)}/mo</span>
      </div>
      <p className="mt-2 text-sm text-muted">{reason(result)}</p>

      <h5 className="mt-5 text-sm font-semibold">Top three model options for this job</h5>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <caption className="sr-only">Cheapest models that meet the quality this job needs</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">Model</th>
              <th scope="col" className="py-1 pr-3 font-medium">Tier</th>
              <th scope="col" className="py-1 pr-3 font-medium">Cost a month</th>
              <th scope="col" className="py-1 font-medium">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {options.map((o) => (
              <tr key={o.modelId} className="border-t border-line align-top">
                <th scope="row" className="py-2 pr-3 font-medium">{o.name}</th>
                <td className="py-2 pr-3">{o.tier}</td>
                <td className="py-2 pr-3 font-mono">{fmt(o.monthly)}</td>
                <td className="py-2 text-muted">{o.tradeoff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer underline">Compare all {MODELS.length} priced models for this job</summary>
        <p className="mt-2 text-xs text-muted">
          List prices with no levers applied, cheapest first. “Unrated” models have no sourced quality tier, so we price
          them but never recommend them.
        </p>
        <div className="mt-2 max-h-96 overflow-auto">
          <table className="w-full min-w-[28rem] text-left">
            <caption className="sr-only">Monthly cost of every priced model for this job</caption>
            <thead className="sticky top-0 bg-card text-muted">
              <tr>
                <th scope="col" className="py-1 pr-3 font-medium">Model</th>
                <th scope="col" className="py-1 pr-3 font-medium">Quality tier</th>
                <th scope="col" className="py-1 pr-3 font-medium">Cost a month</th>
                <th scope="col" className="py-1 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {allModelPrices(line).map((p) => (
                <tr key={p.modelId} className={`border-t border-line ${p.modelId === line.modelId ? "font-semibold" : ""}`}>
                  <th scope="row" className="py-1.5 pr-3 font-medium">{p.name}</th>
                  <td className="py-1.5 pr-3">{p.tier ?? "Unrated"}</td>
                  <td className="py-1.5 pr-3 font-mono">{fmt(p.monthly)}</td>
                  <td className="py-1.5 text-muted">
                    {p.modelId === line.modelId ? "Your current model" : p.fits ? "" : "Prompt too long for this model"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}

function ResultsBody({ report }: { report: WorkloadReport }) {
  const { fmt, fmtRange } = useMoney();
  const top = [...LEVERS].filter((l) => l !== "committed").sort((a, b) => report.byLever[b] - report.byLever[a])[0];
  return (
    <div className="space-y-5">
      <p className="spot rounded-2xl border border-line bg-card p-5 text-base">
        <strong>In plain words:</strong> you spend about {fmt(report.currentMonthly)} a month on AI.{" "}
        {report.savingsHigh >= 1
          ? `The biggest saving is to ${LEVER_LABEL[top].replace(/^./, (c) => c.toLowerCase())}, worth about ${fmt(report.byLever[top])} a month. Everything below shows how we got there.`
          : "You are already close to the cheapest sensible setup, so we are not inventing savings."}
      </p>
      <p className="text-xs text-muted">
        <span aria-hidden="true">✓ </span>Prices read from each provider’s official pricing page on{" "}
        <time dateTime="2026-12-15">15 December 2026</time>. Sources are listed in the project repository.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Headline label="You spend today" value={`${fmt(report.currentMonthly)}/mo`} />
        <Headline
          label="Savings a year (range)"
          value={fmtRange(report.savingsLow * 12, report.savingsHigh * 12)}
          tone="good"
        />
        <Headline label="Optional commitment adds, up to" value={`${fmt(report.commitmentExtra * 12)} a year`} />
      </div>

      <p className="text-xs text-muted">
        The low end assumes no routing, no trimming and only half the caching we model. The high end assumes every lever works as
        modelled. Neither includes the optional commitment, which is shown separately because it needs a spend promise.
      </p>

      {report.verdict === "low" && (
        <p className="rounded-2xl border border-warn bg-warn-soft p-4 text-sm">
          <strong>Honest answer: you are already close to efficient.</strong> We found about{" "}
          {fmt(report.savingsHigh)} a month at most, so we will not invent more. The useful next step is to be told when
          prices drop for your stack.
        </p>
      )}
      {report.verdict === "high" && (
        <p className="rounded-2xl border border-accent bg-accent-soft p-4 text-sm">
          <strong>Savings this large are worth a conversation.</strong> Meterline’s routing gateway and committed capacity
          are built to capture more of the up to {fmt(report.savingsHigh)} a month. Ask for a call below.
        </p>
      )}

      <LeverChart report={report} />
      <ReportTools report={report} />

      <section aria-labelledby="lines-h" className="space-y-4">
        <h3 id="lines-h" className="font-display text-xl font-semibold">
          Line by line
        </h3>
        {report.lines.map((lr, i) => (
          <LineCard key={i} lr={lr} index={i} />
        ))}
      </section>

      <section aria-labelledby="assume-h" className="spot rounded-2xl border border-line bg-card p-5 text-sm">
        <h3 id="assume-h" className="font-display text-lg font-semibold">
          What we assumed
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          <li>Prices come from each provider’s official pricing page, read on 15 December 2026.</li>
          <li>Gemini 3.8 Flash uses its price from 1 January 2027, when it doubles.</li>
          <li>
            Order of levers: cheaper model, then routing, then caching, then batch, then a flat {COMMITTED_DISCOUNT * 100}% Meterline
            commitment discount.
          </li>
          <li>
            Routing assumes {ROUTING_EASY_SHARE * 100}% of requests are easy enough for the cheapest light model. That is an assumption,
            not a measurement of your traffic. Routing is skipped for must-stay-frontier and agent jobs.
          </li>
          <li>Caching assumes a high hit rate and ignores the one-off cost of writing the cache.</li>
          <li>Only models with a sourced quality tier are ever recommended. Quality is judged per task by tier, not per prompt.</li>
        </ul>
      </section>
    </div>
  );
}

export function ResultsView({ report }: { report: WorkloadReport }) {
  return (
    <CurrencyProvider>
      <Spotlight />
      <ResultsBody report={report} />
    </CurrencyProvider>
  );
}
