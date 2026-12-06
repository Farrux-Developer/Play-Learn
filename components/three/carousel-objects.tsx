"use client";

// The four objects of the hero's carousel, one per direction, built from code: a browser window
// with live tags for the web, a neural network for AI, a rack of servers for the backend, and a
// gamepad under a crystal for game development. Low-poly shapes, glass and glowing parts. Glowing
// parts are `glowMaterial`s: the island they stand on sets how brightly they shine.
import { useFrame } from "@react-three/fiber";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  type Group,
  type Material,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Mesh,
} from "three";
import type { DirectionId } from "@/lib/content";
import { neutrals, palette } from "@/lib/design-tokens";
import type { CarouselDriver } from "@/lib/hero/driver";

// What a glowing material keeps so that its island can set its brightness each frame: its own
// colour, how strongly it glows at full strength, and a pulse (0 to 1) its object may change.
export type GlowData = { glowColor: Color; strength: number; pulse: number };

export function isGlowData(value: unknown): value is GlowData {
  return typeof value === "object" && value !== null && "glowColor" in value;
}

// A colour brighter than white where `strength` is above 1, which the bloom picks up.
function glowMaterial(color: string, strength: number): MeshBasicMaterial {
  const material = new MeshBasicMaterial({ color, toneMapped: false });
  const data: GlowData = { glowColor: new Color(color), strength, pulse: 1 };
  material.userData = data;
  material.color.copy(data.glowColor).multiplyScalar(strength);

  return material;
}

function glassMaterial(color: string): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.38,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    flatShading: true,
    side: DoubleSide,
    depthWrite: false,
  });
}

function solidMaterial(color: string, metalness = 0.25): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness: 0.55, metalness, flatShading: true });
}

function mixHex(from: string, to: string, amount: number): string {
  return `#${new Color(from).lerp(new Color(to), amount).getHexString()}`;
}

// Materials made once for an object, and freed with it.
function useMaterials<T extends Record<string, Material> | Material[]>(make: () => T): T {
  // `make` is the object's own recipe; it never changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const materials = useMemo(() => make(), []);

  useEffect(
    () => () => {
      for (const material of Object.values(materials)) material.dispose();
    },
    [materials],
  );

  return materials;
}

// The fractional part, for things that repeat.
const fract = (value: number) => value - Math.floor(value);

// A steady pseudo-random number from 0 to 1 for a whole number: the same on every frame.
function hash(value: number): number {
  return fract(Math.sin(value * 12.9898) * 43758.5453);
}

type ObjectProps = { driver: CarouselDriver; color: string };

// `</>` drawn with bars, about 0.5 wide.
function TagGlyph({ material }: { material: Material }) {
  const bar = <boxGeometry args={[0.035, 0.15, 0.035]} />;

  return (
    <group>
      <mesh material={material} position={[-0.2, 0.035, 0]} rotation-z={-0.75}>
        {bar}
      </mesh>
      <mesh material={material} position={[-0.2, -0.035, 0]} rotation-z={0.75}>
        {bar}
      </mesh>
      <mesh material={material} rotation-z={-0.4} scale-y={1.6}>
        {bar}
      </mesh>
      <mesh material={material} position={[0.2, 0.035, 0]} rotation-z={0.75}>
        {bar}
      </mesh>
      <mesh material={material} position={[0.2, -0.035, 0]} rotation-z={-0.75}>
        {bar}
      </mesh>
    </group>
  );
}

