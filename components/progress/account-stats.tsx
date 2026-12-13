"use client";

import { QueryClientProvider, keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { getQueryClient } from "@/lib/query-client";
import { createClient } from "@/lib/supabase/client";
import { fetchAccountStats } from "@/lib/sync/account-stats";
import { useSyncStore } from "@/store/sync-store";

function Numbers({ email }: { email: string }) {
  const t = useTranslations("Sync");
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
    return <p className="text-sm text-muted-foreground">{t("statsFailed")}</p>;
  }
  if (!data) return <Skeleton className="h-5 w-72 max-w-full" />;

  return (
    <p className="text-sm text-muted-foreground">
      {t("stats", { lessons: data.lessons, stages: data.stages, levels: data.levels })}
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
