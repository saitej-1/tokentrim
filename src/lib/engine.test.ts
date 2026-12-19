import { describe, expect, it } from "vitest";
import { findModel } from "@/data/models";
import { analyseLine, topOptions, type WorkloadLine } from "./engine";

const base: WorkloadLine = {
  modelId: "gemini-3.1-pro-preview", // $2 in / $12 out / $0.20 cached per 1M
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "chat",
  quality: "frontier", // stays frontier: no downgrade or routing noise
  cachedPrefixShare: 0,
  batchableShare: 0,
};

const step = (r: ReturnType<typeof analyseLine>, lever: string) =>
  r.steps.find((s) => s.lever === lever)!;

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // gpt-4o: (1000*2.5 + 500*10) / 1e6 = 0.0075 per request, x1000 requests
    const r = analyseLine({ ...base, modelId: "gpt-4o" });
    expect(r.currentMonthly).toBeCloseTo(7.5, 9);
  });

  it("rejects an unknown model", () => {
    expect(() => analyseLine({ ...base, modelId: "nope" })).toThrow(/Unknown model/);
  });

  it("downgrades a simple task to the cheapest model that meets the tier", () => {
    const r = analyseLine({ ...base, modelId: "claude-fable-5.2", task: "classification", quality: "good" });
    expect(r.recommendation).toEqual([{ modelId: "claude-haiku-5.5", share: 1 }]);
    expect(step(r, "downgrade").saving).toBeGreaterThan(0);
  });

  it("never recommends an unrated model", () => {
    // Llama 3.1 8B is cheaper than anything rated, but has no sourced tier.
    const r = analyseLine({ ...base, modelId: "claude-fable-5.2", task: "classification", quality: "cheapest" });
    for (const s of r.recommendation) expect(findModel(s.modelId)!.tier).toBeDefined();
  });

  it("never recommends below frontier when the user says must stay frontier", () => {
    const r = analyseLine({ ...base, modelId: "gpt-6.3-astra" });
    for (const s of r.recommendation) expect(findModel(s.modelId)!.tier).toBe(1);
    expect(step(r, "routing").saving).toBe(0);
  });

  it("credits caching using the provider's cache price", () => {
    // Trim runs first: 1000 in -> 850, 500 out -> 400. Plain: (850*2 + 400*12)/1e3 = 6.50.
    // 80% cached: input price = 0.2*2 + 0.8*0.2 = 0.56 -> (850*0.56 + 400*12)/1e3 = 5.276. Saving 1.224.
    const r = analyseLine({ ...base, cachedPrefixShare: 0.8 });
    expect(step(r, "caching").saving).toBeCloseTo(1.224, 9);
  });

  it("credits batch savings only on the share that can wait", () => {
    const all = analyseLine({ ...base, batchableShare: 1 });
    expect(step(all, "batch").saving).toBeCloseTo(3.25, 9); // 50% of 6.50 (the cost left after trim)
    const half = analyseLine({ ...base, batchableShare: 0.5 });
    expect(step(half, "batch").saving).toBeCloseTo(1.625, 9);
  });

  it("does not double count: lever savings add up exactly to total savings", () => {
    const lines: WorkloadLine[] = [
      { ...base, modelId: "claude-fable-5.2", task: "chat", quality: "good", cachedPrefixShare: 0.7, batchableShare: 0.4 },
      { ...base, modelId: "gpt-5.5", task: "classification", quality: "cheapest", cachedPrefixShare: 0.9, batchableShare: 1 },
      { ...base, modelId: "gpt-4o", task: "rag", quality: "good", cachedPrefixShare: 0.5, batchableShare: 0.2 },
    ];
    for (const line of lines) {
      const r = analyseLine(line);
      const sum = r.steps.reduce((t, s) => t + s.saving, 0);
      expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 9);
      expect(r.optimisedMonthly).toBeLessThanOrEqual(r.currentMonthly);
      for (const s of r.steps) expect(s.saving).toBeGreaterThanOrEqual(0);
    }
  });

  it("credits caching on the recommended model, not the one we replaced", () => {
    // gpt-5.5 has a big cache discount, but we recommend Haiku 5.5 instead.
    // Classification: only the prompt is trimmed (1000 -> 850 in). Haiku plain: (850*0.1 + 500*0.5)/1e3 = 0.335;
    // cached input price = 0.1*0.1 + 0.9*0.01 = 0.019 -> 0.26615; saving 0.06885.
    // (Counting gpt-5.5's cache discount would give a far larger, false saving.)
    const r = analyseLine({ ...base, modelId: "gpt-5.5", task: "classification", quality: "good", cachedPrefixShare: 0.9 });
    expect(r.recommendation[0].modelId).toBe("claude-haiku-5.5");
    expect(step(r, "caching").saving).toBeCloseTo(0.06885, 9);
  });

  it("invents no savings for an already-efficient setup", () => {
    const r = analyseLine({ ...base, modelId: "llama-3.1-8b", task: "classification", quality: "cheapest" });
    for (const lever of ["downgrade", "routing", "caching", "batch"]) {
      expect(step(r, lever).saving).toBe(0);
    }
    // Only a tiny trim of the prompt remains: under a cent a month on the cheapest model.
    const withoutCommitment = r.steps.filter((s) => s.lever !== "committed").reduce((t, s) => t + s.saving, 0);
    expect(withoutCommitment).toBeLessThan(0.01);
  });

  it("lists up to three rated options, cheapest first, none below the quality need", () => {
    const line = { ...base, modelId: "claude-fable-5.2", task: "chat" as const, quality: "good" as const };
    const opts = topOptions(line);
    expect(opts.length).toBe(3);
    for (let i = 1; i < opts.length; i++) expect(opts[i].monthly).toBeGreaterThanOrEqual(opts[i - 1].monthly);
    for (const o of opts) {
      expect(findModel(o.modelId)!.tier).toBeLessThanOrEqual(2);
      expect(o.tradeoff.length).toBeGreaterThan(0);
    }
  });

  describe("use cases", () => {
    const need = (task: WorkloadLine["task"]) => analyseLine({ ...base, modelId: "claude-fable-5.2", task, quality: "good" });
    it("lets light models handle extraction, as the provider docs describe", () => {
      expect(findModel(step(need("extraction"), "downgrade").plan[0].modelId)!.tier).toBe(3);
    });
    it("keeps translation, writing and analysis on at least a strong main model", () => {
      // The main model is the downgrade step's pick. Routing may still send easy requests to a light one.
      for (const task of ["translation", "writing", "analysis"] as const) {
        const main = step(need(task), "downgrade").plan[0].modelId;
        expect(findModel(main)!.tier).toBeLessThanOrEqual(2);
      }
    });
    it("shortens prose answers (writing, analysis) but not translation or extraction", () => {
      const t = { ...base, modelId: "gpt-4o" };
      const saving = (task: WorkloadLine["task"]) => step(analyseLine({ ...t, task }), "trim").saving;
      expect(saving("writing")).toBeCloseTo(1.375, 9); // prompt and answer
      expect(saving("analysis")).toBeCloseTo(1.375, 9);
      expect(saving("translation")).toBeCloseTo(0.375, 9); // prompt only
      expect(saving("extraction")).toBeCloseTo(0.375, 9);
    });
  });

  describe("trim lever", () => {
    // gpt-4o, frontier chat: no model change, so trim is the only thing moving the cost.
    const t = { ...base, modelId: "gpt-4o" };

    it("cuts 15% of the prompt and 20% of a prose answer, priced on the model in use", () => {
      // plain: (1000*2.5 + 500*10)/1e3 = 7.50; trimmed: (850*2.5 + 400*10)/1e3 = 6.125
      expect(step(analyseLine(t), "trim").saving).toBeCloseTo(1.375, 9);
    });

    it("leaves code answers alone and only trims the prompt", () => {
      // trimmed: (850*2.5 + 500*10)/1e3 = 7.125
      expect(step(analyseLine({ ...t, task: "code" }), "trim").saving).toBeCloseTo(0.375, 9);
    });

    it("does nothing for a short prompt and a short, non-prose answer", () => {
      const r = analyseLine({ ...t, task: "classification", inputTokens: 300, outputTokens: 20 });
      expect(step(r, "trim").saving).toBe(0);
    });

    it("is not applied twice: later levers see the trimmed token counts", () => {
      const r = analyseLine({ ...t, cachedPrefixShare: 0.5 });
      expect(step(r, "caching").costAfter).toBeLessThan(step(r, "trim").costAfter);
      const sum = r.steps.reduce((x, s) => x + s.saving, 0);
      expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 9);
    });
  });

  it("annual savings are twelve times monthly savings", () => {
    const r = analyseLine({ ...base, modelId: "claude-fable-5.2", task: "chat", quality: "good" });
    expect(r.annualSavings).toBeCloseTo(r.monthlySavings * 12, 9);
  });
});
