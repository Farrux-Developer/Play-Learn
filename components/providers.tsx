"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { StoreHydration } from "@/components/progress/store-hydration";
import { SyncManager } from "@/components/progress/sync-manager";
import { getQueryClient } from "@/lib/query-client";

// Client-side context for the whole app. Rendered once, by the root layout.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      {/* The order matters: saved progress is loaded before synchronisation reads it. */}
      <StoreHydration />
      <SyncManager />
      {children}
    </QueryClientProvider>
  );
}