// A floating browser window: a glass pane under a title bar with three lights, lines of a page
// that keep writing themselves, and tags that pop out in front of it.
function BrowserWindow({ driver, color }: ObjectProps) {
  const materials = useMaterials(() => ({
    glass: glassMaterial(color),
    bar: solidMaterial(mixHex(color, neutrals.background, 0.55)),
    red: glowMaterial(palette.destructive, 1.6),
    amber: glowMaterial(palette.warning, 1.6),
    green: glowMaterial(palette.success, 1.6),
    line: glowMaterial(mixHex(color, neutrals.foreground, 0.55), 1.1),
    tag: glowMaterial(mixHex(color, neutrals.foreground, 0.35), 2.4),
  }));
  const lineRefs = useRef<(Mesh | null)[]>([]);
  const tagRefs = useRef<(Group | null)[]>([]);
  const lines = [0.95, 0.6, 0.8, 0.45];
  const tags = [
    { x: -0.95, y: 1.45, z: 0.35 },
    { x: 0.95, y: 1.15, z: 0.4 },
    { x: 0.1, y: 1.85, z: 0.3 },
  ];

  useFrame(() => {
    const seconds = driver.seconds;
    lineRefs.current.forEach((line, index) => {
      if (!line) return;
      // Each line writes itself from the left, then starts again.
      const written = Math.min(1, fract(seconds * 0.35 + index * 0.27) * 1.6);
      line.scale.x = Math.max(0.02, written) * (lines[index] ?? 1);
      line.position.x = -0.62 + (line.scale.x * 1) / 2;
    });
    tagRefs.current.forEach((tag, index) => {
      if (!tag) return;
      const cycle = fract(seconds * 0.22 + index / 3);
      // A tag grows out of the page, floats for a while, and fades back into it.
      const size = Math.sin(Math.min(1, cycle * 1.25) * Math.PI);
      tag.scale.setScalar(0.15 + 0.85 * size);
      tag.position.y = (tags[index]?.y ?? 1) + cycle * 0.25;
      tag.rotation.y = Math.sin(seconds * 0.8 + index) * 0.4;
    });
  });

  return (
    <group position-y={0.15}>
      <mesh material={materials.glass} position-y={0.95}>
        <boxGeometry args={[1.7, 1.1, 0.06]} />
      </mesh>
      <mesh material={materials.bar} position-y={1.58}>
        <boxGeometry args={[1.7, 0.18, 0.1]} />
      </mesh>
      {[materials.red, materials.amber, materials.green].map((material, index) => (
        <mesh key={index} material={material} position={[-0.7 + index * 0.13, 1.58, 0.06]}>
          <icosahedronGeometry args={[0.045, 0]} />
        </mesh>
      ))}
      {lines.map((_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            lineRefs.current[index] = mesh;
          }}
          material={materials.line}
          position={[-0.2, 1.3 - index * 0.2, 0.05]}
        >
          <boxGeometry args={[1, 0.06, 0.02]} />
        </mesh>
      ))}
      {tags.map(({ x, y, z }, index) => (
        <group
          key={index}
          ref={(group) => {
            tagRefs.current[index] = group;
          }}
          position={[x, y, z]}
        >
          <TagGlyph material={materials.tag} />
        </group>
      ))}
    </group>
  );
}

// The neural network's nodes in three layers, and every link between neighbouring layers.
const layers = [3, 4, 3];
const nodes = layers.flatMap((count, layer) =>
  Array.from({ length: count }, (_, index) => ({
    layer,
    position: [
      (layer - 1) * 0.75,
      0.45 + (index + 0.5) * (1.3 / count),
      (index % 2 === 0 ? 1 : -1) * 0.12 * (layer === 1 ? 1 : -1),
    ] as [number, number, number],
  })),
);
const links = nodes.flatMap((from, fromIndex) =>
  nodes.flatMap((to, toIndex) => (to.layer === from.layer + 1 ? [[fromIndex, toIndex]] : [])),
);
const PULSES = 7;

