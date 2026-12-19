import { describe, expect, it } from "vitest";
import type { WorkloadLine } from "./engine";
import { LEVERS, analyseWorkload, formatUsd } from "./report";

const heavy: WorkloadLine = {
  modelId: "claude-fable-5.2",
  requestsPerMonth: 1_000_000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "good",
  cachedPrefixShare: 0.5,
  batchableShare: 0.2,
};
const tiny: WorkloadLine = {
  modelId: "llama-3.1-8b",
  requestsPerMonth: 1000,
  inputTokens: 400,
  outputTokens: 20,
  task: "classification",
  quality: "cheapest",
  cachedPrefixShare: 0,
  batchableShare: 0,
};

describe("workload report", () => {
  it("adds up lines and levers to the same total", () => {
    const r = analyseWorkload([heavy, tiny]);
    const leverSum = LEVERS.reduce((t, l) => t + r.byLever[l], 0);
    expect(leverSum).toBeCloseTo(r.monthlySavings, 6);
    expect(r.currentMonthly - r.optimisedMonthly).toBeCloseTo(r.monthlySavings, 6);
    expect(r.annualSavings).toBeCloseTo(r.monthlySavings * 12, 6);
  });

  it("flags big savings as high and an efficient setup as low", () => {
    expect(analyseWorkload([heavy]).verdict).toBe("high");
    expect(analyseWorkload([tiny]).verdict).toBe("low");
  });

  it("formats money without hiding cents on small numbers", () => {
    expect(formatUsd(1234.5)).toBe("$1,235");
    expect(formatUsd(12.345)).toBe("$12.35");
  });
});
