"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  type InstancedMesh,
  LinearFilter,
  type Mesh,
  Object3D,
  PlaneGeometry,
  RGBAFormat,
  SRGBColorSpace,
} from "three";
import { assign } from "@/components/three/code-islands/mutate";
import type { SceneProps } from "@/components/games/mission/scene-box";
import { GroundIsland, Landmark } from "@/components/three/kit/diorama";
import { GameStage } from "@/components/three/kit/game-stage";
import { Instances, type Item, useModel } from "@/components/three/kit/instances";
import { useLantern } from "@/components/three/kit/lantern";
import { useToon } from "@/components/three/kit/toon";
import { islandColors } from "@/lib/design-tokens";
import { FLOCK_SIZE, type Release } from "@/lib/games/forest/flock";
import {
  berryBall,
  creature,
  dot,
  firTree,
  flag,
  gardenFrame,
  hollow,
  mushroom,
  ringPlanting,
  roundDish,
  roundTree,
  scroll,
  slate,
  squareDish,
  totem,
} from "@/lib/games/forest/models";
import {
  FLOOR,
  type FloorScene,
  type ForestScene as Scene,
  type Opinion,
  type SeenBerry,
  type Spot3,
  berryColour,
  floorColour,
  forestFraming,
  nestColours,
  opinionGrid,
  reliefPeak,
  skyAt,
  skyFraming,
  spotCount,
} from "@/lib/games/forest/scene";
import { RELIEF } from "@/lib/games/forest/regression";
import { mulberry32 } from "@/lib/random";

// Neuro-Forest in 3D: the clay island with its wood and the Oracle Tree behind, and on it what the
// mission is about (lib/games/forest/scene.ts): the berries' floor, which takes the colour of the
// creatures' opinion while they learn; the fireflies' slate; the valley of errors; the Tree itself
// among its hollows. Everything that moves is one mesh per kind. Decoration: the page says in words
// what happens, and a mission never depends on it.

const LEAVES = ["#5c9c70", "#7bb069", "#3f8a72", "#93b85c"] as const;
const CAPS = ["#e58870", "#e8b458", "#d8785f"] as const;
const FUR = ["#f4d9a8", "#f2c59a", "#d9c7ee", "#bfe0d4"] as const;
const EDIBLE = "#8fc07f";
const POISONOUS = "#b9788f";

// Seconds the creatures take to learn, on screen, before they set out.
const LEARNING = 2.4;
// Steps of the flock's walk per second.
const PACE = 62;
const FLOOR_Y = 0.12;

const seconds = () => performance.now() / 1000;

function Wood({ isOpen }: { isOpen: boolean }) {
  const leaf = useToon({ vertexColors: true });
  const round = useModel(roundTree);
  const fir = useModel(firTree);
  const cap = useModel(mushroom);
  const [rounds, firs, caps] = useMemo(() => {
    const random = mulberry32(12);
    const gap = isOpen ? 2.1 : 1.6;
    const trees = ringPlanting(34, random, { near: 4.9, far: 6.2, gap });
    const toItem = (tones: readonly string[]) => (tree: (typeof trees)[number]) => ({
      at: [tree.x, 0, tree.z] as const,
      scale: tree.scale * 1.25,
      turn: [0, tree.turn, 0] as const,
      colour: tones[Math.floor(tree.tone * tones.length)],
    });

    return [
      trees.filter((_, index) => index % 3 !== 0).map(toItem(LEAVES)),
      trees.filter((_, index) => index % 3 === 0).map(toItem(LEAVES.slice(0, 3))),
      ringPlanting(16, random, { near: 4.4, far: 5.5, gap: 0.5 }).map(toItem(CAPS)),
    ];
  }, [isOpen]);

  return (
    <>
      <Instances geometry={round} material={leaf} items={rounds} ease={5} castShadow />
      <Instances geometry={fir} material={leaf} items={firs} ease={5} castShadow />
      <Instances geometry={cap} material={leaf} items={caps} ease={5} castShadow />
    </>
  );
}

