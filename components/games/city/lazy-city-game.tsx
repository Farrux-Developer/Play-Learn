"use client";

import dynamic from "next/dynamic";

// Coder City as a chunk of its own. Every island's page is one route, so a plain import would hand
// the city to the other islands' pages as well; this way only the Web island's page downloads it.
// The server still renders it, so the page arrives with the game's first look.
export const LazyCityGame = dynamic(() =>
  import("@/components/games/city/city-game").then((mod) => mod.CityGame),
);
