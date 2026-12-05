import { describe, expect, it } from "vitest";
import { hasSessionCookie, shouldStartSync } from "@/lib/sync/start-policy";

describe("shouldStartSync", () => {
  it("starts for a browser that synced with an account before", () => {
    expect(
      shouldStartSync({ ownerId: "u1", url: "https://example.com/tracks", hasSession: false }),
    ).toBe(true);
  });

  it("starts when the page comes back from a magic link", () => {
    expect(
      shouldStartSync({
        ownerId: null,
        url: "https://example.com/tracks?code=abc",
        hasSession: false,
      }),
    ).toBe(true);
  });

  it("starts after a magic link of the implicit flow", () => {
    expect(
      shouldStartSync({
        ownerId: null,
        url: "https://example.com/tracks#access_token=t&type=magiclink",
        hasSession: false,
      }),
    ).toBe(true);
  });

  it("starts for a signed-in browser whose first sync has not succeeded yet", () => {
    expect(
      shouldStartSync({ ownerId: null, url: "https://example.com/tracks", hasSession: true }),
    ).toBe(true);
  });

  it("waits for a learner who has never signed in", () => {
    expect(
      shouldStartSync({ ownerId: null, url: "https://example.com/tracks", hasSession: false }),
    ).toBe(false);
  });

  it("ignores query parameters that only look alike", () => {
    expect(
      shouldStartSync({
        ownerId: null,
        url: "https://example.com/tracks?coder=1",
        hasSession: false,
      }),
    ).toBe(false);
  });
});

describe("hasSessionCookie", () => {
  it("finds the session that supabase-js keeps in a cookie", () => {
    expect(hasSessionCookie("theme=dark; sb-127-auth-token=base64-eyJhY2Nlc3M")).toBe(true);
  });

  it("finds a session split into numbered cookies", () => {
    expect(hasSessionCookie("sb-abcd-auth-token.0=base64-eyJh; sb-abcd-auth-token.1=fQ")).toBe(
      true,
    );
  });

  it("does not count the code verifier of a link that is on its way", () => {
    expect(hasSessionCookie("sb-127-auth-token-code-verifier=abc")).toBe(false);
  });

  it("finds nothing in an empty cookie string", () => {
    expect(hasSessionCookie("")).toBe(false);
  });
});