// Lanterns that drift over the wood: the forest's own fireflies.
function Drift({ count }: { count: number }) {
  const bulb = useModel(dot);
  const light = useLantern();
  const items = useMemo<Item[]>(() => {
    const random = mulberry32(77);

    return Array.from({ length: count }, () => {
      const angle = random() * Math.PI * 2;
      const reach = 3.8 + random() * 2.8;

      return {
        at: [Math.sin(angle) * reach, 1.1 + random() * 1.5, Math.cos(angle) * reach] as const,
        scale: 0.035 + random() * 0.03,
      };
    });
  }, [count]);

  return (
    <Instances
      geometry={bulb}
      material={light}
      items={items}
      bob={(index, at) => Math.sin(at * 0.9 + index * 1.7) * 0.22}
    />
  );
}

const MAP_SIZE = 40;

function paintGrid(opinion: Opinion | undefined): Float32Array {
  return Float32Array.from(
    opinionGrid(opinion, MAP_SIZE).flatMap((value) => [...floorColour(value), 255]),
  );
}

// Moves every channel a share of the way to what is wanted, and says how far the farthest is left.
function stepPaint(pixels: Uint8Array, now: Float32Array, wanted: ArrayLike<number>, k: number) {
  let farthest = 0;
  for (let index = 0; index < pixels.length; index += 1) {
    const gap = wanted[index] - now[index];
    farthest = Math.max(farthest, Math.abs(gap));
    now[index] += gap * k;
    pixels[index] = Math.round(now[index]);
  }

  return farthest;
}

