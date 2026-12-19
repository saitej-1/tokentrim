import type { WorkloadLine } from "./engine";
import { analyseWorkload, formatUsd, formatUsdRange, type WorkloadReport } from "./report";

// Volume multipliers offered by the slider. 1 is the report as entered.
export const VOLUME_STEPS = [0.25, 0.5, 1, 2, 5, 10] as const;
const MAX_REQUESTS = 1_000_000_000; // the same ceiling the schema enforces

/** The same workload at a different traffic volume. Everything else stays as entered. */
export function scaleWorkload(lines: WorkloadLine[], factor: number): WorkloadLine[] {
  return lines.map((l) => ({ ...l, requestsPerMonth: Math.min(MAX_REQUESTS, Math.round(l.requestsPerMonth * factor)) }));
}

export function whatIf(report: WorkloadReport, factor: number): WorkloadReport {
  return analyseWorkload(scaleWorkload(report.lines.map((l) => l.line), factor));
}

/** The report as Markdown, for pasting into a doc or a ticket. USD, with the assumptions stated. */
export function reportMarkdown(report: WorkloadReport): string {
  const out: string[] = [
    "# AI cost report (Tokentrim)",
    "",
    `- Spend today: ${formatUsd(report.currentMonthly)} a month`,
    `- Possible savings: ${formatUsdRange(report.savingsLow * 12, report.savingsHigh * 12)} a year`,
    `- Optional commitment adds up to ${formatUsd(report.commitmentExtra * 12)} a year (not in the range)`,
    "",
    "| Line | Model today | Requests a month | Cost today | Saves a month (high end) |",
    "|---|---|---|---|---|",
  ];
  report.lines.forEach((lr, i) => {
    const commit = lr.result.steps.filter((s) => s.lever === "committed").reduce((t, s) => t + s.saving, 0);
    out.push(
      `| ${i + 1} | ${lr.line.modelId} | ${lr.line.requestsPerMonth.toLocaleString("en-US")} | ${formatUsd(lr.result.currentMonthly)} | ${formatUsd(lr.result.monthlySavings - commit)} |`,
    );
  });
  out.push(
    "",
    "Assumptions: list prices read from official provider pages on 15 December 2026; the low end assumes no routing, no trimming and half the modelled caching; the high end assumes every lever works. This is an estimate, not a quote.",
  );
  return out.join("\n");
}
