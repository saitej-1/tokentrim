import type { WorkloadLine } from "./engine";
import { withinSpendCap } from "./report";
import { QUALITIES, TASKS, WorkloadSchema } from "./schema";

// A report's public URL carries the workload itself, so no database is needed to share it and
// no email or company name can ever be in it. Only models, volumes and shares are encoded.
// Shares are rounded to whole percents to keep the link short.

const MAX_TOKEN_LENGTH = 3000;

function toBase64Url(s: string): string {
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  return atob(padded);
}

export function encodeWorkload(lines: WorkloadLine[]): string {
  const rows = lines.map((l) => [
    l.modelId,
    l.requestsPerMonth,
    l.inputTokens,
    l.outputTokens,
    TASKS.indexOf(l.task),
    QUALITIES.indexOf(l.quality),
    Math.round(l.cachedPrefixShare * 100),
    Math.round(l.batchableShare * 100),
  ]);
  return toBase64Url(JSON.stringify(rows));
}

/** Returns the lines, or null for anything that is not a valid report token. */
export function decodeWorkload(token: string): WorkloadLine[] | null {
  if (!/^[A-Za-z0-9_-]+$/.test(token) || token.length > MAX_TOKEN_LENGTH) return null;
  try {
    const rows: unknown = JSON.parse(fromBase64Url(token));
    if (!Array.isArray(rows)) return null;
    const lines = rows.map((r) => {
      if (!Array.isArray(r) || r.length !== 8) throw new Error("bad row");
      return {
        modelId: r[0],
        requestsPerMonth: r[1],
        inputTokens: r[2],
        outputTokens: r[3],
        task: TASKS[r[4]],
        quality: QUALITIES[r[5]],
        cachedPrefixShare: r[6] / 100,
        batchableShare: r[7] / 100,
      };
    });
    const parsed = WorkloadSchema.safeParse(lines);
    return parsed.success && withinSpendCap(parsed.data) ? parsed.data : null;
  } catch {
    return null;
  }
}