// The floor, painted with what the creatures think of each spot. While they learn it runs through
// the steps of the training; when the learner moves something by hand it follows at once.
function OpinionFloor({
  opinion,
  learning,
  onPick,
}: {
  opinion: Opinion | undefined;
  learning: readonly Opinion[];
  onPick?: (across: number, away: number) => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const material = useToon();
  const geometry = useMemo(() => new PlaneGeometry(FLOOR * 2, FLOOR * 2).rotateX(-Math.PI / 2), []);
  const texture = useMemo(() => {
    const map = new DataTexture(
      new Uint8Array(MAP_SIZE * MAP_SIZE * 4),
      MAP_SIZE,
      MAP_SIZE,
      RGBAFormat,
    );
    map.colorSpace = SRGBColorSpace;
    map.magFilter = LinearFilter;
    map.minFilter = LinearFilter;

    return map;
  }, []);
  const target = useMemo(() => paintGrid(opinion), [opinion]);
  const steps = useMemo(() => learning.map(paintGrid), [learning]);
  const state = useRef({ now: paintGrid(undefined), started: 0, isMoving: true });

  useEffect(() => {
    assign(material, { map: texture, needsUpdate: true });
  }, [material, texture]);

  useEffect(() => {
    state.current.started = seconds();
    state.current.isMoving = true;
    invalidate();
  }, [target, steps, invalidate]);

  useEffect(
    () => () => {
      geometry.dispose();
      texture.dispose();
    },
    [geometry, texture],
  );

  useFrame((_, delta) => {
    const paint = state.current;
    if (!paint.isMoving) return;
    const passed = seconds() - paint.started;
    const isLearning = steps.length > 1 && passed < LEARNING;
    const wanted = isLearning
      ? (steps[Math.min(steps.length - 1, Math.floor((passed / LEARNING) * steps.length))] ??
        target)
      : target;
    const k = 1 - Math.exp(-Math.min(delta, 0.05) * 10);
    const pixels = texture.image.data as Uint8Array;
    const gapLeft = stepPaint(pixels, paint.now, wanted, k);
    assign(texture, { needsUpdate: true });
    paint.isMoving = isLearning || gapLeft > 0.6;
    if (paint.isMoving) invalidate();
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      position-y={FLOOR_Y}
      receiveShadow
      onClick={
        onPick
          ? (event: ThreeEvent<MouseEvent>) => {
              if (event.delta > 6) return;
              event.stopPropagation();
              onPick(event.point.x / FLOOR, -event.point.z / FLOOR);
            }
          : undefined
      }
    />
  );
}

// Where a berry's white spots are, as directions from its middle: on the side the eye sees.
const SPOTS: readonly Spot3[] = [
  [0.1, 0.72, 0.68],
  [0.68, 0.5, 0.52],
  [-0.62, 0.56, 0.54],
  [0.42, 0.06, 0.9],
  [-0.4, 0.1, 0.91],
  [0.05, 0.97, 0.12],
];

// A few berries are drawn larger than a crowd of them, which would hide one another.
const berryRadius = ({ size }: SeenBerry, count: number) =>
  (0.165 + 0.05 * size) * (count <= 24 ? 1.6 : 1.12);

function Berries({
  berries,
  selected,
  onPick,
}: {
  berries: readonly SeenBerry[];
  selected: number | undefined;
  onPick?: (index: number) => void;
}) {
  const ballShape = useModel(berryBall);
  const spotShape = useModel(dot);
  const round = useModel(roundDish);
  const square = useModel(squareDish);
  const skin = useToon({ vertexColors: true });
  const radiusOf = (berry: SeenBerry) => berryRadius(berry, berries.length);
  const plate = berries.length <= 24 ? 1.45 : 1;
  const lifted = (berry: SeenBerry, index: number) =>
    FLOOR_Y +
    radiusOf(berry) +
    (berry.basket === 0 || berry.basket === 1 ? 0.06 : 0) +
    (index === selected ? 0.42 : 0);
  const chosen = selected === undefined ? undefined : berries.at(selected);

  const balls = berries.map((berry, index): Item => ({
    at: [berry.x, lifted(berry, index), berry.z],
    scale: radiusOf(berry) * (index === selected ? 1.25 : 1),
    colour: berryColour(berry.hue),
  }));
  const spots = berries.flatMap((berry, index) => {
    const radius = radiusOf(berry) * (index === selected ? 1.25 : 1);

    return SPOTS.slice(0, spotCount(berry.spots)).map(([x, y, z]): Item => ({
      at: [
        berry.x + x * radius * 0.94,
        lifted(berry, index) + y * radius * 0.94,
        berry.z + z * radius * 0.94,
      ],
      scale: radius * 0.2,
      colour: "#fff8ea",
    }));
  });
  const dish = (basket: 0 | 1) =>
    berries.map((berry): Item => ({
      at: [berry.x, FLOOR_Y, berry.z],
      // A berry in the other basket keeps its place in the list, with no dish of this kind.
      scale: berry.basket === basket ? plate : 0,
      colour: basket === 1 ? EDIBLE : POISONOUS,
    }));
  const moss = berries.map((berry): Item => ({
    at: [berry.x, FLOOR_Y + 0.005, berry.z],
    scale: berry.moss ? [1.25, 0.3, 1.25] : 0,
    colour: berry.moss === "red" ? "#d8785f" : "#6f9fc4",
  }));

  return (
    <>
      <Instances geometry={round} material={skin} items={dish(1)} capacity={120} receiveShadow />
      <Instances geometry={square} material={skin} items={dish(0)} capacity={120} receiveShadow />
      {/* The berry whose turn it is stands out: lifted off the glade, in a bright ring. */}
      {chosen && (
        <mesh position={[chosen.x, FLOOR_Y + 0.05, chosen.z]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.46, 0.62, 40]} />
          <meshBasicMaterial color="#fff8ea" />
        </mesh>
      )}
      {berries.some((berry) => berry.moss) && (
        <Instances geometry={round} material={skin} items={moss} capacity={120} />
      )}
      <Instances
        geometry={ballShape}
        material={skin}
        items={balls}
        capacity={120}
        castShadow
        onPick={onPick}
      />
      <Instances geometry={spotShape} material={skin} items={spots} capacity={720} />
    </>
  );
}

const TINT = { fed: "#bfe6a8", poisoned: "#a78bb5", avoided: "", missed: "" } as const;

// The flock: by its den while it waits, then each creature on its way through the new forest. One
// that ate a good berry jumps for joy; one that ate a bad one lies down, plum-coloured.
function Flock({ release, waits, home }: { release?: Release; waits: number; home: Spot3 }) {
  const shape = useModel(creature);
  const fur = useToon({ vertexColors: true });
  const ref = useRef<InstancedMesh>(null);
  const started = useRef(0);
  const tools = useMemo(() => ({ dummy: new Object3D(), colour: new Color() }), []);
  // Where each creature looks, in radians.
  const looks = useRef(new Float32Array(FLOCK_SIZE));

  useEffect(() => {
    started.current = seconds() + waits;
    looks.current.fill(0);
  }, [release, waits]);

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const { dummy, colour } = tools;
    const headings = looks.current;
    const now = seconds();
    const frames = release?.frames ?? [];
    const step = Math.max(0, (now - started.current) * PACE);
    const isWalking = frames.length > 1 && step > 0;
    const isOver = isWalking && step >= frames.length - 1;
    const at = Math.min(frames.length - 1, Math.floor(step));
    const here = frames.at(at);
    const there = frames.at(Math.min(frames.length - 1, at + 1));
    const share = Math.min(1, step - at);

    for (let index = 0; index < FLOCK_SIZE; index += 1) {
      // By the den: two rows, swaying a little out of step.
      let x = home[0] + ((index % 6) - 2.5) * 0.62 + (index > 5 ? 0.3 : 0);
      let z = home[2] + (index > 5 ? -0.5 : 0);
      let y = home[1];
      let tilt = 0;
      let wanted = 0;
      let squash = 1 + Math.sin(now * 2.4 + index) * 0.03;
      colour.set(FUR[index % FUR.length] ?? FUR[0]);
      const from = here?.at(index);
      const to = there?.at(index);
      if (isWalking && from && to) {
        const nextX = (from.x + (to.x - from.x) * share) * FLOOR;
        const nextZ = -(from.z + (to.z - from.z) * share) * FLOOR;
        const dx = (to.x - from.x) * FLOOR;
        const dz = -(to.z - from.z) * FLOOR;
        const speed = Math.hypot(dx, dz);
        x = nextX;
        z = nextZ;
        y = FLOOR_Y + Math.abs(Math.sin(now * 11 + index)) * Math.min(0.16, speed * 2.4);
        wanted = speed > 0.002 ? Math.atan2(dx, dz) : (headings[index] ?? 0);
        const outcome = release?.outcomes[index] ?? "missed";
        if (speed <= 0.002 || isOver) {
          if (TINT[outcome]) colour.set(TINT[outcome]);
          if (outcome === "fed") y = FLOOR_Y + Math.abs(Math.sin(now * 5 + index)) * 0.26;
          if (outcome === "poisoned") {
            tilt = Math.PI / 2.2;
            y = FLOOR_Y + 0.12;
            squash = 1;
          }
          if (isOver) wanted = 0.24;
        }
      }
      let turn = wanted - (headings[index] ?? 0);
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      headings[index] = (headings[index] ?? 0) + turn * (1 - Math.exp(-Math.min(delta, 0.05) * 9));
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, headings[index] ?? 0, tilt);
      dummy.scale.set(1.15, 1.15 * squash, 1.15);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, colour);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[shape, fur, FLOCK_SIZE]} frustumCulled={false} castShadow />
  );
}

