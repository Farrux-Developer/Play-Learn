"use client";

import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { shouldStartSync } from "@/lib/sync/start-policy";
import { useProgressStore } from "@/store/progress-store";
import { useSyncStore } from "@/store/sync-store";

// Loads the Supabase client and keeps progress synchronised while the page is open.
async function startSync(): Promise<() => void> {
  const [{ createClient }, { createSupabaseRemote }, { createSyncController }] = await Promise.all([
    import("@/lib/supabase/client"),
    import("@/lib/sync/supabase-remote"),
    import("@/lib/sync/controller"),
  ]);
  const client = createClient();
  // Progress saved in this browser must be loaded before it is compared with the account's.
  await useProgressStore.persist.rehydrate();

  const controller = createSyncController({
    auth: {
      onUserChange: (listener) => {
        const { data } = client.auth.onAuthStateChange((_event, session) => {
          const user = session?.user;
          // Deferred: calling Supabase from inside this callback can deadlock it.
          setTimeout(() => {
            listener(user ? { id: user.id, email: user.email ?? "" } : null);
          }, 0);
        });

        return () => {
          data.subscription.unsubscribe();
        };
      },
    },
    remoteFor: (userId) => createSupabaseRemote(client, userId),
    local: {
      read: () => useProgressStore.getState(),
      adopt: (userId, remote) => {
        useProgressStore.getState().adoptAccount(userId, remote);
      },
      subscribe: (listener) => useProgressStore.subscribe(listener),
    },
    report: (status) => {
      useSyncStore.setState({ status });
    },
  });
  // Catch up when the connection returns or the learner comes back to the tab.
  const catchUp = () => {
    if (document.visibilityState === "visible") controller.requestSync();
  };
  window.addEventListener("online", catchUp);
  document.addEventListener("visibilitychange", catchUp);

  return () => {
    window.removeEventListener("online", catchUp);
    document.removeEventListener("visibilitychange", catchUp);
    controller.stop();
  };
}

// Starts synchronisation only for a browser that has signed in before, or that comes back from a
// magic link. Anyone else gets the sign-in form at once, without downloading supabase-js.
async function startIfNeeded(): Promise<(() => void) | undefined> {
  await useProgressStore.persist.rehydrate();
  const { ownerId } = useProgressStore.getState();
  if (!shouldStartSync({ ownerId, url: window.location.href })) {
    useSyncStore.setState({ status: { state: "signed-out" } });
    return undefined;
  }

  return startSync();
}

export function SyncManager() {
  useEffect(() => {
    // Without a Supabase project, none of its code is even downloaded.
    if (!isSupabaseConfigured()) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    startIfNeeded().then(
      (cleanup) => {
        if (cancelled) cleanup?.();
        else stop = cleanup;
      },
      (error: unknown) => {
        console.error("Could not start synchronisation.", error);
      },
    );

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return null;
}
