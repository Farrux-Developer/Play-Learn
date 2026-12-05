"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ComponentRef, useMemo, useRef } from "react";
import { Color } from "three";
import type { DirectionId } from "@/lib/content";
import { islandLayouts, PATH_STROKE } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { pathPoints, pathStroke } from "@/lib/hero/paths";

// World units per second that the dashes travel along a path.
const FLOW_SPEED = 0.25;

type GlowPathProps = {
  from: DirectionId;
  to: DirectionId;
  // The stage's width in pixels, which the strokes scale with.
  stageWidth: number;
};

// A path of light between two islands: a wide faint stroke for the glow, and flowing dashes on
// top, both shading from one island's color to the other's.
export function GlowPath({ from, to, stageWidth }: GlowPathProps) {
  const stroke = pathStroke(stageWidth);
  const dashesRef = useRef<ComponentRef<typeof Line>>(null);
  const points = useMemo(() => pathPoints(from, to), [from, to]);
  const colors = useMemo(() => {
    const start = new Color(islandLayouts[from].color);
    const end = new Color(islandLayouts[to].color);

    return points.map((_, index) => start.clone().lerp(end, index / (points.length - 1)));
  }, [from, to, points]);

  useFrame((_, delta) => {
    const material = dashesRef.current?.material;
    if (material) material.dashOffset -= Math.min(delta, MAX_FRAME_SECONDS) * FLOW_SPEED;
  });

  // drei's Line builds its geometry and material from these props, and disposes of both.
  return (
    <>
      <Line
        points={points}
        vertexColors={colors}
        lineWidth={stroke.glow}
        transparent
        opacity={PATH_STROKE.glowOpacity}
        depthWrite={false}
      />
      <Line
        ref={dashesRef}
        points={points}
        vertexColors={colors}
        lineWidth={stroke.line}
        dashed
        dashSize={0.14}
        gapSize={0.09}
      />
    </>
  );
}
