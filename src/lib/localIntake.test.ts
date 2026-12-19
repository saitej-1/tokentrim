import { describe, expect, it } from "vitest";
import { EXAMPLE_DESCRIPTION } from "@/data/example";
import { readDescription } from "./localIntake";

const one = (t: string) => readDescription(t)!.lines[0];

describe("local intake reader", () => {
  it("reads a short, loose sentence: one developer, a named model", () => {
    const r = readDescription("i use gpt 6.2 astra as a front end dev")!;
    const l = r.lines[0];
    expect(l.modelId).toBe("gpt-6.3-astra"); // the only model with "astra"
    expect(l.task).toBe("code");
    expect(l.requestsPerMonth).toBe(40 * 22); // one person, 40 requests a day, 22 working days
    expect(l.inferred).toEqual(expect.arrayContaining(["modelId", "requestsPerMonth", "inputTokens", "outputTokens"]));
    expect(r.notes[0]).toMatch(/gpt-6\.3-astra/);
  });

  it("does not mark a model as guessed when it was named exactly", () => {
    expect(one("we use gpt-4o for support chats, 5000 chats a month").inferred).not.toContain("modelId");
  });

  it("reads the built-in example as two lines with the volumes given", () => {
    const r = readDescription(EXAMPLE_DESCRIPTION)!;
    expect(r.lines).toHaveLength(2);
    expect(r.lines[0].requestsPerMonth).toBe(40_000);
    expect(r.lines[1].requestsPerMonth).toBe(200_000);
    expect(r.lines[1].task).toBe("classification");
    expect(r.lines[1].batchableShare).toBe(1); // "nightly"
  });

  it("recognises the newer uses from everyday wording", () => {
    expect(one("we translate 8000 product descriptions a month into french").task).toBe("translation");
    expect(one("we pull supplier names and amounts out of 20k invoices a month").task).toBe("extraction");
    expect(one("our marketing team writes blog articles and ads with claude, 500 a month").task).toBe("writing");
    expect(one("analysts use gemini for research and forecasting, 2000 a month").task).toBe("analysis");
    expect(one("we summarise our documents, 3000 a month").task).toBe("summarisation");
    expect(one("we sort 10k emails a month").task).toBe("classification");
  });

  it("turns per-day into per-month", () => {
    expect(one("10k tickets a day on claude haiku").requestsPerMonth).toBe(300_000);
  });

  it("multiplies headcount by a per-person assumption", () => {
    const l = one("50 employees use claude for writing emails");
    expect(l.requestsPerMonth).toBe(50 * 15 * 22);
    expect(l.inferred).toContain("requestsPerMonth");
  });

  it("understands million and k", () => {
    expect(one("1 million questions a month on gemini").requestsPerMonth).toBe(1_000_000);
    expect(one("2.5k documents a month").requestsPerMonth).toBe(2500);
  });

  it("picks a family default for a brand name and flags it", () => {
    const l = one("we use chatgpt for customer support, 3000 chats a month");
    expect(l.modelId).toBe("gpt-4o");
    expect(l.inferred).toContain("modelId");
  });

  it("returns nothing for text it cannot read", () => {
    expect(readDescription("asdf qwer")).toBeNull();
    expect(readDescription("   ")).toBeNull();
  });

  it("never returns values the form would reject", () => {
    const l = one("1000000000000 requests a day on gpt-4o");
    expect(l.requestsPerMonth).toBeLessThanOrEqual(1e9);
  });
});
