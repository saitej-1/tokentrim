import { USD_INR } from "@/data/fx";
import {
  analyseLine,
  topOptions,
  type Lever,
  type LineResult,
  type ModelOption,
  type WorkloadLine,
} from "./engine";

export const LEVERS: Lever[] = ["downgrade", "routing", "trim", "caching", "batch", "committed"];

// From the brief: over $1,000/month of savings is worth a call; under $50 we say so honestly.
export const HIGH_SAVINGS_MONTHLY = 1000;
export const LOW_SAVINGS_MONTHLY = 50;

// Above this, an estimate from a form is not credible and a shared link is more likely a fake.
export const MAX_MONTHLY_SPEND_USD = 2_000_000;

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
  /** Monthly savings if routing and trimming never happen and only half the modelled caching does. No commitment. */
  savingsLow: number;
  /** Monthly savings if every lever works as modelled. No commitment. */
  savingsHigh: number;
  /** What the optional 20% commitment adds on top, shown separately. */
  commitmentExtra: number;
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
  const savingsHigh = byLever.downgrade + byLever.routing + byLever.trim + byLever.caching + byLever.batch;
  const savingsLow = byLever.downgrade + byLever.caching * 0.5 + byLever.batch;
  return {
    lines: reports,
    currentMonthly: sum((r) => r.currentMonthly),
    optimisedMonthly: sum((r) => r.optimisedMonthly),
    monthlySavings,
    annualSavings: monthlySavings * 12,
    byLever,
    savingsLow,
    savingsHigh,
    commitmentExtra: byLever.committed,
    // The commitment is the vendor's own lever, so it never decides whether a lead is "big".
    verdict:
      savingsHigh > HIGH_SAVINGS_MONTHLY
        ? "high"
        : savingsHigh < LOW_SAVINGS_MONTHLY
          ? "low"
          : "medium",
  };
}

export const withinSpendCap = (lines: WorkloadLine[]): boolean =>
  analyseWorkload(lines).currentMonthly <= MAX_MONTHLY_SPEND_USD;

export function formatUsdRange(low: number, high: number): string {
  const a = formatUsd(low);
  const b = formatUsd(high);
  return a === b ? a : `${a}\u2013${b}`;
}

export function formatUsd(n: number): string {
  const abs = Math.abs(n);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: abs >= 100 ? 0 : 2,
  }).format(n);
}

export type Currency = "USD" | "INR";

/** Formats a USD amount in the chosen currency. INR uses Indian digit grouping (lakh, crore). */
export function formatMoney(usd: number, currency: Currency): string {
  if (currency === "USD") return formatUsd(usd);
  const inr = usd * USD_INR;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Math.abs(inr) >= 10 ? 0 : 2,
  }).format(inr);
}

export function formatMoneyRange(lowUsd: number, highUsd: number, currency: Currency): string {
  const a = formatMoney(lowUsd, currency);
  const b = formatMoney(highUsd, currency);
  return a === b ? a : `${a}\u2013${b}`;
}
