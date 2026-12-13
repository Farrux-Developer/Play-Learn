import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type PlaySettings, defaultSettings, parseSettings } from "@/lib/play/settings";
import { safeLocalStorage } from "@/lib/storage";

type PlaySettingsState = {
  settings: PlaySettings;
  change: (part: Partial<PlaySettings>) => void;
  reset: () => void;
};

// The settings of the hall and the 3D games: a preference of this browser, not progress, so it is
// not synced. Read after the first render (`persist.rehydrate()` in an effect), like every persisted
// store here; call its actions only from the browser.
export const usePlaySettings = create<PlaySettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      change: (part) => {
        set((state) => ({ settings: { ...state.settings, ...part } }));
      },
      reset: () => {
        set({ settings: defaultSettings });
      },
    }),
    {
      name: "play-learn:play-settings",
      version: 1,
      storage: safeLocalStorage(),
      skipHydration: true,
      partialize: ({ settings }) => ({ settings }),
      merge: (persisted, current) => ({
        ...current,
        settings: parseSettings(
          typeof persisted === "object" && persisted !== null && "settings" in persisted
            ? persisted.settings
            : undefined,
        ),
      }),
    },
  ),
);
