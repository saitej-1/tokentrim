import { afterEach, describe, expect, it, vi } from "vitest";
import { dbAuthHeaders, sendMail } from "./db";

describe("dbAuthHeaders", () => {
  it("sends a new-style sb_secret key only as apikey, never as a Bearer token", () => {
    expect(dbAuthHeaders("sb_secret_abc")).toEqual({ apikey: "sb_secret_abc" });
  });
  it("sends a legacy JWT service_role key as both apikey and Bearer", () => {
    expect(dbAuthHeaders("eyJhbGciOi.x.y")).toEqual({ apikey: "eyJhbGciOi.x.y", authorization: "Bearer eyJhbGciOi.x.y" });
  });
});

describe("sendMail", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
  const stub = () => {
    const f = vi.fn().mockResolvedValue({ ok: true, text: async () => "" });
    vi.stubGlobal("fetch", f);
    return f;
  };

  it("uses Brevo when its key is set, with the verified sender and no domain needed", async () => {
    vi.stubEnv("BREVO_API_KEY", "b");
    vi.stubEnv("RESEND_API_KEY", "r");
    vi.stubEnv("MAIL_FROM_EMAIL", "me@example.com");
    const f = stub();
    expect(await sendMail("a@b.co", "Hi", "<p>x</p>")).toBe(true);
    expect(String(f.mock.calls[0][0])).toContain("api.brevo.com");
    expect(f.mock.calls[0][1].headers["api-key"]).toBe("b");
    const body = JSON.parse(f.mock.calls[0][1].body);
    expect(body.sender.email).toBe("me@example.com");
    expect(body.to).toEqual([{ email: "a@b.co" }]);
  });

  it("falls back to Resend when only its key is set, and sends nothing with no key", async () => {
    vi.stubEnv("BREVO_API_KEY", "");
    vi.stubEnv("RESEND_API_KEY", "r");
    const f = stub();
    expect(await sendMail("a@b.co", "Hi", "x")).toBe(true);
    expect(String(f.mock.calls[0][0])).toContain("resend.com");
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await sendMail("a@b.co", "Hi", "x")).toBe(false);
    expect(f).toHaveBeenCalledTimes(1);
  });
});
