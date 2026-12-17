"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { usePathname } from "@/i18n/navigation";
import { auroraPath } from "@/lib/aurora/feature";
import { whenSceneMayStart } from "@/lib/scene-start";

const GuideRobot = dynamic(() => import("@/components/guide/guide-robot"), { ssr: false });
const Secrets = dynamic(() => import("@/components/guide/secrets"), { ssr: false });

// The guide arrives when a 3D scene would: with the visitor's first move, or some seconds after the
// page has loaded, so that a page that loads pays nothing for it. If its scripts never arrive, the
// page goes on without it.
export function LazyGuide() {
  const path = usePathname();
  const [isWanted, setWanted] = useState(false);

  useEffect(
    () =>
      whenSceneMayStart(window, () => {
        setWanted(true);
      }),
    [],
  );

  const setUnwanted = () => {
    setWanted(false);
  };

  return isWanted ? (
    <SceneErrorBoundary onError={setUnwanted}>
      {path !== auroraPath && <GuideRobot />}
      <Secrets />
    </SceneErrorBoundary>
  ) : null;
}
