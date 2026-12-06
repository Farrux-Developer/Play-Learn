import type { ReactNode } from "react";
import { ProgressCelebration } from "@/components/progress/progress-celebration";
import { StoreHydration } from "@/components/progress/store-hydration";
import { SyncManager } from "@/components/progress/sync-manager";
import { TiltEffect } from "@/components/tilt-effect";

// What every page mounts. Rendered once, by the root layout. Whatever is added here ships to
// every visitor, so a library that only some pages need belongs around those pages instead.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <>
      {/* The order matters: saved progress is loaded before synchronisation reads it. */}
      <StoreHydration />
      <SyncManager />
      {/* A pointer listener of a few lines: the light tilt of cards (app/globals.css). */}
      <TiltEffect />
      {/* Confetti and a note for a new level, and the optional sounds (lib/sound.ts). */}
      <ProgressCelebration />
      {children}
    </>
  );
}
