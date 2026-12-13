"use client";

import { type RefObject, useRef } from "react";
import type { DirectionalLight, HemisphereLight } from "three";
import { useDaylight } from "@/components/three/atmosphere";
import { heroLights } from "@/lib/hero/view";

function lightUp(
  hemisphere: HemisphereLight | null,
  key: DirectionalLight | null,
  lights: ReturnType<typeof heroLights>,
) {
  // Intensity 1: the colours already carry it, in linear light.
  if (hemisphere) {
    hemisphere.color.setRGB(...lights.sky);
    hemisphere.groundColor.setRGB(...lights.ground);
  }
  if (key) {
    key.color.setRGB(...lights.key);
    key.position.set(...lights.from);
  }
}

// A hemisphere light and one key light, following the theme and the visitor's hour. No real-time shadows: the
// soft discs under the islands are their shadows.
export function HeroLights({ dayRef }: { dayRef: RefObject<number> }) {
  const hemisphereRef = useRef<HemisphereLight>(null);
  const keyRef = useRef<DirectionalLight>(null);

  useDaylight(dayRef, (_, day, light) => {
    lightUp(hemisphereRef.current, keyRef.current, heroLights(day, light));
  });

  return (
    <>
      <hemisphereLight ref={hemisphereRef} intensity={1} />
      <directionalLight ref={keyRef} intensity={1} />
    </>
  );
}
