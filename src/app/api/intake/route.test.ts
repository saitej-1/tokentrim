import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/intake", async (orig) => ({
  ...(await orig<typeof import("@/lib/intake")>()),
  callIntakeModel: vi.fn(),
}));

import { callIntakeModel } from "@/lib/intake";
import { POST } from "./route";

const call = vi.mocked(callIntakeModel);
let n = 0;
const post = (body: unknown) =>
  POST(
    new Request("http://x/api/intake", {
      method: "POST",
      // A fresh IP per test, so the rate limiter never interferes.
      headers: { "x-forwarded-for": `10.0.0.${++n}` },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const goodLine = {
  modelId: "gpt-4o", requestsPerMonth: 40000, inputTokens: 2500, outputTokens: 350,
  task: "chat", quality: "good", cachedPrefixShare: 0.6, batchableShare: 0, label: "Support bot", inferred: ["cachedPrefixShare"],
};

beforeEach(() => {
  call.mockReset();
  process.env.ANTHROPIC_API_KEY = "test-key";
});

describe("POST /api/intake", () => {
  it("rejects empty text and over-long text before spending anything", async () => {
    expect((await post({ text: "  " })).status).toBe(400);
    expect((await post({ text: "a".repeat(1001) })).status).toBe(400);
    expect(call).not.toHaveBeenCalled();
  });

  it("uses Gemini when only a Gemini key is set", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    process.env.GEMINI_API_KEY = "g";
    call.mockResolvedValue({ text: JSON.stringify({ lines: [goodLine] }), costUsd: 0.01 });
    expect((await post({ text: "40k chats a month" })).status).toBe(200);
    expect(call).toHaveBeenCalledWith("40k chats a month", "g", "gemini");
    delete process.env.GEMINI_API_KEY;
  });

  it("falls back to the form (503) when no API key is set", async () => {
    delete process.env.ANTHROPIC_API_KEY;
    expect((await post({ text: "hello" })).status).toBe(503);
  });

  it("returns validated lines when the model answers correctly", async () => {
    call.mockResolvedValue({ text: JSON.stringify({ lines: [goodLine] }), costUsd: 0.0002 });
    const res = await post({ text: "40k chats a month on gpt-4o" });
    expect(res.status).toBe(200);
    expect((await res.json()).lines[0].modelId).toBe("gpt-4o");
  });

  it("rejects model output that fails the schema (502) instead of passing it on", async () => {
    call.mockResolvedValue({ text: JSON.stringify({ lines: [{ ...goodLine, modelId: "made-up-model" }] }), costUsd: 0.0002 });
    expect((await post({ text: "anything" })).status).toBe(502);
  });

  it("turns a failed model call into a friendly 504", async () => {
    call.mockRejectedValue(new Error("boom"));
    expect((await post({ text: "anything" })).status).toBe(504);
  });
});
