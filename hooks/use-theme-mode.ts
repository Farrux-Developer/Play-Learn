import { useSyncExternalStore } from "react";
import { type ThemeMode, readMode, subscribeMode } from "@/lib/theme/mode";

// The theme the page is in, or `undefined` on the server and while the page hydrates: the server
// cannot know it. Draw what CSS draws on its own until it is known.
export function useThemeMode(): ThemeMode | undefined {
  return useSyncExternalStore(subscribeMode, readMode, () => undefined);
}
