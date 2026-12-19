import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { sameOrigin } from "@/lib/guard";

const TOKEN = "a".repeat(64);
let n = 0;
const post = (body: object, headers: Record<string, string> = {}) =>
  POST(new Request("http://x/api/forget", { method: "POST", headers: { "x-forwarded-for": `10.9.0.${++n}`, ...headers }, body: JSON.stringify(body) }));
const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  process.env.SUPABASE_URL = "http://db.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "k";
});

describe("POST /api/forget", () => {
  it("rejects a token that is not 64 hex characters, without touching the database", async () => {
    expect((await post({ t: "short" })).status).toBe(400);
    expect((await post({ t: "../etc'; drop table leads;--" })).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("blocks a request from another website", async () => {
    expect((await post({ t: TOKEN }, { origin: "https://evil.example" })).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("deletes the token's row, then every row for that email", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([{ email: "A@Example.com" }]), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const res = await post({ t: TOKEN });
    expect((await res.json()).deleted).toBe(true);
    expect(String(fetchMock.mock.calls[0][0])).toContain(`verify_token=eq.${TOKEN}`);
    expect(String(fetchMock.mock.calls[1][0])).toContain("email=eq.a%40example.com");
  });

  it("says so when the link was already used", async () => {
    fetchMock.mockResolvedValueOnce(new Response("[]", { status: 200 }));
    expect((await post({ t: TOKEN })).status).toBe(404);
  });
});

describe("sameOrigin", () => {
  const r = (h: Record<string, string>) => new Request("https://site.test/api/x", { method: "POST", headers: h });
  it("allows this site and header-less clients, blocks others", () => {
    expect(sameOrigin(r({ origin: "https://site.test" }))).toBe(true);
    expect(sameOrigin(r({}))).toBe(true);
    expect(sameOrigin(r({ origin: "https://evil.example" }))).toBe(false);
    expect(sameOrigin(r({ "sec-fetch-site": "cross-site" }))).toBe(false);
  });
});