// A neural network: glowing nodes in three layers, their links, and signals running along them.
function NeuralNetwork({ driver, color }: ObjectProps) {
  const materials = useMaterials(() => ({
    node: glowMaterial(mixHex(color, neutrals.foreground, 0.25), 1.8),
    link: new MeshBasicMaterial({
      color: mixHex(color, neutrals.foreground, 0.3),
      transparent: true,
      opacity: 0.45,
    }),
    pulse: glowMaterial(mixHex(color, neutrals.foreground, 0.6), 3),
    shell: glassMaterial(color),
  }));
  const linkGeometry = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new Float32BufferAttribute(
        links.flatMap(([from, to]) => [
          ...(nodes[from]?.position ?? [0, 0, 0]),
          ...(nodes[to]?.position ?? [0, 0, 0]),
        ]),
        3,
      ),
    );

    return geometry;
  }, []);
  const groupRef = useRef<Group>(null);
  const pulseRefs = useRef<(Mesh | null)[]>([]);
  const nodeRefs = useRef<(Mesh | null)[]>([]);

  useEffect(
    () => () => {
      linkGeometry.dispose();
    },
    [linkGeometry],
  );

  useFrame(() => {
    const seconds = driver.seconds;
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(seconds * 0.3) * 0.5;
    pulseRefs.current.forEach((pulse, index) => {
      if (!pulse) return;
      const travel = seconds * 0.9 + index * 0.37;
      const link = links.at(Math.floor(hash(Math.floor(travel) + index * 31) * links.length));
      const from = nodes.at(link?.[0] ?? 0)?.position ?? [0, 0, 0];
      const to = nodes.at(link?.[1] ?? 0)?.position ?? [0, 0, 0];
      const along = fract(travel);
      pulse.position.set(
        from[0] + (to[0] - from[0]) * along,
        from[1] + (to[1] - from[1]) * along,
        from[2] + (to[2] - from[2]) * along,
      );
    });
    nodeRefs.current.forEach((node, index) => {
      if (node) node.scale.setScalar(1 + Math.sin(seconds * 2 + index * 1.7) * 0.15);
    });
  });

  return (
    <group ref={groupRef} position-y={0.1}>
      <lineSegments geometry={linkGeometry} material={materials.link} />
      {nodes.map(({ position }, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            nodeRefs.current[index] = mesh;
          }}
          material={materials.node}
          position={position}
        >
          <icosahedronGeometry args={[0.1, 0]} />
        </mesh>
      ))}
      {Array.from({ length: PULSES }, (_, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            pulseRefs.current[index] = mesh;
          }}
          material={materials.pulse}
        >
          <icosahedronGeometry args={[0.04, 0]} />
        </mesh>
      ))}
      <mesh material={materials.shell} position-y={1.1} scale={[0.95, 0.85, 0.6]}>
        <icosahedronGeometry args={[0.95, 0]} />
      </mesh>
    </group>
  );
}

const UNITS = 3;
const LEDS = 4;

// A rack of three servers in dark glass, their status lights blinking at their own paces, under
// a ring of light that turns like a disk.
function ServerRack({ driver, color }: ObjectProps) {
  const materials = useMaterials(() => ({
    case: new MeshPhysicalMaterial({
      color: mixHex(color, neutrals.background, 0.6),
      roughness: 0.3,
      metalness: 0.4,
      clearcoat: 1,
      flatShading: true,
    }),
    face: glassMaterial(color),
    vent: solidMaterial(neutrals.background, 0),
    ring: glowMaterial(mixHex(color, neutrals.foreground, 0.2), 1.8),
  }));
  const leds = useMaterials(() =>
    Array.from({ length: UNITS * LEDS }, (_, index) =>
      glowMaterial(index % LEDS === 0 ? palette.warning : color, 2.6),
    ),
  );
  const ringRef = useRef<Mesh>(null);

  useFrame(() => {
    const seconds = driver.seconds;
    leds.forEach((material, index) => {
      const data: unknown = material.userData;
      if (!isGlowData(data)) return;
      // Each light flickers at its own pace, on most of the time.
      const pace = 1.5 + hash(index) * 4;
      data.pulse = hash(Math.floor(seconds * pace) * 7 + index) > 0.3 ? 1 : 0.12;
    });
    if (ringRef.current) ringRef.current.rotation.z = seconds * 0.8;
  });

  return (
    <group position-y={0.05}>
      {Array.from({ length: UNITS }, (_, unit) => {
        const y = 0.22 + unit * 0.38;

        return (
          <group key={unit} position-y={y}>
            <mesh material={materials.case}>
              <boxGeometry args={[1.25, 0.32, 0.8]} />
            </mesh>
            <mesh material={materials.face} position-z={0.41}>
              <boxGeometry args={[1.18, 0.26, 0.02]} />
            </mesh>
            {Array.from({ length: LEDS }, (_, led) => (
              <mesh
                key={led}
                material={leds[unit * LEDS + led]}
                position={[-0.48 + led * 0.11, 0, 0.43]}
              >
                <boxGeometry args={[0.06, 0.05, 0.02]} />
              </mesh>
            ))}
            {[0, 1, 2].map((vent) => (
              <mesh
                key={vent}
                material={materials.vent}
                position={[0.3, -0.07 + vent * 0.07, 0.43]}
              >
                <boxGeometry args={[0.45, 0.025, 0.02]} />
              </mesh>
            ))}
          </group>
        );
      })}
      <mesh ref={ringRef} material={materials.ring} position-y={1.55} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.42, 0.03, 4, 24, Math.PI * 1.5]} />
      </mesh>
    </group>
  );
}

