import { useEffect } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePlaySettings } from "@/store/play-settings-store";

// The settings of the hall and the 3D games, read from this browser after the first render, and
// whether things should move: the learner's own choice, or the system's when there is none.
export function usePlaySettingsReady() {
  const settings = usePlaySettings((state) => state.settings);
  const isReady = useHydrated(usePlaySettings);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (!usePlaySettings.persist.hasHydrated()) void usePlaySettings.persist.rehydrate();
  }, []);

  return { settings, isReady, isStill: settings.reducedMotion ?? prefersStillness };
}