function Totems({ scene }: { scene: FloorScene }) {
  const edible = useModel(() => totem(true));
  const poisonous = useModel(() => totem(false));
  const paint = useToon({ vertexColors: true });
  if (!scene.totems) return null;
  const at = ({ hue, spots }: { hue: number; spots: number }) =>
    [hue * FLOOR, FLOOR_Y, -spots * FLOOR] as const;

  return (
    <>
      <Instances
        geometry={edible}
        material={paint}
        items={[{ at: at(scene.totems.edible), scale: 1.2, colour: "#b9e3a4" }]}
        castShadow
      />
      <Instances
        geometry={poisonous}
        material={paint}
        items={[{ at: at(scene.totems.poisonous), scale: 1.2, colour: "#d59bb0" }]}
        castShadow
      />
    </>
  );
}

function Groves({ scene, onPick }: { scene: FloorScene; onPick?: (index: number) => void }) {
  const shape = useModel(flag);
  const paint = useToon({ vertexColors: true });

  return (
    <Instances
      geometry={shape}
      material={paint}
      items={scene.groves.map(({ x, z, isVisited }): Item => ({
        at: [x, FLOOR_Y, z],
        scale: isVisited ? 1 : 1.35,
        colour: isVisited ? EDIBLE : "#f2c46b",
      }))}
      capacity={8}
      castShadow
      onPick={onPick}
    />
  );
}

type Picks = {
  // The berry the learner is about to sort.
  selected?: number;
  onPickBerry?: (index: number) => void;
  onPickFloor?: (across: number, away: number) => void;
  onPickGrove?: (index: number) => void;
};

