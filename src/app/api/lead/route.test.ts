import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { encodeWorkload } from "@/lib/share";

const token = encodeWorkload([
  { modelId: "gpt-4o", requestsPerMonth: 1000, inputTokens: 500, outputTokens: 100, task: "chat", quality: "good", cachedPrefixShare: 0, batchableShare: 0 },
]);
let n = 0;
const post = (body: object, ip = `10.1.0.${++n}`) =>
  POST(new Request("http://x/api/lead", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  process.env.SUPABASE_URL = "http://db.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "k";
  process.env.RESEND_API_KEY = "r";
});

describe("POST /api/lead", () => {
  it("rejects a bad token and a bad email", async () => {
    expect((await post({ email: "a@example.com", kind: "report", token: "bad!!" })).status).toBe(400);
    expect((await post({ email: "nope", kind: "report", token })).status).toBe(400);
  });

  it("stores nothing when the honeypot field is filled", async () => {
    const res = await post({ email: "bot@example.com", kind: "report", token, website: "http://spam" });
    expect((await res.json()).saved).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("emails an address at most once a day, even from different IPs", async () => {
    const body = { email: "victim@example.com", kind: "report", token };
    const first = await (await post(body)).json();
    const second = await (await post(body)).json();
    expect(first.emailed).toBe(true);
    expect(second).toEqual({ saved: true, emailed: false });
    const resendCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("resend.com"));
    expect(resendCalls).toHaveLength(1);
  });
});

describe("email verification", () => {
  it("stores an unguessable token and puts the confirm link in the email", async () => {
    const res = await (await post({ email: "owner@example.com", kind: "report", token })).json();
    expect(res.verifyPending).toBe(true);
    const stored = JSON.parse(String(fetchMock.mock.calls.find((c) => String(c[0]).includes("/leads"))![1].body));
    expect(stored.verify_token).toMatch(/^[a-f0-9]{64}$/);
    const mail = JSON.parse(String(fetchMock.mock.calls.find((c) => String(c[0]).includes("resend.com"))![1].body));
    expect(mail.html).toContain(`/api/verify?t=${stored.verify_token}`);
    expect(stored).not.toHaveProperty("verified_at");
  });
});
