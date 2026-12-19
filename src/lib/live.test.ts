import { describe, expect, it } from "vitest";
import { EXAMPLE_LINES } from "@/data/example";
import { blankLine, fromWorkloadLine } from "./form";
import { liveEstimate } from "./live";
import { analyseWorkload } from "./report";

describe("liveEstimate", () => {
  it("is null while the form is empty", () => {
    expect(liveEstimate([blankLine()])).toBeNull();
  });

  it("agrees with the full report for the same lines", () => {
    const forms = EXAMPLE_LINES.map((e) => fromWorkloadLine(e.line, e.label));
    const full = analyseWorkload(EXAMPLE_LINES.map((e) => e.line));
    const live = liveEstimate(forms)!;
    expect(live.monthly).toBeCloseTo(full.currentMonthly, 6);
    expect(live.yearlyHigh).toBeCloseTo(full.savingsHigh * 12, 6);
    expect(live.yearlyLow).toBeLessThanOrEqual(live.yearlyHigh);
  });

  it("skips an unfinished line instead of failing", () => {
    const done = fromWorkloadLine(EXAMPLE_LINES[0].line, "ready");
    const half = { ...blankLine(), requests: "12x" };
    expect(liveEstimate([done, half])).not.toBeNull();
  });

  it("returns null for an absurd volume rather than a silly number", () => {
    const huge = { ...fromWorkloadLine(EXAMPLE_LINES[0].line, "x"), requests: "1000000000", input: "1000000", output: "128000" };
    expect(liveEstimate([huge])).toBeNull();
  });
});
