import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { fromRows } from "@/lib/sync/rows";
import type { ProgressRemote } from "@/lib/sync/sync";

// The most rows the Supabase API returns in one response, by default.
const PAGE_SIZE = 1000;

type Page<Row> = PromiseLike<{ data: Row[] | null; error: { message: string } | null }>;

async function readAll<Row>(page: (from: number, to: number) => Page<Row>): Promise<Row[]> {
  const rows: Row[] = [];
  let data: Row[];
  do {
    const response = await page(rows.length, rows.length + PAGE_SIZE - 1);
    if (response.error) throw new Error(response.error.message);
    data = response.data ?? [];
    rows.push(...data);
  } while (data.length === PAGE_SIZE);

  return rows;
}

function check({ error }: { error: { message: string } | null }): void {
  if (error) throw new Error(error.message);
}

export function createSupabaseRemote(
  client: SupabaseClient<Database>,
  userId: string,
): ProgressRemote {
  return {
    load: async () => {
      // Row Level Security already limits both queries to the account; the filter helps the index.
      const [completions, days] = await Promise.all([
        readAll((from, to) =>
          client
            .from("progress_completions")
            .select("kind, item_id, completed_at")
            .eq("user_id", userId)
            .order("kind")
            .order("item_id")
            .range(from, to),
        ),
        readAll((from, to) =>
          client
            .from("progress_activity_days")
            .select("day")
            .eq("user_id", userId)
            .order("day")
            .range(from, to),
        ),
      ]);

      return fromRows({ completions, days: days.map((row) => row.day) });
    },
    save: async ({ completions, days }) => {
      if (completions.length > 0) {
        check(
          await client.from("progress_completions").upsert(
            completions.map((row) => ({ user_id: userId, ...row })),
            { onConflict: "user_id,kind,item_id", ignoreDuplicates: true },
          ),
        );
      }
      if (days.length > 0) {
        check(
          await client.from("progress_activity_days").upsert(
            days.map((day) => ({ user_id: userId, day })),
            { onConflict: "user_id,day", ignoreDuplicates: true },
          ),
        );
      }
    },
  };
}
