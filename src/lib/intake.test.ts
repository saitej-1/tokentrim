import { afterEach, describe, expect, it, vi } from "vitest";
import { buildSystemPrompt, callIntakeModel, estimateWorstCaseUsd, GEMINI_NOTIONAL_CALL_USD, intakeProvider, parseIntake } from "./intake";

const goodLine = {
  label: "Support bot",
  modelId: "gpt-4o",
  requestsPerMonth: 40000,
  inputTokens: 1800,
  outputTokens: 300,
  task: "chat",
  quality: "good",
  cachedPrefixShare: 0.6,
  batchableShare: 0,
  inferred: ["inputTokens", "outputTokens"],
};
const wrap = (line: object) => JSON.stringify({ lines: [line] });

describe("AI intake output validation", () => {
  it("accepts valid JSON and keeps the inferred markers", () => {
    const r = parseIntake(wrap(goodLine));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].inferred).toEqual(["inputTokens", "outputTokens"]);
  });

  it("accepts JSON wrapped in a code fence", () => {
    expect(parseIntake("```json\n" + wrap(goodLine) + "\n```").ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    const r = parseIntake("Sure! Here is your workload: chat bot on GPT-4o.");
    expect(r).toEqual({ ok: false, error: "The reply was not valid JSON." });
  });

  it("rejects a model id the model made up", () => {
    const r = parseIntake(wrap({ ...goodLine, modelId: "gpt-9-ultra" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("lines.0.modelId");
  });

  it("rejects out-of-range numbers", () => {
    expect(parseIntake(wrap({ ...goodLine, cachedPrefixShare: 1.5 })).ok).toBe(false);
    expect(parseIntake(wrap({ ...goodLine, requestsPerMonth: -5 })).ok).toBe(false);
  });

  it("rejects a missing field, an empty list and an unknown inferred name", () => {
    const { task, ...noTask } = goodLine;
    expect(task).toBe("chat");
    expect(parseIntake(wrap(noTask)).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [] })).ok).toBe(false);
    expect(parseIntake(wrap({ ...goodLine, inferred: ["colour"] })).ok).toBe(false);
  });
});

describe("AI intake budget", () => {
  it("lists every valid model id in the prompt", () => {
    expect(buildSystemPrompt()).toContain("claude-haiku-5.5 = Claude Haiku 5.5");
  });

  it("estimates a worst case far below the $5 daily limit for one call", () => {
    expect(estimateWorstCaseUsd(1000)).toBeGreaterThan(0);
    expect(estimateWorstCaseUsd(1000)).toBeLessThan(0.01);
  });
});

describe("Gemini provider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.GEMINI_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
  });
  const reply = (body: unknown, ok = true, status = 200) => vi.fn().mockResolvedValue({ ok, status, json: async () => body, text: async () => JSON.stringify(body) });
  const text = JSON.stringify({ lines: [goodLine] });

  it("prefers Gemini when its key is set, else Anthropic, else nothing", () => {
    expect(intakeProvider()).toBeNull();
    process.env.ANTHROPIC_API_KEY = "a";
    expect(intakeProvider()).toEqual({ kind: "anthropic", key: "a" });
    process.env.GEMINI_API_KEY = "g";
    expect(intakeProvider()).toEqual({ kind: "gemini", key: "g" });
  });

  it("sends the key in a header (not the URL), asks for JSON, and reads the reply", async () => {
    const f = reply({ candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }] });
    vi.stubGlobal("fetch", f);
    const out = await callIntakeModel("40k chats a month", "secret-key", "gemini");
    const [url, init] = f.mock.calls[0];
    expect(String(url)).toContain("models/gemini-3.5-flash-lite:generateContent");
    expect(String(url)).not.toContain("secret-key");
    expect(init.headers["x-goog-api-key"]).toBe("secret-key");
    const sent = JSON.parse(init.body);
    expect(sent.generationConfig.responseMimeType).toBe("application/json");
    expect(sent.contents[0].parts[0].text).toContain("<description>40k chats a month</description>");
    expect(out.costUsd).toBe(GEMINI_NOTIONAL_CALL_USD);
    expect(parseIntake(out.text).ok).toBe(true); // the reply passes the same schema check
  });

  it("throws on an HTTP error, a blocked answer, or a cut-off answer", async () => {
    vi.stubGlobal("fetch", reply({}, false, 429));
    await expect(callIntakeModel("x", "k", "gemini")).rejects.toThrow("returned 429");
    vi.stubGlobal("fetch", reply({ candidates: [{ finishReason: "SAFETY" }] }));
    await expect(callIntakeModel("x", "k", "gemini")).rejects.toThrow("SAFETY");
    vi.stubGlobal("fetch", reply({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: "{" }] } }] }));
    await expect(callIntakeModel("x", "k", "gemini")).rejects.toThrow("MAX_TOKENS");
  });

  it("falls back to the second model when the first is overloaded, and counts both calls", async () => {
    const ok = { ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: "STOP", content: { parts: [{ text }] } }] }), text: async () => "" };
    const busy = { ok: false, status: 503, json: async () => ({}), text: async () => "high demand" };
    const f = vi.fn().mockResolvedValueOnce(busy).mockResolvedValueOnce(ok);
    vi.stubGlobal("fetch", f);
    const out = await callIntakeModel("x", "k", "gemini");
    expect(String(f.mock.calls[0][0])).toContain("gemini-3.5-flash-lite");
    expect(String(f.mock.calls[1][0])).toContain("gemini-3.8-flash");
    expect(JSON.parse(f.mock.calls[0][1].body).generationConfig.thinkingConfig).toBeUndefined();
    expect(JSON.parse(f.mock.calls[1][1].body).generationConfig.thinkingConfig).toBeDefined();
    expect(out.costUsd).toBeCloseTo(2 * GEMINI_NOTIONAL_CALL_USD, 9);
    expect(parseIntake(out.text).ok).toBe(true);
  });

  it("does not fall back on a bad request (400), which another model would also reject", async () => {
    const f = reply({ error: "bad field" }, false, 400);
    vi.stubGlobal("fetch", f);
    await expect(callIntakeModel("x", "k", "gemini")).rejects.toThrow("returned 400");
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("returns empty text, which fails validation, when Gemini sends no candidates", async () => {
    vi.stubGlobal("fetch", reply({}));
    const out = await callIntakeModel("x", "k", "gemini");
    expect(parseIntake(out.text).ok).toBe(false);
  });
});
