import { describe, expect, it } from "vitest";
import { USD_INR } from "@/data/fx";
import { formatMoney, formatMoneyRange } from "./report";

describe("currency display", () => {
  it("USD is unchanged", () => {
    expect(formatMoney(1234, "USD")).toBe("$1,234");
  });

  it("INR multiplies by the dated rate", () => {
    const expected = Math.round(1000 * USD_INR);
    expect(formatMoney(1000, "INR").replace(/[^\d]/g, "")).toBe(String(expected));
  });

  it("INR uses Indian digit grouping (lakh)", () => {
    // 2,000 USD is about 1.86 lakh rupees, grouped as 1,85,827 not 185,827.
    expect(formatMoney(2000, "INR")).toMatch(/\d,\d{2},\d{3}$/);
  });

  it("ranges convert both ends", () => {
    expect(formatMoneyRange(100, 200, "INR")).toContain("\u2013");
  });
});
