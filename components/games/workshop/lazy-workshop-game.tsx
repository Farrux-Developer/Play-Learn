"use client";

import dynamic from "next/dynamic";

// World Workshop as a chunk of its own: every island's page is one route, so a plain import would
// hand the workshop to the other islands' pages as well. The server still renders it.
export const LazyWorkshopGame = dynamic(() =>
  import("@/components/games/workshop/workshop-game").then((mod) => mod.WorkshopGame),
);
