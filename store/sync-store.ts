import { create } from "zustand";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type SyncStatus =
  // Supabase is not configured: progress stays in this browser.
  | { state: "off" }
  // Not known yet whether somebody is signed in.
  | { state: "loading" }
  // The code that signs in and synchronises could not be loaded or started: no connection, most
  // likely. Progress stays in this browser meanwhile.
  | { state: "unavailable" }
  // `linkFailed`: a magic link brought the learner here and could not sign them in.
  | { state: "signed-out"; linkFailed?: boolean }
  | { state: "syncing"; email: string }
  | { state: "synced"; email: string }
  // The last round failed. Another one follows by itself.
  | { state: "error"; email: string };

type SyncState = {
  status: SyncStatus;
  // The rounds that have ended well since the page opened. What is read from the account is read
  // again after each of them.
  syncedRounds: number;
  // Grows each time synchronisation is asked to start over, after it could not start.
  attempt: number;
  startOver: () => void;
  // Runs a round at once. Null while nothing is synchronising.
  syncNow: (() => void) | null;
};

// A module singleton, like every store here: only the browser changes it.
export const useSyncStore = create<SyncState>()((set) => ({
  status: { state: isSupabaseConfigured() ? "loading" : "off" },
  syncedRounds: 0,
  attempt: 0,
  startOver: () => {
    set((state) => ({ attempt: state.attempt + 1, status: { state: "loading" } }));
  },
  syncNow: null,
}));
