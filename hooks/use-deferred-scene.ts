import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";
import { whenSceneMayStart } from "@/lib/scene-start";

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);

  return () => {
    document.removeEventListener("visibilitychange", onChange);
  };
}

function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [isOnScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver((entries) => {
      const latest = entries.at(-1);
      if (latest) setOnScreen(latest.isIntersecting);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [ref]);

  return isOnScreen;
}

// When the 3D scene inside `ref` may run. It starts once, the first time the element is on screen
// and the visitor has interacted or the page has settled. `isActive` then says whether it should
// keep rendering: only while the element is on screen and the tab is visible.
export function useDeferredScene(ref: RefObject<Element | null>, enabled = true) {
  const isOnScreen = useOnScreen(ref);
  const isPageVisible = useSyncExternalStore(
    subscribeToVisibility,
    () => document.visibilityState === "visible",
    () => false,
  );
  const [isReady, setReady] = useState(false);
  const [hasStarted, setStarted] = useState(false);
  const isActive = enabled && isOnScreen && isPageVisible;

  useEffect(
    () =>
      whenSceneMayStart(window, () => {
        setReady(true);
      }),
    [],
  );

  // Latched during render, which React supports: a scene that has started stays mounted.
  if (isReady && isActive && !hasStarted) setStarted(true);

  return { hasStarted, isActive };
}
