import { describe, expect, it } from "vitest";
import { EXAMPLE_LINES } from "@/data/example";
import { findModel } from "@/data/models";
import { analyseWorkload } from "./report";
import { leverWorking } from "./working";

const report = analyseWorkload(EXAMPLE_LINES.map((e) => e.line));

describe("leverWorking", () => {
  it("shows the real prices of the model a cheaper-model switch lands on", () => {
    const rows = leverWorking(report, "downgrade");
    expect(rows.length).toBeGreaterThan(0);
    const step = report.lines[rows[0].line].result.steps.find((s) => s.lever === "downgrade")!;
    const to = findModel(step.plan[0].modelId)!;
    const text = rows[0].lines.join("\n");
    expect(text).toContain(to.name);
    expect(text).toContain(`$${to.input}`);
  });

  it("the savings it states add up to the report's lever total", () => {
    for (const lever of ["downgrade", "routing", "caching", "batch"] as const) {
      const stated = leverWorking(report, lever).reduce(
        (t, r) => t + Number(/= \$([\d.]+) a month/.exec(r.lines[0])![1]),
        0,
      );
      expect(stated).toBeCloseTo(report.byLever[lever], 0);
    }
  });

  it("returns nothing for a lever that saved nothing", () => {
    const base = EXAMPLE_LINES[0].line;
    const none = analyseWorkload([{ ...base, modelId: "llama-3.1-8b", batchableShare: 0, cachedPrefixShare: 0 }]);
    expect(leverWorking(none, "batch")).toEqual([]);
  });
});
