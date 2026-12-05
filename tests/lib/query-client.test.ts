import { describe, expect, it } from "vitest";
import { getQueryClient } from "@/lib/query-client";

describe("getQueryClient", () => {
  it("creates a client per call on the server, so requests never share a cache", () => {
    expect(getQueryClient(true)).not.toBe(getQueryClient(true));
  });

  it("reuses one client in the browser, so the cache survives re-renders", () => {
    expect(getQueryClient(false)).toBe(getQueryClient(false));
  });

  it("answers a repeated fetch from the cache instead of asking the source again", async () => {
    const client = getQueryClient(true);
    let calls = 0;
    const options = {
      queryKey: ["module"],
      queryFn: () => {
        calls += 1;
        return "data";
      },
    };

    await client.query(options);
    await client.query(options);

    expect(calls).toBe(1);
  });
});