// A gamepad, tilted to show its buttons, under a turning crystal with a light inside.
function GamepadCrystal({ driver, color }: ObjectProps) {
  const materials = useMaterials(() => ({
    body: solidMaterial(mixHex(color, neutrals.background, 0.35), 0.15),
    grip: solidMaterial(mixHex(color, neutrals.background, 0.5), 0.15),
    pad: solidMaterial(neutrals.background, 0.3),
    a: glowMaterial(palette.success, 2),
    b: glowMaterial(palette.destructive, 2),
    x: glowMaterial(palette.primary, 2),
    y: glowMaterial(palette.warning, 2),
    crystal: glassMaterial(mixHex(color, neutrals.foreground, 0.2)),
    core: glowMaterial(mixHex(color, neutrals.foreground, 0.4), 2.8),
  }));
  const crystalRef = useRef<Group>(null);

  useFrame(() => {
    const seconds = driver.seconds;
    const crystal = crystalRef.current;
    if (crystal) {
      crystal.rotation.y = seconds * 0.9;
      crystal.position.y = 1.5 + Math.sin(seconds * 1.3) * 0.08;
    }
  });

  const buttons: { material: Material; position: [number, number] }[] = [
    { material: materials.a, position: [0.42, 0.1] },
    { material: materials.b, position: [0.54, -0.02] },
    { material: materials.x, position: [0.3, -0.02] },
    { material: materials.y, position: [0.42, -0.14] },
  ];

  return (
    <group>
      <group position-y={0.45} rotation-x={0.55}>
        <mesh material={materials.body} rotation-z={Math.PI / 2} scale-z={0.7}>
          <capsuleGeometry args={[0.28, 0.75, 2, 8]} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            material={materials.grip}
            position={[side * 0.55, -0.05, 0.2]}
            rotation={[0.9, 0, side * 0.35]}
          >
            <capsuleGeometry args={[0.17, 0.35, 2, 6]} />
          </mesh>
        ))}
        <group position={[-0.42, 0.2, 0]} rotation-x={-Math.PI / 2}>
          <mesh material={materials.pad} position-z={0}>
            <boxGeometry args={[0.28, 0.08, 0.06]} />
          </mesh>
          <mesh material={materials.pad}>
            <boxGeometry args={[0.08, 0.28, 0.06]} />
          </mesh>
        </group>
        {buttons.map(({ material, position: [x, z] }, index) => (
          <mesh key={index} material={material} position={[x, 0.2, z]}>
            <cylinderGeometry args={[0.045, 0.045, 0.06, 8]} />
          </mesh>
        ))}
        {[-0.15, 0.15].map((x) => (
          <mesh key={x} material={materials.pad} position={[x, 0.22, 0.1]}>
            <cylinderGeometry args={[0.06, 0.07, 0.08, 8]} />
          </mesh>
        ))}
      </group>
      <group ref={crystalRef} position-y={1.5}>
        <mesh material={materials.crystal} scale-y={1.4}>
          <octahedronGeometry args={[0.34, 0]} />
        </mesh>
        <mesh material={materials.core} scale-y={1.4}>
          <octahedronGeometry args={[0.14, 0]} />
        </mesh>
      </group>
    </group>
  );
}

const objects: Record<DirectionId, (props: ObjectProps) => ReactNode> = {
  web: BrowserWindow,
  ai: NeuralNetwork,
  backend: ServerRack,
  "game-dev": GamepadCrystal,
};

export function CarouselObject({ id, ...props }: ObjectProps & { id: DirectionId }) {
  const Object3D = objects[id];

  return <Object3D {...props} />;
}
