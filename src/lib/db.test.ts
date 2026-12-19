import { describe, expect, it } from "vitest";
import { dbAuthHeaders } from "./db";

describe("dbAuthHeaders", () => {
  it("sends a new-style sb_secret key only as apikey, never as a Bearer token", () => {
    expect(dbAuthHeaders("sb_secret_abc")).toEqual({ apikey: "sb_secret_abc" });
  });
  it("sends a legacy JWT service_role key as both apikey and Bearer", () => {
    expect(dbAuthHeaders("eyJhbGciOi.x.y")).toEqual({ apikey: "eyJhbGciOi.x.y", authorization: "Bearer eyJhbGciOi.x.y" });
  });
});
