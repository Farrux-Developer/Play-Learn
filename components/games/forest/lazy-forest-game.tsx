"use client";

import dynamic from "next/dynamic";

// Neuro-Forest as a chunk of its own: every island's page is one route, so a plain import would
// hand the forest to the other islands' pages as well. The server still renders it.
export const LazyForestGame = dynamic(() =>
  import("@/components/games/forest/forest-game").then((mod) => mod.ForestGame),
);
