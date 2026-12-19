import { describe, expect, it } from "vitest";
import { createSpendCap, rateLimit } from "./guard";

describe("rate limit", () => {
  it("allows the limit, blocks the next call, then allows again after the window", () => {
    const key = "test-a";
    for (let i = 0; i < 3; i++) expect(rateLimit(key, 3, 1000, 100)).toBe(true);
    expect(rateLimit(key, 3, 1000, 200)).toBe(false);
    expect(rateLimit(key, 3, 1000, 1200)).toBe(true);
  });

  it("counts each key separately", () => {
    expect(rateLimit("test-b1", 1, 1000, 0)).toBe(true);
    expect(rateLimit("test-b2", 1, 1000, 0)).toBe(true);
    expect(rateLimit("test-b1", 1, 1000, 1)).toBe(false);
  });
});

describe("daily spend cap", () => {
  const day1 = new Date("2026-12-20T10:00:00Z");
  const day2 = new Date("2026-12-21T00:30:00Z");

  it("refuses a reservation that would pass the cap", () => {
    const cap = createSpendCap(1);
    expect(cap.reserve(0.6, day1)).toBe(true);
    expect(cap.reserve(0.5, day1)).toBe(false);
    expect(cap.spent()).toBeCloseTo(0.6, 9);
  });

  it("gives back the unused part of a reservation", () => {
    const cap = createSpendCap(1);
    cap.reserve(0.6, day1);
    cap.adjust(-0.55, day1);
    expect(cap.reserve(0.9, day1)).toBe(true);
  });

  it("starts fresh on a new UTC day", () => {
    const cap = createSpendCap(1);
    cap.reserve(1, day1);
    expect(cap.reserve(0.1, day1)).toBe(false);
    expect(cap.reserve(0.1, day2)).toBe(true);
  });
});
