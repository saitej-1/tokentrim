"use client";

import { useMemo, useState } from "react";
import { useMoney } from "@/components/Currency";
import type { WorkloadReport } from "@/lib/report";
import { VOLUME_STEPS, reportMarkdown, whatIf } from "@/lib/whatif";

// Two small tools under the headline numbers: a traffic slider and a copy-as-Markdown button.
export function ReportTools({ report }: { report: WorkloadReport }) {
  const { fmt, fmtRange } = useMoney();
  const [i, setI] = useState(VOLUME_STEPS.indexOf(1));
  const [copied, setCopied] = useState(false);
  const factor = VOLUME_STEPS[i];
  const scaled = useMemo(() => whatIf(report, factor), [report, factor]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(reportMarkdown(report));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section aria-labelledby="tools-h" className="spot rounded-2xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id="tools-h" className="font-display text-xl font-semibold">
          What if your traffic changes?
        </h3>
        <button
          type="button"
          onClick={copy}
          className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold transition-colors duration-300 hover:border-ink hover:bg-paper"
        >
          {copied ? "Copied" : "Copy report as Markdown"}
        </button>
      </div>
      <label htmlFor="volume" className="mt-4 block text-sm text-muted">
        Monthly requests at <strong className="font-mono text-ink">{factor}x</strong> today’s volume
      </label>
      <input
        id="volume"
        type="range"
        min={0}
        max={VOLUME_STEPS.length - 1}
        step={1}
        value={i}
        onChange={(e) => setI(Number(e.target.value))}
        aria-valuetext={`${factor} times today's volume`}
        className="mt-2 w-full accent-[var(--accent)]"
      />
      <div className="mt-1 flex justify-between font-mono text-xs text-muted" aria-hidden="true">
        {VOLUME_STEPS.map((s) => (
          <span key={s}>{s}x</span>
        ))}
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2" aria-live="polite">
        <div>
          <dt className="text-muted">Spend at {factor}x</dt>
          <dd className="font-mono text-lg font-semibold">{fmt(scaled.currentMonthly)}/mo</dd>
        </div>
        <div>
          <dt className="text-muted">Possible savings a year</dt>
          <dd className="font-mono text-lg font-semibold text-accent">
            {fmtRange(scaled.savingsLow * 12, scaled.savingsHigh * 12)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted">
        Same models, token counts and assumptions, only the request volume changes. Prices do not drop with volume here, so
        large volumes may negotiate better than this shows.
      </p>
    </section>
  );
}
