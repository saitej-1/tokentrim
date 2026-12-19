import type { Lever } from "@/lib/engine";
import type { WorkloadReport } from "@/lib/report";
import { leverWorking } from "@/lib/working";

// Expands to the exact prices and arithmetic behind a saving. Plain <details>, so no JavaScript.
export function Working({
  report,
  lever,
  summary = "Show the working",
}: {
  report: WorkloadReport;
  lever: Lever;
  summary?: string;
}) {
  const rows = leverWorking(report, lever);
  if (rows.length === 0) return null;
  return (
    <details className="text-xs">
      <summary className="cursor-pointer underline">{summary}</summary>
      <ul className="mt-2 space-y-3">
        {rows.map((r) => (
          <li key={r.line} className="rounded-lg border border-line bg-paper p-3">
            <p className="font-semibold">
              Line {r.line + 1}: {report.lines[r.line].line.modelId}
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted">
              {r.lines.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </details>
  );
}
