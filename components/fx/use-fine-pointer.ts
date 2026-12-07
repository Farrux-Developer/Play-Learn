import { useSyncExternalStore } from "react";

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", onChange);

  return () => {
    list.removeEventListener("change", onChange);
  };
}

// Whether pointer effects may run: a mouse or a trackpad that hovers, and no wish for less motion.
// False on the server and on touch screens.
export function useFinePointer(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
