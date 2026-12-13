// The custom cursor and the pull of the clay keys, on plain DOM nodes: nothing renders again as the
// mouse moves. The cursor is a dot under the pointer and a ring that follows it and takes the
// shape of what is under it: a button, a card, or a 3D object that can be turned. Where the
// browser's own cursor says more (a text field, an editor, a frame, a modal in the top layer), it
// comes back. app/globals.css draws both, and hides the native cursor while `data-cursor` is on.

type CursorState = "plain" | "button" | "card" | "object" | "native";

// In order: the first selector an element sits in names the state.
const STATES: readonly (readonly [CursorState, string])[] = [
  ["native", "input, textarea, select, iframe, dialog, [contenteditable='true'], .cm-editor"],
  ["button", "button, summary, label, [role='button'], .clay-key"],
  ["card", ".tile-rise"],
  ["button", "a"],
  ["object", "canvas, [data-cursor-object]"],
];

// How far a clay key leans toward the pointer, in CSS pixels.
const PULL = 6;

function stateOf(target: Element): CursorState {
  // A card that is a link as a whole stretches its link over itself, so the card comes first.
  if (target.closest(".tile-rise") && !target.closest("button")) return "card";

  return STATES.find(([, selector]) => target.closest(selector))?.[0] ?? "plain";
}

function node(className: string): HTMLElement {
  const element = document.createElement("div");
  element.className = className;
  element.setAttribute("aria-hidden", "true");
  document.body.append(element);

  return element;
}

export function startPointerEffects(): () => void {
  const root = document.documentElement;
  const dot = node("cursor-dot");
  const ring = node("cursor-ring");
  const at = { x: 0, y: 0 };
  const trail = { x: 0, y: 0 };
  let frame = 0;
  let pulled: HTMLElement | null = null;

  const place = (element: HTMLElement, x: number, y: number) => {
    element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
  // The ring closes a quarter of its distance each frame, and the loop stops once it has arrived.
  const follow = () => {
    trail.x += (at.x - trail.x) * 0.25;
    trail.y += (at.y - trail.y) * 0.25;
    place(ring, trail.x, trail.y);
    const isThere = Math.abs(at.x - trail.x) < 0.2 && Math.abs(at.y - trail.y) < 0.2;
    frame = isThere ? 0 : requestAnimationFrame(follow);
  };
  const release = () => {
    pulled?.style.removeProperty("--mx");
    pulled?.style.removeProperty("--my");
    pulled = null;
  };
  const pull = (target: Element) => {
    const key = target.closest<HTMLElement>(".clay-key");
    if (key !== pulled) release();
    if (!key) return;
    pulled = key;
    const box = key.getBoundingClientRect();
    const toward = (pointer: number, start: number, size: number) =>
      `${(((pointer - start) / size - 0.5) * 2 * PULL).toFixed(1)}px`;
    key.style.setProperty("--mx", toward(at.x, box.left, box.width));
    key.style.setProperty("--my", toward(at.y, box.top, box.height));
  };
  const hide = () => {
    delete root.dataset.cursor;
    release();
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) {
      hide();

      return;
    }
    const isArriving = root.dataset.cursor === undefined;
    at.x = event.clientX;
    at.y = event.clientY;
    if (isArriving) Object.assign(trail, at);
    const state = stateOf(event.target);
    root.dataset.cursor = state === "native" ? "native" : "on";
    ring.dataset.state = state;
    dot.dataset.state = state;
    place(dot, at.x, at.y);
    pull(event.target);
    if (!frame) frame = requestAnimationFrame(follow);
  };
  const leave = (event: PointerEvent) => {
    if (event.relatedTarget === null) hide();
  };

  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerout", leave, { passive: true });

  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerout", leave);
    cancelAnimationFrame(frame);
    hide();
    dot.remove();
    ring.remove();
  };
}
