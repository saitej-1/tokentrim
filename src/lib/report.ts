import {
  analyseLine,
  topOptions,
  type Lever,
  type LineResult,
  type ModelOption,
  type WorkloadLine,
} from "./engine";

export const LEVERS: Lever[] = ["downgrade", "routing", "caching", "batch", "committed"];

// From the brief: over $1,000/month of savings is worth a call; under $50 we say so honestly.
export const HIGH_SAVINGS_MONTHLY = 1000;
export const LOW_SAVINGS_MONTHLY = 50;

export interface LineReport {
  line: WorkloadLine;
  result: LineResult;
  options: ModelOption[];
}

export interface WorkloadReport {
  lines: LineReport[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: Record<Lever, number>;
  verdict: "high" | "medium" | "low";
}

export function analyseWorkload(lines: WorkloadLine[]): WorkloadReport {
  const reports = lines.map((line) => ({
    line,
    result: analyseLine(line),
    options: topOptions(line),
  }));
  const sum = (f: (r: LineResult) => number) => reports.reduce((t, r) => t + f(r.result), 0);
  const byLever = Object.fromEntries(
    LEVERS.map((lever) => [
      lever,
      sum((r) => r.steps.filter((s) => s.lever === lever).reduce((t, s) => t + s.saving, 0)),
    ]),
  ) as Record<Lever, number>;
  const monthlySavings = sum((r) => r.monthlySavings);
  return {
    lines: reports,
    currentMonthly: sum((r) => r.currentMonthly),
    optimisedMonthly: sum((r) => r.optimisedMonthly),
    monthlySavings,
    annualSavings: monthlySavings * 12,
    byLever,
    verdict:
      monthlySavings > HIGH_SAVINGS_MONTHLY
        ? "high"
        : monthlySavings < LOW_SAVINGS_MONTHLY
          ? "low"
          : "medium",
  };
}

export function formatUsd(n: number): string {
  const abs = Math.abs(n);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: abs >= 100 ? 0 : 2,
  }).format(n);
}
