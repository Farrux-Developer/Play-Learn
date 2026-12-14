"use client";

import { useEffect, useRef } from "react";

// The marquee's second copy of its items, made in the browser from the first: sixty chips sent
// twice were 120 elements more to style and lay out, and a second copy in the page's payload. It
// is decoration (hidden from screen readers, inert), and once it is there the strip may move
// (`data-ready`); without scripts the strip stands still and scrolls by hand.
export function MarqueeCopy() {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const copy = ref.current;
    const source = copy?.previousElementSibling;
    if (!copy || !source) return;
    copy.replaceChildren(...Array.from(source.children, (item) => item.cloneNode(true)));
    copy.closest(".marquee")?.setAttribute("data-ready", "");
  }, []);

  return (
    <ul ref={ref} aria-hidden="true" inert className="flex shrink-0 gap-3 motion-reduce:hidden" />
  );
}
