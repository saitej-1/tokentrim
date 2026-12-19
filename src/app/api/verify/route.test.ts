import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const tok = "a".repeat(64);
let n = 0;
const get = (t: string) => GET(new Request(`http://x/api/verify?t=${t}`, { headers: { "x-forwarded-for": `10.2.0.${++n}` } }));
const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  process.env.SUPABASE_URL = "http://db.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "k";
});

describe("GET /api/verify", () => {
  it("rejects a malformed token without touching the database", async () => {
    const res = await get("not-a-token");
    expect(res.headers.get("location")).toContain("status=invalid");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("confirms a matching, still-unverified lead", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify([{ id: "1" }]), { status: 200 }));
    const res = await get(tok);
    expect(res.headers.get("location")).toContain("status=ok");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain(`verify_token=eq.${tok}&verified_at=is.null`);
    expect(init.method).toBe("PATCH");
  });

  it("an unknown or already-used token matches no row and is reported invalid", async () => {
    fetchMock.mockResolvedValue(new Response("[]", { status: 200 }));
    expect((await get(tok)).headers.get("location")).toContain("status=invalid");
  });
});
