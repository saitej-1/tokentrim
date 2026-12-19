import { describe, expect, it } from "vitest";
import { blankLine, fromWorkloadLine, isFormLine, toWorkloadLine } from "./form";
import { EXAMPLE_LINES } from "@/data/example";

describe("form conversion", () => {
  it("turns typed text into a valid line, with percents as shares", () => {
    const f = { ...blankLine(), requests: "40000", input: "2500", output: "350", cachePct: "60" };
    const r = toWorkloadLine(f);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.line.cachedPrefixShare).toBeCloseTo(0.6, 9);
      expect(r.line.requestsPerMonth).toBe(40000);
    }
  });

  it("rejects empty, negative and over-100% input with a readable message", () => {
    expect(toWorkloadLine(blankLine())).toEqual({ ok: false, error: "Requests per month needs a valid number in range." });
    const base = { ...blankLine(), requests: "10", input: "10", output: "10" };
    expect(toWorkloadLine({ ...base, input: "-1" }).ok).toBe(false);
    expect(toWorkloadLine({ ...base, batchPct: "150" }).ok).toBe(false);
  });

  it("round-trips the example and recognises its own saved shape", () => {
    const { line, label } = EXAMPLE_LINES[0];
    const f = fromWorkloadLine(line, label);
    expect(isFormLine(f)).toBe(true);
    const back = toWorkloadLine(f);
    expect(back.ok && back.line).toEqual(line);
    expect(isFormLine({ ...f, task: "poetry" })).toBe(false);
    expect(isFormLine("nope")).toBe(false);
  });
});
