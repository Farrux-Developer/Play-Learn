"use client";

import dynamic from "next/dynamic";

// Three.js and the home page's scene live in chunks of their own, fetched when the scene starts.
export const LazyHomeWorldsScene = dynamic(
  () => import("@/components/three/home-worlds-scene").then((mod) => mod.HomeWorldsScene),
  { ssr: false },
);
