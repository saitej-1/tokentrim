import { describe, expect, it } from "vitest";
import type { WorkloadLine } from "./engine";
import { decodeWorkload, encodeWorkload } from "./share";

const line: WorkloadLine = {
  modelId: "gpt-4o",
  requestsPerMonth: 40000,
  inputTokens: 1800,
  outputTokens: 300,
  task: "chat",
  quality: "good",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("share links", () => {
  it("round-trips a workload", () => {
    const token = encodeWorkload([line, { ...line, modelId: "claude-fable-5.2", task: "rag" }]);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeWorkload(token)).toEqual([line, { ...line, modelId: "claude-fable-5.2", task: "rag" }]);
  });

  it("returns null for garbage, tampered or oversized tokens", () => {
    expect(decodeWorkload("not a token!")).toBeNull();
    expect(decodeWorkload("e30")).toBeNull(); // valid base64 of {}
    expect(decodeWorkload(encodeWorkload([line]).slice(0, 10))).toBeNull();
    expect(decodeWorkload("a".repeat(3001))).toBeNull();
  });

  it("rejects a token that names a model we do not have", () => {
    const rows = [["gpt-9-ultra", 1, 1, 1, 0, 0, 0, 0]];
    const token = btoa(JSON.stringify(rows)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/); // well-formed, so only the model id can fail it
    expect(decodeWorkload(token)).toBeNull();
  });
});
