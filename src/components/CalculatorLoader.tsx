"use client";

import dynamic from "next/dynamic";

// The calculator restores its saved form from the browser, so it renders on the client only.
// The headline and pitch around it are still server-rendered.
const Calculator = dynamic(() => import("./Calculator"), {
  ssr: false,
  loading: () => <p className="text-sm text-muted">Loading the calculator...</p>,
});

export function CalculatorLoader() {
  return <Calculator />;
}
