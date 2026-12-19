import { describe, expect, it } from "vitest";
import type { WorkloadLine } from "./engine";
import { analyseWorkload, withinSpendCap } from "./report";
import { decodeWorkload, encodeWorkload } from "./share";

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  modelId: "gpt-4o", requestsPerMonth: 40000, inputTokens: 2500, outputTokens: 350,
  task: "chat", quality: "good", cachedPrefixShare: 0.6, batchableShare: 0.2, ...o,
});

describe("honest ranges", () => {
  it("low is below high, and neither includes the commitment", () => {
    const r = analyseWorkload([line()]);
    expect(r.savingsLow).toBeGreaterThan(0);
    expect(r.savingsLow).toBeLessThan(r.savingsHigh);
    expect(r.savingsHigh + r.commitmentExtra).toBeCloseTo(r.monthlySavings, 6);
  });

  it("the commitment never turns a small saving into a 'high' lead", () => {
    // Pick a workload whose non-commitment savings are under $1,000 but total savings are not far off.
    const r = analyseWorkload([line({ requestsPerMonth: 4000 })]);
    expect(r.savingsHigh).toBeLessThan(1000);
    expect(r.verdict).not.toBe("high");
  });
});

describe("fake reports are refused", () => {
  const fake = line({ modelId: "claude-fable-5.2", requestsPerMonth: 1e9, inputTokens: 1e6, outputTokens: 128000 });

  it("a workload that would cost billions a month is over the cap", () => {
    expect(withinSpendCap([fake])).toBe(false);
  });

  it("a share link carrying that workload decodes to null (so the page 404s)", () => {
    expect(decodeWorkload(encodeWorkload([fake]))).toBeNull();
  });

  it("values beyond what any model supports are rejected by the schema", () => {
    expect(decodeWorkload(encodeWorkload([line({ requestsPerMonth: 1e10 })]))).toBeNull();
    expect(decodeWorkload(encodeWorkload([line({ outputTokens: 1e6 })]))).toBeNull();
  });

  it("a normal report still round-trips", () => {
    expect(decodeWorkload(encodeWorkload([line()]))).not.toBeNull();
  });
});
