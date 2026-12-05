import { type RefObject, useEffect } from "react";

// Marks the frame inside `ref` with `data-focused` while focus is inside it, so that it can show a
// focus indicator. No selector matches a frame that holds focus, and no event reaches it: the page
// only sees its own window lose focus, with the frame as its active element, and get it back.
export function useFrameFocus(ref: RefObject<HTMLIFrameElement | null>): void {
  useEffect(() => {
    let timer: number | undefined;

    const mark = () => {
      const active = document.activeElement;
      ref.current?.toggleAttribute("data-focused", active === ref.current);
      // Focus can also pass from one frame to another, which the page does not hear about at all:
      // while it is in a frame, look again now and then.
      if (active instanceof HTMLIFrameElement) {
        timer ??= window.setInterval(mark, 250);
      } else {
        window.clearInterval(timer);
        timer = undefined;
      }
    };
    window.addEventListener("blur", mark);
    window.addEventListener("focus", mark);

    return () => {
      window.removeEventListener("blur", mark);
      window.removeEventListener("focus", mark);
      window.clearInterval(timer);
    };
  }, [ref]);
}
