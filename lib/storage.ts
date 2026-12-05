import type { PersistStorage, StorageValue } from "zustand/middleware";

// localStorage for zustand's `persist`. Unlike the built-in JSON storage it never throws:
// broken JSON reads as nothing saved, and a refused write (private mode, full quota) only warns,
// so the app keeps working with what it holds in memory. On the server it does nothing.
export function safeLocalStorage<State>(): PersistStorage<State> {
  return {
    getItem: (name) => {
      if (typeof window === "undefined") return null;
      try {
        const raw = window.localStorage.getItem(name);

        return raw === null ? null : (JSON.parse(raw) as StorageValue<State>);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(name, JSON.stringify(value));
      } catch (error) {
        console.warn(`Could not save "${name}" in localStorage.`, error);
      }
    },
    removeItem: (name) => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.removeItem(name);
      } catch (error) {
        console.warn(`Could not remove "${name}" from localStorage.`, error);
      }
    },
  };
}
