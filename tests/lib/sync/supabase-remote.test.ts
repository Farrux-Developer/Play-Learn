import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import type { Database } from "@/lib/supabase/database.types";
import { createSupabaseRemote } from "@/lib/sync/supabase-remote";

type SentRequest = {
  method: string;
  url: URL;
  prefer: string;
  body: unknown;
};

// A real Supabase client whose network is replaced, so the requests it builds can be checked.
function clientWith(respond: (request: SentRequest) => Response) {
  const sent: SentRequest[] = [];
  const client = createClient<Database>("http://localhost:54321", "test-publishable-key", {
    auth: { persistSession: false },
    global: {
      fetch: async (input, init) => {
        const request = new Request(input, init);
        const text = await request.text();
        const seen: SentRequest = {
          method: request.method,
          url: new URL(request.url),
          prefer: request.headers.get("prefer") ?? "",
          body: text === "" ? undefined : (JSON.parse(text) as unknown),
        };
        sent.push(seen);

        return respond(seen);
      },
    },
  });

  return { client, sent };
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const time = "2026-12-01T10:00:00+00:00";

describe("createSupabaseRemote", () => {
  it("loads the account's facts", async () => {
    const { client, sent } = clientWith(({ url }) =>
      url.pathname.endsWith("progress_completions")
        ? json([{ kind: "task", item_id: "t1", completed_at: time }])
        : json([{ day: "2026-12-01" }]),
    );

    const data = await createSupabaseRemote(client, "ann").load();

    expect(data.completedTasks).toEqual({ t1: "2026-12-01T10:00:00.000Z" });
    expect(data.activeDays).toEqual(["2026-12-01"]);
    expect(sent.map((request) => request.url.searchParams.get("user_id"))).toEqual([
      "eq.ann",
      "eq.ann",
    ]);
  });

  it("reads past the page size of the API", async () => {
    const { client, sent } = clientWith(({ url }) => {
      if (!url.pathname.endsWith("progress_completions")) return json([]);
      const offset = Number(url.searchParams.get("offset"));
      const count = offset === 0 ? 1000 : 1;

      return json(
        Array.from({ length: count }, (_, index) => ({
          kind: "task",
          item_id: `t${offset + index}`,
          completed_at: time,
        })),
      );
    });

    const data = await createSupabaseRemote(client, "ann").load();

    expect(Object.keys(data.completedTasks)).toHaveLength(1001);
    expect(
      sent
        .filter((request) => request.url.pathname.endsWith("progress_completions"))
        .map((request) => request.url.searchParams.get("offset")),
    ).toEqual(["0", "1000"]);
  });

  it("adds rows for the account and ignores the ones that exist", async () => {
    const { client, sent } = clientWith(() => new Response(null, { status: 201 }));

    await createSupabaseRemote(client, "ann").save({
      completions: [{ kind: "lesson", item_id: "l1", completed_at: time }],
      days: ["2026-12-01"],
    });

    expect(sent.map(({ method, url }) => [method, url.pathname])).toEqual([
      ["POST", "/rest/v1/progress_completions"],
      ["POST", "/rest/v1/progress_activity_days"],
    ]);
    expect(sent[0]?.url.searchParams.get("on_conflict")).toBe("user_id,kind,item_id");
    expect(sent[1]?.url.searchParams.get("on_conflict")).toBe("user_id,day");
    for (const request of sent) expect(request.prefer).toContain("resolution=ignore-duplicates");
    expect(sent[0]?.body).toEqual([
      { user_id: "ann", kind: "lesson", item_id: "l1", completed_at: time },
    ]);
    expect(sent[1]?.body).toEqual([{ user_id: "ann", day: "2026-12-01" }]);
  });

  it("sends nothing when there is nothing to add", async () => {
    const { client, sent } = clientWith(() => json([]));

    await createSupabaseRemote(client, "ann").save({ completions: [], days: [] });

    expect(sent).toEqual([]);
  });

  it("reports a refused request", async () => {
    const { client } = clientWith(() => json({ message: "permission denied" }, 403));
    const remote = createSupabaseRemote(client, "ann");

    await expect(remote.load()).rejects.toThrow("permission denied");
    await expect(remote.save({ completions: [], days: ["2026-12-01"] })).rejects.toThrow(
      "permission denied",
    );
  });
});
