import { describe, expect, it } from "vitest";
import { EXAMPLE_LINES } from "@/data/example";
import { analyseWorkload } from "./report";
import { reportMarkdown, scaleWorkload, whatIf } from "./whatif";

const lines = EXAMPLE_LINES.map((e) => e.line);
const report = analyseWorkload(lines);

describe("what-if volume", () => {
  it("scales only the request volume", () => {
    const scaled = scaleWorkload(lines, 2);
    expect(scaled[0].requestsPerMonth).toBe(lines[0].requestsPerMonth * 2);
    expect(scaled[0].inputTokens).toBe(lines[0].inputTokens);
    expect(scaled[0].modelId).toBe(lines[0].modelId);
  });

  it("a factor of 1 reproduces the report", () => {
    expect(whatIf(report, 1).savingsHigh).toBeCloseTo(report.savingsHigh, 6);
  });

  it("costs and savings grow in proportion to volume", () => {
    const double = whatIf(report, 2);
    expect(double.currentMonthly).toBeCloseTo(report.currentMonthly * 2, 4);
    expect(double.savingsHigh).toBeCloseTo(report.savingsHigh * 2, 4);
  });

  it("never exceeds the schema's request ceiling", () => {
    const huge = scaleWorkload([{ ...lines[0], requestsPerMonth: 900_000_000 }], 10);
    expect(huge[0].requestsPerMonth).toBe(1_000_000_000);
  });
});

describe("reportMarkdown", () => {
  const md = reportMarkdown(report);
  it("contains one table row per line and the stated assumptions", () => {
    expect(md.match(/^\| \d \|/gm)).toHaveLength(lines.length);
    expect(md).toContain("not a quote");
  });
  it("keeps the commitment out of the range", () => {
    expect(md).toContain("not in the range");
  });
});
