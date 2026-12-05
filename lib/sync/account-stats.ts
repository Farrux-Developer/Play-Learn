import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type AccountStats = {
  xp: number;
  level: number;
  // The longest run of days in a row with progress.
  longestStreak: number;
};

// What the account holds, as the database counts it. The view `progress_stats` derives these
// numbers from the account's facts by the same rules as lib/progress/, and Row Level Security
// shows a learner only their own row. An account without facts has no row: that reads as zeros.
export async function fetchAccountStats(client: SupabaseClient<Database>): Promise<AccountStats> {
  const { data, error } = await client
    .from("progress_stats")
    .select("xp, level, longest_streak")
    .maybeSingle();
  if (error) throw new Error(error.message);

  return {
    xp: data?.xp ?? 0,
    level: data?.level ?? 0,
    longestStreak: data?.longest_streak ?? 0,
  };
}
