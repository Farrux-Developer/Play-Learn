import { describe, expect, it } from "vitest";
import { shouldStartSync } from "@/lib/sync/start-policy";

describe("shouldStartSync", () => {
  it("starts for a browser that synced with an account before", () => {
    expect(shouldStartSync({ ownerId: "u1", url: "https://example.com/tracks" })).toBe(true);
  });

  it("starts when the page comes back from a magic link", () => {
    expect(shouldStartSync({ ownerId: null, url: "https://example.com/tracks?code=abc" })).toBe(
      true,
    );
  });

  it("starts after a magic link of the implicit flow", () => {
    expect(
      shouldStartSync({
        ownerId: null,
        url: "https://example.com/tracks#access_token=t&type=magiclink",
      }),
    ).toBe(true);
  });

  it("waits for a learner who has never signed in", () => {
    expect(shouldStartSync({ ownerId: null, url: "https://example.com/tracks" })).toBe(false);
  });

  it("ignores query parameters that only look alike", () => {
    expect(shouldStartSync({ ownerId: null, url: "https://example.com/tracks?coder=1" })).toBe(
      false,
    );
  });
});
