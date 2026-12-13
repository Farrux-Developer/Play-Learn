"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { whenSceneMayStart } from "@/lib/scene-start";

const GuideRobot = dynamic(() => import("@/components/guide/guide-robot"), { ssr: false });
const Secrets = dynamic(() => import("@/components/guide/secrets"), { ssr: false });

// The guide arrives when a 3D scene would: with the visitor's first move, or some seconds after the
// page has loaded, so that a page that loads pays nothing for it.
export function LazyGuide() {
  const [isWanted, setWanted] = useState(false);

  useEffect(
    () =>
      whenSceneMayStart(window, () => {
        setWanted(true);
      }),
    [],
  );

  return isWanted ? (
    <>
      <GuideRobot />
      <Secrets />
    </>
  ) : null;
}
