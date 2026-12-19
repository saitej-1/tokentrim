import { findModel } from "@/data/models";
import { COMMITTED_DISCOUNT, ROUTING_EASY_SHARE, trimCuts, type Lever, type LeverStep } from "./engine";
import type { WorkloadReport } from "./report";

const price = (x: number) => `$${Number(x.toPrecision(4))}`;
const num = (x: number) => x.toLocaleString("en-US");

export interface WorkingRow {
  line: number;
  /** Plain-English lines: the prices used and the arithmetic. All USD. */
  lines: string[];
}

function stepFor(report: WorkloadReport, li: number, lever: Lever): LeverStep | undefined {
  return report.lines[li].result.steps.find((s) => s.lever === lever && s.saving > 0);
}

/** The exact price rows and arithmetic behind one lever, per workload line. */
export function leverWorking(report: WorkloadReport, lever: Lever): WorkingRow[] {
  const rows: WorkingRow[] = [];
  report.lines.forEach((lr, li) => {
    const step = stepFor(report, li, lever);
    if (!step) return;
    const { line } = lr;
    const current = findModel(line.modelId)!;
    const before = step.costAfter + step.saving;
    const out: string[] = [
      `Saves $${before.toFixed(2)} - $${step.costAfter.toFixed(2)} = $${step.saving.toFixed(2)} a month on this line.`,
    ];

    if (lever === "downgrade") {
      const to = findModel(step.plan[0].modelId)!;
      out.push(`${current.name}: ${price(current.input)} in / ${price(current.output)} out per 1M tokens.`);
      out.push(`${to.name}: ${price(to.input)} in / ${price(to.output)} out per 1M tokens.`);
      out.push(
        `${num(line.requestsPerMonth)} requests x (${num(line.inputTokens)} in x ${price(to.input)} + ${num(line.outputTokens)} out x ${price(to.output)}) / 1M.`,
      );
    } else if (lever === "routing") {
      for (const s of step.plan) {
        const m = findModel(s.modelId)!;
        out.push(`${Math.round(s.share * 100)}% on ${m.name}: ${price(m.input)} in / ${price(m.output)} out per 1M tokens.`);
      }
      out.push(`Assumes ${ROUTING_EASY_SHARE * 100}% of requests are easy enough for the light model.`);
    } else if (lever === "trim") {
      const cut = trimCuts(line);
      const m = findModel(step.plan[0].modelId)!;
      if (cut.input > 0) {
        out.push(`Prompt: ${num(line.inputTokens)} -> ${num(Math.round(line.inputTokens * (1 - cut.input)))} tokens (${Math.round(cut.input * 100)}% fewer).`);
      }
      if (cut.output > 0) {
        out.push(`Answer: ${num(line.outputTokens)} -> ${num(Math.round(line.outputTokens * (1 - cut.output)))} tokens (${Math.round(cut.output * 100)}% fewer).`);
      }
      out.push(`Priced at ${m.name}: ${price(m.input)} in / ${price(m.output)} out per 1M tokens.`);
      out.push("Assumed cuts, well below published results. Answers are only shortened for chat, summarising and document Q&A.");
    } else if (lever === "caching") {
      for (const s of step.plan) {
        const m = findModel(s.modelId)!;
        out.push(
          m.cachedInput !== undefined
            ? `${m.name}: input ${price(m.input)}, cached input ${price(m.cachedInput)} per 1M tokens.`
            : `${m.name}: no cached price published, so no saving.`,
        );
      }
      out.push(
        `${Math.round(line.cachedPrefixShare * 100)}% of input tokens repeat. Assumes a high cache hit rate and ignores cache-write fees.`,
      );
    } else if (lever === "batch") {
      for (const s of step.plan) {
        const m = findModel(s.modelId)!;
        out.push(`${m.name}: batch discount ${Math.round(m.batchDiscount * 100)}%.`);
      }
      out.push(`${Math.round(line.batchableShare * 100)}% of requests can wait 24 hours.`);
    } else {
      out.push(`Flat ${COMMITTED_DISCOUNT * 100}% off the cost left after the levers above. Needs a spend commitment.`);
    }
    rows.push({ line: li, lines: out });
  });
  return rows;
}
