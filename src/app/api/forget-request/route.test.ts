import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

let n = 0;
const post = (email: string) =>
  POST(new Request("http://x/api/forget-request", { method: "POST", headers: { "x-forwarded-for": `10.8.0.${++n}` }, body: JSON.stringify({ email }) }));
const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  process.env.SUPABASE_URL = "http://db.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "k";
  process.env.RESEND_API_KEY = "r";
});

describe("POST /api/forget-request", () => {
  it("gives the same answer whether or not the address is on the list", async () => {
    fetchMock.mockResolvedValueOnce(new Response("[]", { status: 200 }));
    const unknown = await (await post("nobody@example.com")).json();
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify([{ verify_token: "b".repeat(64) }]), { status: 200 }))
      .mockResolvedValueOnce(new Response("{}", { status: 200 }));
    const known = await (await post("known@example.com")).json();
    expect(unknown).toEqual(known);
  });

  it("emails the delete link only when the address is held", async () => {
    fetchMock.mockResolvedValueOnce(new Response("[]", { status: 200 }));
    await post("none@example.com");
    expect(fetchMock.mock.calls.some((c) => String(c[0]).includes("resend.com"))).toBe(false);
  });

  it("rejects a malformed address", async () => {
    expect((await post("not-an-email")).status).toBe(400);
  });
});
