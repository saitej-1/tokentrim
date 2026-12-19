"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { USD_INR, USD_INR_DATE } from "@/data/fx";
import { formatMoney, formatMoneyRange, type Currency } from "@/lib/report";

const Ctx = createContext<Currency>("USD");

export function useMoney() {
  const c = useContext(Ctx);
  return {
    currency: c,
    fmt: (usd: number) => formatMoney(usd, c),
    fmtRange: (lo: number, hi: number) => formatMoneyRange(lo, hi, c),
  };
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>("USD");
  return (
    <Ctx.Provider value={currency}>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div role="group" aria-label="Currency" className="inline-flex rounded-full border border-line bg-card p-0.5">
          {(["USD", "INR"] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={currency === c}
              onClick={() => setCurrency(c)}
              className={`rounded-full px-3 py-1 font-semibold transition-colors ${currency === c ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              {c === "USD" ? "$ USD" : "₹ INR"}
            </button>
          ))}
        </div>
        {currency === "INR" && (
          <span className="text-xs text-muted">
            At ₹{USD_INR.toFixed(2)} per US dollar (FBIL reference rate, {USD_INR_DATE}). Provider prices are in dollars, so
            rupee figures are approximate.
          </span>
        )}
      </div>
      <div className="mt-5">{children}</div>
    </Ctx.Provider>
  );
}
