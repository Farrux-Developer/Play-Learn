// Decides when a 3D scene may start. Starting one while the page is still loading would block the
// main thread when the visitor first tries to use it, so a scene waits for a sign of interest.

export const SCENE_SETTLE_MS = 4000;

const INTERACTION_EVENTS = [
  "pointerdown",
  "pointermove",
  "touchstart",
  "keydown",
  "wheel",
  "scroll",
] as const;

// The parts of `window` that are needed, so that tests can pass a plain EventTarget.
export type SceneStartTarget = Pick<EventTarget, "addEventListener" | "removeEventListener"> & {
  readonly document: { readonly readyState: DocumentReadyState };
};

// Calls `onReady` once: on the first interaction, or SCENE_SETTLE_MS after the page has loaded.
// Returns a function that stops waiting.
export function whenSceneMayStart(target: SceneStartTarget, onReady: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const stop = () => {
    clearTimeout(timer);
    target.removeEventListener("load", startTimer);
    for (const type of INTERACTION_EVENTS) target.removeEventListener(type, ready);
  };
  const ready = () => {
    stop();
    onReady();
  };
  const startTimer = () => {
    timer = setTimeout(ready, SCENE_SETTLE_MS);
  };

  for (const type of INTERACTION_EVENTS) target.addEventListener(type, ready, { passive: true });
  if (target.document.readyState === "complete") startTimer();
  else target.addEventListener("load", startTimer, { once: true });

  return stop;
}
