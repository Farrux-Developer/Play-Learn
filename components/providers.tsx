import type { ReactNode } from "react";
import { StoreHydration } from "@/components/progress/store-hydration";
import { SyncManager } from "@/components/progress/sync-manager";

// What every page mounts. Rendered once, by the root layout. Whatever is added here ships to
// every visitor, so a library that only some pages need belongs around those pages instead.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      {/* The order matters: saved progress is loaded before synchronisation reads it. */}
      <StoreHydration />
      <SyncManager />
      {children}
    </>
  );
}
