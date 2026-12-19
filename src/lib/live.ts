import { toWorkloadLine, type FormLine } from "./form";
import { analyseWorkload, withinSpendCap } from "./report";

export interface LiveEstimate {
  monthly: number;
  yearlyLow: number;
  yearlyHigh: number;
}

/**
 * A quick number from the form as it stands, so people see an answer while they type.
 * Lines that are still empty or invalid are skipped. Null until at least one line is usable.
 * It uses the same engine as the report, so the two always agree for the same lines.
 */
export function liveEstimate(forms: FormLine[]): LiveEstimate | null {
  const ok = forms.map(toWorkloadLine).flatMap((c) => (c.ok ? [c.line] : []));
  if (ok.length === 0 || !withinSpendCap(ok)) return null;
  const r = analyseWorkload(ok);
  return { monthly: r.currentMonthly, yearlyLow: r.savingsLow * 12, yearlyHigh: r.savingsHigh * 12 };
}
