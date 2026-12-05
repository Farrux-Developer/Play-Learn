"use client";

import { useEffect } from "react";

// Temporary, never to be merged: keeps the main thread busy for 1.5 s after hydration, to show
// that the Lighthouse gate fails a slow page.
export function GateCheck() {
  useEffect(() => {
    const end = performance.now() + 1500;
    while (performance.now() < end) {
      // Busy on purpose.
    }
  }, []);

  return null;
}
