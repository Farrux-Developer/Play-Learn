import { type RefObject, useEffect, useState } from "react";

// Whether the element inside `ref` has come within `margin` of the viewport. Once it has, it stays
// true: what it gates is mounted the first time it is needed, then kept.
export function useNearViewport(ref: RefObject<Element | null>, margin = "200px"): boolean {
  const [isNear, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || isNear) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: margin },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [ref, margin, isNear]);

  return isNear;
}
