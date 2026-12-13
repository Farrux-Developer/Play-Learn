"use client";

import { type RefObject, useRef } from "react";
import type { DirectionalLight, HemisphereLight } from "three";
import { useLook } from "@/components/three/atmosphere";
import { heroLights } from "@/lib/hero/view";

function lightUp(hemisphere: HemisphereLight | null, key: DirectionalLight | null, day: number) {
  const lights = heroLights(day);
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

// A hemisphere light and one key light, following the Koshin looks. No real-time shadows: the
// soft discs under the islands are their shadows.
export function HeroLights({ dayRef }: { dayRef: RefObject<number> }) {
  const hemisphereRef = useRef<HemisphereLight>(null);
  const keyRef = useRef<DirectionalLight>(null);

  useLook(dayRef, (_, day) => {
    lightUp(hemisphereRef.current, keyRef.current, day);
  });

  return (
    <>
      <hemisphereLight ref={hemisphereRef} intensity={1} />
      <directionalLight ref={keyRef} intensity={1} />
    </>
  );
}
