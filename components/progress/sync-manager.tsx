"use client";

import { useEffect } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { hasSessionCookie, shouldStartSync } from "@/lib/sync/start-policy";
import { useProgressStore } from "@/store/progress-store";
import { type SyncStatus, useSyncStore } from "@/store/sync-store";

// Loads the Supabase client and keeps progress synchronised while the page is open.
async function startSync(): Promise<() => void> {
  // A magic link brings the learner back with a code, which supabase-js trades for a session
  // as soon as its client exists.
  const cameFromLink = new URL(window.location.href).searchParams.has("code");
  const [{ createClient }, { createSupabaseRemote }, { createSyncController }] = await Promise.all([
    import("@/lib/supabase/client"),
    import("@/lib/sync/supabase-remote"),
    import("@/lib/sync/controller"),
  ]);
  const client = createClient();
  // Progress saved in this browser must be loaded before it is compared with the account's.
  await useProgressStore.persist.rehydrate();

  let hasSignedIn = false;
  const report = (status: SyncStatus) => {
    if (status.state === "signed-out" && cameFromLink && !hasSignedIn) {
      // The link's code was there and no session came of it: Supabase refused the code, or
      // could not be reached.
      useSyncStore.setState({ status: { state: "signed-out", linkFailed: true } });

      return;
    }
    hasSignedIn ||= status.state !== "signed-out";
    useSyncStore.setState((state) => ({
      status,
      syncedRounds: state.syncedRounds + (status.state === "synced" ? 1 : 0),
    }));
  };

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
    report,
    onError: (error) => {
      // The card tells the learner that a round failed; why it failed is for whoever debugs it.
      console.warn("A synchronisation round failed. It will be tried again.", error);
    },
  });
  useSyncStore.setState({ syncNow: controller.requestSync });
  // Catch up when the connection returns or the learner comes back to the tab.
  const catchUp = () => {
    if (document.visibilityState === "visible") controller.requestSync();
  };
  window.addEventListener("online", catchUp);
  document.addEventListener("visibilitychange", catchUp);

  return () => {
    window.removeEventListener("online", catchUp);
    document.removeEventListener("visibilitychange", catchUp);
    useSyncStore.setState({ syncNow: null });
    controller.stop();
  };
}

// Starts synchronisation only for a browser that has signed in before or keeps a session, or that
// comes back from a magic link. Anyone else gets the sign-in form at once, without downloading
// supabase-js.
async function startIfNeeded(): Promise<() => void> {
  await useProgressStore.persist.rehydrate();
  const { ownerId } = useProgressStore.getState();
  const hasSession = hasSessionCookie(document.cookie);
  if (shouldStartSync({ ownerId, url: window.location.href, hasSession })) return startSync();

  useSyncStore.setState({ status: { state: "signed-out" } });
  // A magic link often opens in a new tab. Once that tab has synced, its progress reaches this one
  // through storage, with the account's id in it, and this tab starts as well.
  let stopSync: (() => void) | undefined;
  let stopped = false;
  const unsubscribe = useProgressStore.subscribe((state) => {
    if (state.ownerId === null) return;
    unsubscribe();
    startSync().then(
      (cleanup) => {
        if (stopped) cleanup();
        else stopSync = cleanup;
      },
      (error: unknown) => {
        // The form stays, and says so itself if its own request cannot be sent either.
        console.error("Could not start synchronisation.", error);
      },
    );
  });

  return () => {
    stopped = true;
    unsubscribe();
    stopSync?.();
  };
}

// One try at synchronising, for as long as it is mounted.
function SyncSession() {
  useEffect(() => {
    // Without a Supabase project, none of its code is even downloaded.
    if (!isSupabaseConfigured()) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const startOver = () => {
      useSyncStore.getState().startOver();
    };
    startIfNeeded().then(
      (cleanup) => {
        if (cancelled) cleanup();
        else stop = cleanup;
      },
      (error: unknown) => {
        // The code that synchronises did not load or start: no connection, most likely. The app
        // works without it, the card says so, and a connection that comes back starts it over.
        console.error("Could not start synchronisation.", error);
        if (cancelled) return;
        useSyncStore.setState({ status: { state: "unavailable" } });
        window.addEventListener("online", startOver, { once: true });
      },
    );

    return () => {
      cancelled = true;
      window.removeEventListener("online", startOver);
      stop?.();
    };
  }, []);

  return null;
}

export function SyncManager() {
  // Grows when the learner, or a connection that came back, asks to start over: a new key ends
  // the session that could not start and mounts a fresh one.
  const attempt = useSyncStore((state) => state.attempt);

  return <SyncSession key={attempt} />;
}
