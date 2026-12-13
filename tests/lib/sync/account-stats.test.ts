import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/database.types";
import { fetchAccountStats } from "@/lib/sync/account-stats";

type Asked = { method: string; url: URL };

// A real Supabase client whose network is replaced, so the requests it builds can be checked.
function clientWith(respond: (asked: Asked) => Response) {
  const asked: Asked[] = [];
  const client = createClient<Database>("http://localhost:54321", "test-publishable-key", {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const request = new Request(input, init);
        const entry = { method: request.method, url: new URL(request.url) };
        asked.push(entry);

        return Promise.resolve(respond(entry));
      },
    },
  });

  return { client, asked };
}

// PostgREST answers a HEAD request with an exact count in the range header, and with no body.
function counted(rows: number): Response {
  return new Response(null, { status: 200, headers: { "content-range": `*/${rows}` } });
}

const kindOf = ({ url }: Asked) => url.searchParams.get("kind");

describe("fetchAccountStats", () => {
  it("counts the account's lessons, game stages and world levels, one kind per request", async () => {
    const rows: Record<string, number> = {
      "eq.lesson": 3,
      "eq.game_level": 1,
      "eq.world_level": 2,
    };
    const { client, asked } = clientWith((entry) => counted(rows[kindOf(entry) ?? ""] ?? -1));

    expect(await fetchAccountStats(client)).toEqual({ lessons: 3, stages: 1, levels: 2 });
    expect(asked.map(kindOf).sort()).toEqual(["eq.game_level", "eq.lesson", "eq.world_level"]);
    for (const entry of asked) {
      // The server counts the rows without sending them.
      expect(entry.method).toBe("HEAD");
      expect(entry.url.pathname).toBe("/rest/v1/progress_completions");
    }
  });

  it("reads an account that has no facts yet as zeros", async () => {
    const { client } = clientWith(() => counted(0));

    expect(await fetchAccountStats(client)).toEqual({ lessons: 0, stages: 0, levels: 0 });
  });

  it("throws when a request is refused, so that the query can report it", async () => {
    const { client } = clientWith(() => new Response(null, { status: 403 }));

    await expect(fetchAccountStats(client)).rejects.toBeInstanceOf(Error);
  });
});
