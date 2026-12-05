// Decides when to synchronise: after sign-in, a little after progress changes, on request (the
// connection came back, the tab became visible), and again after a round that failed. Only one
// round runs at a time.

import { type LocalProgress, type ProgressRemote, syncProgress } from "@/lib/sync/sync";
import type { SyncStatus } from "@/store/sync-store";

export type SyncUser = {
  id: string;
  email: string;
};

type SyncAuth = {
  // Reports who is signed in, now and after every change. Returns a function that stops.
  onUserChange: (listener: (user: SyncUser | null) => void) => () => void;
};

type SyncControllerOptions = {
  auth: SyncAuth;
  remoteFor: (userId: string) => ProgressRemote;
  local: LocalProgress & {
    subscribe: (listener: () => void) => () => void;
  };
  report: (status: SyncStatus) => void;
  // Told why a round failed. The learner is told only that it did.
  onError?: (error: unknown) => void;
  // How long to wait after a change, so that quick ones share an upload.
  delayMs?: number;
  retryDelaysMs?: readonly number[];
};

// How long to wait before trying again after a failed round: longer each time, and then every
// five minutes for as long as rounds keep failing.
const RETRY_DELAYS_MS = [15_000, 30_000, 60_000, 120_000, 300_000];

export function createSyncController({
  auth,
  remoteFor,
  local,
  report,
  onError,
  delayMs = 2000,
  retryDelaysMs = RETRY_DELAYS_MS,
}: SyncControllerOptions) {
  // Undefined until the first notice about who is signed in.
  let user: SyncUser | null | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let again = false;
  let applying = false;
  let stopped = false;
  // Rounds that have failed in a row.
  let failures = 0;

  // Changes made by the sync itself must not start another round.
  const guarded: LocalProgress = {
    read: local.read,
    adopt: (userId, remote) => {
      applying = true;
      try {
        local.adopt(userId, remote);
      } finally {
        applying = false;
      }
    },
  };

  function schedule(delay: number) {
    clearTimeout(timer);
    if (stopped || !user) return;
    timer = setTimeout(() => {
      void run();
    }, delay);
  }

  async function run() {
    const account = user;
    if (!account || stopped) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    const isCurrent = () => !stopped && user?.id === account.id;
    let failed = false;
    report({ state: "syncing", email: account.email });
    try {
      await syncProgress(remoteFor(account.id), guarded, account.id, isCurrent);
      failures = 0;
      if (isCurrent()) report({ state: "synced", email: account.email });
    } catch (error) {
      failed = true;
      if (isCurrent()) {
        report({ state: "error", email: account.email });
        onError?.(error);
      }
    } finally {
      running = false;
      if (again) {
        again = false;
        schedule(0);
      } else if (failed && isCurrent()) {
        schedule(retryDelaysMs[Math.min(failures, retryDelaysMs.length - 1)] ?? delayMs);
        failures += 1;
      }
    }
  }

  const stopAuth = auth.onUserChange((next) => {
    if (stopped || (user !== undefined && user?.id === next?.id)) return;
    user = next;
    failures = 0;
    if (next) {
      schedule(0);
    } else {
      clearTimeout(timer);
      report({ state: "signed-out" });
    }
  });
  const stopLocal = local.subscribe(() => {
    if (!applying) schedule(delayMs);
  });

  return {
    requestSync: () => {
      schedule(0);
    },
    stop: () => {
      stopped = true;
      clearTimeout(timer);
      stopAuth();
      stopLocal();
    },
  };
}
