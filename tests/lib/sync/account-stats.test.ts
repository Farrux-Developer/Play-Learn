import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/database.types";
import { fetchAccountStats } from "@/lib/sync/account-stats";

// A real Supabase client whose network is replaced, so the request it builds can be checked.
function clientWith(respond: (url: URL) => Response) {
  const asked: URL[] = [];
  const client = createClient<Database>("http://localhost:54321", "test-publishable-key", {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const url = new URL(new Request(input, init).url);
        asked.push(url);

        return Promise.resolve(respond(url));
      },
    },
  });

  return { client, asked };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("fetchAccountStats", () => {
  it("reads the account's numbers from the stats view", async () => {
    const { client, asked } = clientWith(() =>
      json([{ xp: 180, level: 1, longest_streak: 3 }]),
    );

    expect(await fetchAccountStats(client)).toEqual({ xp: 180, level: 1, longestStreak: 3 });
    expect(asked.map((url) => url.pathname)).toEqual(["/rest/v1/progress_stats"]);
    expect(asked[0]?.searchParams.get("select")).toBe("xp,level,longest_streak");
  });

  it("reads an account that has no facts yet as zeros", async () => {
    const { client } = clientWith(() => json([]));

    expect(await fetchAccountStats(client)).toEqual({ xp: 0, level: 0, longestStreak: 0 });
  });

  it("throws when the request is refused, so that the query can report it", async () => {
    const { client } = clientWith(() => json({ message: "permission denied" }, 403));
    let message = "";
    try {
      await fetchAccountStats(client);
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }

    expect(message).toBe("permission denied");
  });
});
