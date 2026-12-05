"use client";

import { QueryClientProvider, keepPreviousData, useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { plural } from "@/lib/plural";
import { getQueryClient } from "@/lib/query-client";
import { createClient } from "@/lib/supabase/client";
import { fetchAccountStats } from "@/lib/sync/account-stats";
import { useSyncStore } from "@/store/sync-store";

function Numbers({ email }: { email: string }) {
  // Each round that ends well may have changed what the account holds, so each one is a new key.
  // The numbers of the round before stay on screen while the new ones are on their way.
  const round = useSyncStore((state) => state.syncedRounds);
  const { data, isError } = useQuery({
    queryKey: ["account-stats", email, round],
    queryFn: () => fetchAccountStats(createClient()),
    placeholderData: keepPreviousData,
    // The sign-in card already retries the synchronisation itself; one more try is enough here.
    retry: 1,
  });

  if (isError) {
    return (
      <p className="text-sm text-muted-foreground">
        Не получилось прочитать, что хранится в аккаунте. Сам прогресс при этом в порядке.
      </p>
    );
  }
  if (!data) return <Skeleton className="h-5 w-72 max-w-full" />;

  return (
    <p className="text-sm text-muted-foreground">
      В аккаунте: {data.xp} XP, уровень {data.level}, лучшая серия —{" "}
      {plural(data.longestStreak, ["день", "дня", "дней"])}.
    </p>
  );
}

// What the account holds, as the server counts it: the learner's proof that progress has arrived.
// This is the app's one piece of server state, so TanStack Query is mounted here and nowhere
// else, and the sign-in card loads this file only for a learner who is signed in.
export function AccountStats({ email }: { email: string }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Numbers email={email} />
    </QueryClientProvider>
  );
}
