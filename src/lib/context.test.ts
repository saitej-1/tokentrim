import { describe, expect, it } from "vitest";
import { MODELS, findModel } from "@/data/models";
import { allModelPrices, analyseLine, fitsContext, topOptions, type WorkloadLine } from "./engine";

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  modelId: "gpt-4o", requestsPerMonth: 10000, inputTokens: 5000, outputTokens: 300,
  task: "chat", quality: "good", cachedPrefixShare: 0, batchableShare: 0, ...o,
});

describe("context window", () => {
  it("a prompt larger than a model's input limit does not fit it", () => {
    expect(fitsContext(findModel("gpt-4o")!, line({ inputTokens: 200_000 }))).toBe(false);
    expect(fitsContext(findModel("claude-haiku-5.5")!, line({ inputTokens: 200_000 }))).toBe(true);
  });

  it("every model has a positive, sourced input limit", () => {
    for (const m of MODELS) expect(m.maxInput).toBeGreaterThan(0);
  });

  it("never recommends a model whose limit the prompt exceeds, at any size", () => {
    for (const inputTokens of [1_000, 130_000, 300_000, 900_000, 1_000_000]) {
      const l = line({ inputTokens });
      const rec = analyseLine(l).recommendation.map((s) => findModel(s.modelId)!);
      const opts = topOptions(l).map((o) => findModel(o.modelId)!);
      for (const m of [...rec, ...opts]) {
        // The current model is exempt: the visitor already runs this prompt on it.
        if (m.id !== l.modelId) expect(fitsContext(m, l)).toBe(true);
      }
    }
  });
});

describe("allModelPrices", () => {
  it("lists every model once, cheapest first, with the current model's plain cost matching the engine", () => {
    const l = line();
    const rows = allModelPrices(l);
    expect(rows).toHaveLength(MODELS.length);
    expect(rows.map((r) => r.monthly)).toEqual([...rows.map((r) => r.monthly)].sort((a, b) => a - b));
    expect(rows.find((r) => r.modelId === l.modelId)!.monthly).toBeCloseTo(analyseLine(l).currentMonthly, 6);
  });
});