function Floor({ scene, picks }: { scene: FloorScene; picks: Picks }) {
  const frame = useModel(() => gardenFrame(FLOOR));
  const wood = useToon({ vertexColors: true });

  return (
    <>
      <mesh geometry={frame} material={wood} castShadow receiveShadow />
      <OpinionFloor opinion={scene.opinion} learning={scene.learning} onPick={picks.onPickFloor} />
      <Berries berries={scene.berries} selected={picks.selected} onPick={picks.onPickBerry} />
      <Totems scene={scene} />
      {scene.groves.length > 0 && <Groves scene={scene} onPick={picks.onPickGrove} />}
      <Flock
        release={scene.release}
        waits={scene.learning.length > 1 ? LEARNING : 0.4}
        home={[0, 0, -4]}
      />
      <Landmark id="ai" at={[0, 0.3, -5.6]} scale={1.15} turn={0.24} />
      <Wood isOpen />
    </>
  );
}

// The fireflies before their slate, the line that guesses their height, and for every firefly the
// square of its miss: the smaller the squares, the better the line.
function Starfield({ scene }: { scene: Extract<Scene, { stage: "sky" }> }) {
  const board = useModel(() => slate(7.4, 5));
  const bulb = useModel(dot);
  const cube = useMemo(() => new PlaneGeometry(1, 1), []);
  const wood = useToon({ vertexColors: true });
  const glow = useLantern();
  const thread = useToon();
  const square = useToon();
  const rope = useLantern({ color: "#ffffff", brightness: 0.75, edge: 1 });
  const [left, right] = [skyAt(0, scene.line.b), skyAt(1, scene.line.w + scene.line.b)];
  const slope = Math.atan2(right[1] - left[1], right[0] - left[0]);

  useEffect(() => {
    assign(square, { transparent: true, opacity: 0.3, depthWrite: false, needsUpdate: true });

    return () => {
      cube.dispose();
    };
  }, [square, cube]);

  const misses = scene.fireflies.map(({ x, y, foot }) => {
    const [at, high] = skyAt(x, y);
    const low = skyAt(x, foot)[1];

    return { at, middle: (high + low) / 2, size: Math.abs(high - low) };
  });

  return (
    <>
      <mesh geometry={board} material={wood} position={[0, 0.32, -0.5]} castShadow receiveShadow />
      <Instances
        geometry={cube}
        material={square}
        items={misses.map(({ at, middle, size }, index) => ({
          at: [at + size / 2, middle, -0.36 + index * 0.001],
          scale: [size, size, 1],
          colour: "#f08f84",
        }))}
      />
      <Instances
        geometry={cube}
        material={thread}
        items={misses.map(({ at, middle, size }) => ({
          at: [at, middle, -0.3],
          scale: [0.035, size, 1],
          colour: "#f7c9b4",
        }))}
      />
      <Instances
        geometry={cube}
        material={rope}
        items={[
          {
            at: [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2, -0.24],
            scale: [Math.hypot(right[0] - left[0], right[1] - left[1]), 0.09, 1],
            turn: [0, 0, slope],
            colour: "#f2e6d2",
          },
        ]}
      />
      <Instances
        geometry={bulb}
        material={glow}
        items={scene.fireflies.map(({ x, y }) => {
          const [at, high] = skyAt(x, y);

          return { at: [at, high, -0.12], scale: 0.105 };
        })}
        bob={(index, at) => Math.sin(at * 1.6 + index) * 0.02}
      />
      <Flock waits={0} home={[0, 0, 2.6]} />
      <Wood isOpen />
    </>
  );
}

const ROLLING = 3.6;

