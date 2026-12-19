import { describe, expect, it } from "vitest";
import { buildSystemPrompt, estimateWorstCaseUsd, parseIntake } from "./intake";

const goodLine = {
  label: "Support bot",
  modelId: "gpt-4o",
  requestsPerMonth: 40000,
  inputTokens: 1800,
  outputTokens: 300,
  task: "chat",
  quality: "good",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
  inferred: ["inputTokens", "outputTokens"],
};
const wrap = (line: object) => JSON.stringify({ lines: [line] });

describe("AI intake output validation", () => {
  it("accepts valid JSON and keeps the inferred markers", () => {
    const r = parseIntake(wrap(goodLine));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].inferred).toEqual(["inputTokens", "outputTokens"]);
  });

  it("accepts JSON wrapped in a code fence", () => {
    expect(parseIntake("```json\n" + wrap(goodLine) + "\n```").ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    const r = parseIntake("Sure! Here is your workload: chat bot on GPT-4o.");
    expect(r).toEqual({ ok: false, error: "The reply was not valid JSON." });
  });

  it("rejects a model id the model made up", () => {
    const r = parseIntake(wrap({ ...goodLine, modelId: "gpt-9-ultra" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("lines.0.modelId");
  });

  it("rejects out-of-range numbers", () => {
    expect(parseIntake(wrap({ ...goodLine, cachedPrefixShare: 1.5 })).ok).toBe(false);
    expect(parseIntake(wrap({ ...goodLine, requestsPerMonth: -5 })).ok).toBe(false);
  });

  it("rejects a missing field, an empty list and an unknown inferred name", () => {
    const { task, ...noTask } = goodLine;
    expect(task).toBe("chat");
    expect(parseIntake(wrap(noTask)).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [] })).ok).toBe(false);
    expect(parseIntake(wrap({ ...goodLine, inferred: ["colour"] })).ok).toBe(false);
  });
});

describe("AI intake budget", () => {
  it("lists every valid model id in the prompt", () => {
    expect(buildSystemPrompt()).toContain("claude-haiku-5.5 = Claude Haiku 5.5");
  });

  it("estimates a worst case far below the $5 daily limit for one call", () => {
    expect(estimateWorstCaseUsd(1000)).toBeGreaterThan(0);
    expect(estimateWorstCaseUsd(1000)).toBeLessThan(0.01);
  });
});
