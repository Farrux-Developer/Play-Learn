"use client";

import { useEffect } from "react";
import { DRAFT_STORAGE_KEY, useDraftStore } from "@/store/draft-store";
import { PROGRESS_STORAGE_KEY, useProgressStore } from "@/store/progress-store";

// Reads the saved stores after the first render, which has to match the server's empty one, and
// reads them again whenever another tab saves.
export function StoreHydration() {
  useEffect(() => {
    void useProgressStore.persist.rehydrate();
    void useDraftStore.persist.rehydrate();

    const onStorage = (event: StorageEvent) => {
      if (event.key === PROGRESS_STORAGE_KEY) void useProgressStore.persist.rehydrate();
      if (event.key === DRAFT_STORAGE_KEY) void useDraftStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return null;
}
