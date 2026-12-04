// Decides when to synchronise: after sign-in, a little after progress changes, and on request
// (the connection came back, the tab became visible). Only one round runs at a time.

import { type LocalProgress, type ProgressRemote, syncProgress } from "@/lib/sync/sync";
import type { SyncStatus } from "@/store/sync-store";

export type SyncUser = {
  id: string;
  email: string;
};

export type SyncAuth = {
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
  // How long to wait after a change, so that quick ones share an upload.
  delayMs?: number;
};

export function createSyncController({
  auth,
  remoteFor,
  local,
  report,
  delayMs = 2000,
}: SyncControllerOptions) {
  // Undefined until the first notice about who is signed in.
  let user: SyncUser | null | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;
  let again = false;
  let applying = false;
  let stopped = false;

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
    report({ state: "syncing", email: account.email });
    try {
      await syncProgress(remoteFor(account.id), guarded, account.id, isCurrent);
      if (isCurrent()) report({ state: "synced", email: account.email });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (isCurrent()) report({ state: "error", email: account.email, message });
    } finally {
      running = false;
      if (again) {
        again = false;
        schedule(0);
      }
    }
  }

  const stopAuth = auth.onUserChange((next) => {
    if (stopped || (user !== undefined && user?.id === next?.id)) return;
    user = next;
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
