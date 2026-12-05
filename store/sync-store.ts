import { create } from "zustand";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type SyncStatus =
  // Supabase is not configured: progress stays in this browser.
  | { state: "off" }
  // Not known yet whether somebody is signed in.
  | { state: "loading" }
  | { state: "signed-out" }
  | { state: "syncing"; email: string }
  | { state: "synced"; email: string }
  | { state: "error"; email: string; message: string };

// A module singleton, like every store here: only the browser changes it.
export const useSyncStore = create<{ status: SyncStatus }>()(() => ({
  status: { state: isSupabaseConfigured() ? "loading" : "off" },
}));
