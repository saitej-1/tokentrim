import { ImageResponse } from "next/og";
import { analyseWorkload, formatUsd, formatUsdRange } from "@/lib/report";
import { decodeWorkload } from "@/lib/share";

export const alt = "An LLM cost savings report from Tokentrim";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const lines = decodeWorkload(token);
  const report = lines ? analyseWorkload(lines) : null;

  const headline = !report
    ? "Report not found"
    : report.savingsHigh >= 1
      ? formatUsdRange(report.savingsLow * 12, report.savingsHigh * 12)
      : "Already efficient";
  const caption = !report
    ? "Tokentrim"
    : report.savingsHigh >= 1
      ? "possible savings a year on LLM costs"
      : "no honest savings to find";
  const detail = report ? `${formatUsd(report.currentMonthly)} a month  to  ${formatUsd(report.currentMonthly - report.savingsHigh)} a month at best` : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f4efe4",
          color: "#1d1b17",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>Tokentrim</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 110, fontWeight: 700, color: "#0b6b4d", lineHeight: 1 }}>{headline}</div>
          <div style={{ display: "flex", fontSize: 48, marginTop: 16 }}>{caption}</div>
          <div style={{ display: "flex", fontSize: 32, marginTop: 28, color: "#5f5b51" }}>{detail}</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#5f5b51" }}>Find out what your LLM bill should be.</div>
      </div>
    ),
    { ...size },
  );
}
