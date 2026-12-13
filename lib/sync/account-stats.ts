import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type AccountStats = {
  lessons: number;
  // Levels of the learning worlds.
  levels: number;
};

// The games' missions stay in the browser (store/mission-store.ts), so the account has none to count.
// What the account holds, as the database counts it: its rows of `progress_completions` of each
// kind, counted by the server without sending them (a HEAD request with an exact count). Row Level
// Security shows a learner only their own rows; an account without facts counts zeros.
export async function fetchAccountStats(client: SupabaseClient<Database>): Promise<AccountStats> {
  const count = async (kind: "lesson" | "world_level") => {
    const { count: rows, error } = await client
      .from("progress_completions")
      .select("item_id", { count: "exact", head: true })
      .eq("kind", kind);
    if (error) throw new Error(error.message);

    return rows ?? 0;
  };
  const [lessons, levels] = await Promise.all([count("lesson"), count("world_level")]);

  return { lessons, levels };
}
