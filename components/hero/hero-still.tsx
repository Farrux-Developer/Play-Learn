"use client";

import { stillMarkup } from "#hero-still";
import { useEffect, useRef, useState } from "react";
import { STILL_PATH } from "@/lib/hero/still-path";

let fetched: Promise<string> | undefined;

// The picture on its own, for a visit that came to the home page by a link inside the site.
function fetchStill(): Promise<string> {
  fetched ??= fetch(STILL_PATH)
    .then((response) => {
      if (!response.ok) throw new Error(`The still answered ${String(response.status)}`);

      return response.text();
    })
    .catch((error: unknown) => {
      // The next visit to the page asks again.
      fetched = undefined;
      throw error;
    });

  return fetched;
}

// The hero's flat picture (lib/hero/still-markup.ts). Every visitor sees it first; without WebGL 2,
// under reduced motion, after a lost context or a failed chunk, it is all there is.
//
// It is most of the home page's weight, and a Server Component's markup travels twice: as HTML, and
// as data for React. So it is written here, on the server only, and React keeps the HTML it finds
// (`suppressHydrationWarning`). Where there is none, after a link inside the site, it is fetched.
export function HeroStill() {
  const ref = useRef<HTMLDivElement>(null);
  const [markup, setMarkup] = useState(stillMarkup);

  useEffect(() => {
    if (ref.current?.firstChild) return;
    let isCurrent = true;
    fetchStill().then(
      (still) => {
        if (isCurrent) setMarkup(still);
      },
      (error: unknown) => {
        // The names, the buttons and the scene do without it.
        console.error(error);
      },
    );

    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <div
      ref={ref}
      className="absolute inset-0"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
