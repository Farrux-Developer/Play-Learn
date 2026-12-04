import { useCallback, useSyncExternalStore } from "react";

type PersistApi = {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
};

// Whether a persisted store has read localStorage. False on the server and during the first
// client render, so show neutral content until it turns true.
export function useHydrated(store: { persist: PersistApi }): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => store.persist.onFinishHydration(onChange),
    [store],
  );

  return useSyncExternalStore(
    subscribe,
    () => store.persist.hasHydrated(),
    () => false,
  );
}
