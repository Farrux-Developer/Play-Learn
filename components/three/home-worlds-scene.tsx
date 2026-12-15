"use client";

import { Sparkles, Stars } from "@react-three/drei";
import { IslandsScene, type IslandsSceneProps } from "@/components/three/islands-scene";
import { islandColors } from "@/lib/design-tokens";

// Dust in each world's colour drifting round its island, and a field of faint stars behind the
// four: the detail around the landmarks. The landmarks themselves are the hero's own
// (lib/landmarks/), each with its moving parts: the dome's lanterns, the observatory's node tree,
// the caravanserai's crates, the workshop's wheel and its sprite.
const dust = [
  { color: islandColors.web.top, position: [-2.26, 5.6, -1.35] },
  { color: islandColors.ai.top, position: [2.26, 5.6, -1.35] },
  { color: islandColors.backend.top, position: [-2.21, 0.9, 1.35] },
  { color: islandColors["game-dev"].top, position: [2.21, 0.9, 1.35] },
] as const;

// The home page's scene: the four islands in their 2×2 grid, turning on the gilt ring, with the
// dust and the stars. Everything else (the camera, the light, the deferral, the fallback) is the
// islands scene's.
export function HomeWorldsScene(
  props: Omit<IslandsSceneProps, "arrangement" | "children" | "withGround">,
) {
  return (
    <IslandsScene {...props} arrangement="grid" withGround={false}>
      <Stars radius={60} depth={30} count={900} factor={3} saturation={0} fade speed={0.4} />
      {dust.map(({ color, position }) => (
        <Sparkles
          key={color}
          color={color}
          position={[...position]}
          count={26}
          scale={[3.4, 3.2, 3.4]}
          size={3.2}
          speed={0.35}
          opacity={0.85}
        />
      ))}
    </IslandsScene>
  );
}