// The valley of errors, the ball on it, and the beads it leaves behind.
function Valley({ scene }: { scene: Extract<Scene, { stage: "valley" }> }) {
  const land = useToon({ vertexColors: true, flatShading: true });
  const bulb = useModel(dot);
  const bead = useToon();
  const light = useLantern();
  const frame = useModel(() => gardenFrame(FLOOR));
  const wood = useToon({ vertexColors: true });
  const ball = useRef<Mesh>(null);
  const started = useRef(0);
  const { path } = scene;
  const geometry = useMemo(() => {
    const { size } = RELIEF;
    const plane = new PlaneGeometry(FLOOR * 2, FLOOR * 2, size - 1, size - 1).rotateX(-Math.PI / 2);
    const position = plane.getAttribute("position");
    const colours = new Float32Array(position.count * 3);
    const [low, middle, high] = [
      new Color(islandColors.ai.side),
      new Color("#5fa08f"),
      new Color("#f0cf95"),
    ];
    const tint = new Color();
    for (let index = 0; index < position.count; index += 1) {
      const column = index % size;
      // The plane's first row is the far one; the relief's first row is the least b, the near one.
      const row = size - 1 - Math.floor(index / size);
      const height = scene.relief[row * size + column] ?? 0;
      position.setY(index, 0.1 + height * reliefPeak);
      if (height < 0.35) tint.lerpColors(low, middle, height / 0.35);
      else tint.lerpColors(middle, high, (height - 0.35) / 0.65);
      colours.set([tint.r, tint.g, tint.b], index * 3);
    }
    plane.setAttribute("color", new BufferAttribute(colours, 3));
    plane.computeVertexNormals();

    return plane;
  }, [scene.relief]);

  // The rim goes down to the island, so that the valley is a block of ground and not a sheet.
  const walls = useMemo(() => {
    const { size } = RELIEF;
    const at = (column: number, row: number): Spot3 => [
      (column / (size - 1)) * FLOOR * 2 - FLOOR,
      0.1 + (scene.relief[row * size + column] ?? 0) * reliefPeak,
      FLOOR - (row / (size - 1)) * FLOOR * 2,
    ];
    const last = size - 1;
    const steps = Array.from({ length: last }, (_, step) => step);
    // Each side from its left corner to its right one, seen from outside.
    const edges: [Spot3, Spot3][] = [
      ...steps.map((step): [Spot3, Spot3] => [at(step, 0), at(step + 1, 0)]),
      ...steps.map((step): [Spot3, Spot3] => [at(last, step), at(last, step + 1)]),
      ...steps.map((step): [Spot3, Spot3] => [at(last - step, last), at(last - step - 1, last)]),
      ...steps.map((step): [Spot3, Spot3] => [at(0, last - step), at(0, last - step - 1)]),
    ];
    const tint = new Color(islandColors.ai.rock);
    const positions = edges.flatMap(([a, b]) => [
      ...[a[0], 0, a[2], b[0], 0, b[2], ...b],
      ...[a[0], 0, a[2], ...b, ...a],
    ]);
    const shape = new BufferGeometry();
    shape.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    shape.setAttribute(
      "color",
      new BufferAttribute(
        Float32Array.from({ length: positions.length }, (_, index) =>
          index % 3 === 0 ? tint.r : index % 3 === 1 ? tint.g : tint.b,
        ),
        3,
      ),
    );
    shape.computeVertexNormals();

    return shape;
  }, [scene.relief]);

  useEffect(
    () => () => {
      geometry.dispose();
      walls.dispose();
    },
    [geometry, walls],
  );
  useEffect(() => {
    started.current = seconds();
  }, [path]);

  useFrame(() => {
    const mesh = ball.current;
    if (!mesh) return;
    const share = Math.min(1, (seconds() - started.current) / ROLLING);
    // The first steps are the long ones: they get more of the time.
    const along = share ** 1.7 * (path.length - 1);
    const at = Math.floor(along);
    const from = path[at] ?? [0, 0, 0];
    const to = path[Math.min(path.length - 1, at + 1)] ?? from;
    const t = along - at;
    const far = Math.hypot(to[0] - from[0], to[2] - from[2]);
    mesh.position.set(
      from[0] + (to[0] - from[0]) * t,
      from[1] + (to[1] - from[1]) * t + 0.2 + Math.sin(t * Math.PI) * far * 0.25,
      from[2] + (to[2] - from[2]) * t,
    );
  });

  return (
    <>
      <mesh geometry={frame} material={wood} castShadow receiveShadow />
      <mesh geometry={geometry} material={land} castShadow receiveShadow />
      <mesh geometry={walls} material={land} castShadow receiveShadow />
      <mesh ref={ball} geometry={bulb} material={light} scale={0.2} castShadow />
      <Instances
        geometry={bulb}
        material={bead}
        items={path.map(([x, y, z]) => ({ at: [x, y + 0.07, z], scale: 0.06, colour: "#fbf0dc" }))}
        capacity={48}
        ease={1.4}
      />
      <Flock waits={0} home={[0, 0, 4]} />
      <Landmark id="ai" at={[0, 0.3, -5.6]} scale={1.15} turn={0.24} />
      <Wood isOpen />
    </>
  );
}

