import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { playSound, type SoundName } from "@/lib/sound";

type SoundState = {
  // Off until the learner switches sounds on; the choice is kept in this browser.
  enabled: boolean;
  toggle: () => void;
};

export const useSoundStore = create<SoundState>()(
  persist(
    (set, get) => ({
      enabled: false,
      toggle: () => {
        const enabled = !get().enabled;
        set({ enabled });
        if (enabled) playSound("tap");
      },
    }),
    {
      name: "play-learn-sound",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

// Plays a sound if the learner has switched sounds on. Call it from event handlers and effects.
export function cue(name: SoundName): void {
  if (useSoundStore.getState().enabled) playSound(name);
}
