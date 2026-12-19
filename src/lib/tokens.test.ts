import { describe, expect, it } from "vitest";
import { MAX_SAMPLE_CHARS, countTokens } from "./tokens";

describe("countTokens", () => {
  it("counts a known phrase", async () => {
    expect(await countTokens("hello world")).toBe(2);
  });

  it("returns 0 for empty text", async () => {
    expect(await countTokens("")).toBe(0);
  });

  it("stays in a sane range for ordinary English (about 4 characters a token)", async () => {
    const text = "The quick brown fox jumps over the lazy dog. ".repeat(20);
    const n = await countTokens(text);
    expect(n).toBeGreaterThan(text.length / 6);
    expect(n).toBeLessThan(text.length / 2.5);
  });

  it("does not choke on special-token look-alikes or huge input", async () => {
    expect(await countTokens("<|endoftext|> done")).toBeGreaterThanOrEqual(2);
    const big = await countTokens("word ".repeat(MAX_SAMPLE_CHARS));
    expect(big).toBeLessThanOrEqual(MAX_SAMPLE_CHARS);
  });
});