const HOLLOWS: readonly (readonly [number, number])[] = [
  [-3.1, 1.5],
  [-1.1, 2.6],
  [1.1, 2.6],
  [3.1, 1.5],
];

const QUESTIONS = 12;

// The Oracle Tree among its four hollows, where the cards are sorted, and the twelve lanterns that
// light as it answers the creatures' questions.
function Oracle({ scene }: { scene: Extract<Scene, { stage: "oracle" }> }) {
  const pot = useModel(hollow);
  const roll = useModel(scroll);
  const bulb = useModel(dot);
  const clay = useToon({ vertexColors: true });
  const paper = useLantern({ color: "#ffffff" });
  const string = useToon({ color: "#8a5f41" });
  const cards = scene.nests.flatMap((count, nest) =>
    Array.from({ length: Math.min(count, 9) }, (_, index): Item => {
      const [x, z] = HOLLOWS[nest] ?? [0, 0];
      const angle = index * 2.4;
      const reach = 0.06 + 0.05 * Math.sqrt(index);

      return {
        at: [x + Math.sin(angle) * reach, 0.42, z + Math.cos(angle) * reach],
        turn: [Math.cos(angle) * 0.4, angle, Math.sin(angle) * 0.4],
        scale: 1.15,
        colour: nestColours[nest],
      };
    }),
  );
  const lanterns = Array.from({ length: QUESTIONS }, (_, index): Item => {
    const angle = Math.PI * (0.08 + (0.84 * index) / (QUESTIONS - 1));
    const answer = scene.answers.at(index);

    return {
      at: [-Math.cos(angle) * 4.3, 1.5 + Math.sin(angle) * 2.9, -0.6],
      scale: answer === undefined ? 0.15 : 0.21,
      colour: answer === undefined ? "#d9c9ad" : answer ? "#f2b65a" : "#6d7f8d",
    };
  });

  return (
    <>
      <Landmark id="ai" at={[0, 0.32, -0.9]} scale={1.95} turn={0.2} />
      <Instances
        geometry={pot}
        material={clay}
        items={HOLLOWS.map(([x, z], index) => ({
          at: [x, 0, z],
          scale: 1.25,
          colour: nestColours[index],
        }))}
        castShadow
      />
      <Instances geometry={roll} material={clay} items={cards} capacity={40} castShadow />
      <Instances
        geometry={bulb}
        material={string}
        items={lanterns.map(({ at: [x, y, z] }) => ({
          at: [x, y + 0.5, z],
          scale: [0.012, 0.42, 0.012],
        }))}
      />
      <Instances
        geometry={bulb}
        material={paper}
        items={lanterns}
        ease={2.5}
        bob={(index, at) => Math.sin(at * 1.2 + index) * 0.05}
      />
      <Flock waits={0} home={[0, 0, 4]} />
      <Wood isOpen />
    </>
  );
}

export type ForestSceneProps = SceneProps & Picks & { scene: Scene; circle: number };

export function ForestScene({
  scene,
  circle,
  frameloop,
  hasEffects,
  onReady,
  onFail,
  ...picks
}: ForestSceneProps) {
  return (
    <GameStage
      frameloop={frameloop}
      framing={scene.stage === "sky" ? skyFraming : forestFraming}
      circle={circle}
      hasEffects={hasEffects}
      onReady={onReady}
      onFail={onFail}
    >
      <GroundIsland id="ai" radius={7} />
      {scene.stage === "floor" && <Floor scene={scene} picks={picks} />}
      {scene.stage === "sky" && <Starfield scene={scene} />}
      {scene.stage === "valley" && <Valley scene={scene} />}
      {scene.stage === "oracle" && <Oracle scene={scene} />}
      {hasEffects && <Drift count={26} />}
    </GameStage>
  );
}
