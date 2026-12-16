"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import {
  BoxGeometry,
  Color,
  DataTexture,
  EdgesGeometry,
  type Group,
  type InstancedMesh,
  LinearFilter,
  type LineSegments,
  type Mesh,
  Object3D,
  PerspectiveCamera,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { SceneProps } from "@/components/games/mission/scene-box";
import { assign } from "@/components/three/code-islands/mutate";
import { landmarkGeometry } from "@/components/three/hero-geometry";
import { GroundIsland, Landmark } from "@/components/three/kit/diorama";
import { GameStage } from "@/components/three/kit/game-stage";
import { Instances, type Item, useModel } from "@/components/three/kit/instances";
import { useToon } from "@/components/three/kit/toon";
import type { Box, Piece, WorkshopLevel } from "@/content/workshop-schema";
import { firTree, roundTree } from "@/lib/games/forest/models";
import { LOOK_AHEAD, flagOf } from "@/lib/games/workshop/camera";
import { HALF_WIDTH, HEIGHT, boxOfPiece, colliderOf, enemyAt } from "@/lib/games/workshop/engine";
import {
  PORTAL,
  PORTAL_Y,
  beetle,
  checkpoint,
  cloth,
  coin,
  courseMesh,
  crate,
  dot,
  filmCamera,
  hero,
  lag,
  lagHand,
  lamp,
  plate,
  pole,
  portal,
  puff,
  runnerPaints,
  shot,
} from "@/lib/games/workshop/models";
import type { PortalFilm } from "@/lib/games/workshop/shade";
import type { Cell } from "@/lib/games/workshop/share";
import {
  type Moment,
  type Show,
  type StageClock,
  momentOfStage,
  stackOf,
  timeOfStage,
  trailOf,
  watchPose,
} from "@/lib/games/workshop/view";

// World Workshop in 3D: a level of floating clay ground seen from the side, the lantern robots that
// run it, and whatever its mission adds (the portal, the Lag, the editor's cursor). The page says in
// words what happens; this only shows it (lib/games/workshop/view.ts says where everything is).
//
// The level's group slides under a camera that looks at the origin, so the sun's shadows, which
// reach only so far, always fall where the viewer looks.

const seconds = () => performance.now() / 1000;

const ACTORS = 12;
// A name's height on the page, with a little air.
const LABEL_PX = 24;
const PUFFS = 30;
const SHOTS = 500;

// What the learner builds with, on the deck under their cursor.
export type SceneEditor = {
  readonly cursor: Cell | undefined;
  readonly kind: Piece["kind"] | "start" | "flag";
  readonly turn: Piece["turn"];
  readonly onCell: (cell: Cell) => void;
  readonly onHover: (cell: Cell) => void;
};

// The Lag over the level: how many shots are in the air, and how long a frame of the game lasts.
export type SceneLag = { readonly shots: number; readonly isBeaten: boolean };

// What the Debug mode counts: frames a second, and draw calls in the last of them.
export type StageStats = { readonly fps: number; readonly calls: number };

type WorldRef = RefObject<Group | null>;

// What every part that moves reads in a frame.
type Life = { readonly show: Show; readonly clock: RefObject<StageClock> };

// ---------------------------------------------------------------------------------------------

// The camera: it follows the first runner, or films through the learner's own lens. Every win swings
// it round the level once.
function Rig({
  show,
  clock,
  world,
  backdrop,
  circle,
}: Life & {
  world: WorldRef;
  backdrop: WorldRef;
  circle: number;
}) {
  const state = useRef({
    x: show.level.start.x,
    aim: undefined as [number, number] | undefined,
    facing: 1,
    t: 0,
    swing: Number.NEGATIVE_INFINITY,
    look: 0,
  });

  useEffect(() => {
    if (circle > 0) state.current.swing = seconds();
  }, [circle]);

  useFrame(({ camera, size, pointer }, delta) => {
    if (!(camera instanceof PerspectiveCamera) || !world.current) return;
    const now = state.current;
    const moment = momentOfStage(show, clock.current, 0);
    const t = timeOfStage(clock.current);
    const aspect = size.width / size.height;
    const step = Math.min(delta, 0.05);
    let target: readonly [number, number];
    const eye = new Vector3();
    if (show.lens) {
      const { height, distance, smoothing, fov } = show.lens;
      if (Math.abs(moment.vx) > 1e-6) now.facing = Math.sign(moment.vx);
      const wanted: [number, number] = [moment.x + LOOK_AHEAD * now.facing, moment.y + HEIGHT / 2];
      // A run that begins again is a new film.
      if (t < now.t) {
        now.facing = 1;
        now.aim = undefined;
      }
      const share = 1 - (1 - smoothing) ** (Math.abs(t - now.t) * 60);
      now.aim = now.aim
        ? [
            now.aim[0] + share * (wanted[0] - now.aim[0]),
            now.aim[1] + share * (wanted[1] - now.aim[1]),
          ]
        : wanted;
      target = now.aim;
      eye.set(0, height, distance);
      assign(camera, { fov });
    } else {
      now.x += (moment.x - now.x) * (1 - Math.exp(-step * 3.2));
      const pose = watchPose(show, now.x, aspect, clock.current.live !== null);
      target = [pose.target[0], pose.target[1]];
      now.look += (pointer.x - now.look) * (1 - Math.exp(-step * 2.5));
      const since = seconds() - now.swing;
      const swing = since < 2.6 ? Math.sin((since / 2.6) * Math.PI * 2) * 0.42 : 0;
      eye
        .set(pose.position[0] - target[0], pose.position[1] - target[1], pose.position[2])
        .applyAxisAngle(camera.up, swing + now.look * 0.05);
      assign(camera, { fov: pose.fov });
    }
    now.t = t;
    camera.position.copy(eye);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    world.current.position.set(-target[0], -target[1], 0);
    backdrop.current?.position.set(-target[0] * 0.22, -target[1] * 0.6, 0);
  });

  return null;
}

// What stands far behind the level: the Game Dev island's water wheel, and islets with trees.
function Backdrop({ groupRef }: { groupRef: WorldRef }) {
  const leaf = useToon({ vertexColors: true });
  const round = useModel(roundTree);
  const fir = useModel(firTree);
  const islets = [
    { at: [-15, 0.4, -19], radius: 2.6 },
    { at: [1.5, 5.2, -27], radius: 2 },
    { at: [24, 4, -24], radius: 2.3 },
  ] as const;

  return (
    <group ref={groupRef}>
      <Landmark id="game-dev" at={[11.5, -0.6, -17]} scale={3.4} turn={-0.5} />
      {islets.map(({ at, radius }, index) => (
        <group key={radius} position={[...at]}>
          <GroundIsland id="game-dev" radius={radius} height={1.6} />
          <Instances
            geometry={index % 2 === 0 ? round : fir}
            material={leaf}
            items={[
              { at: [-radius * 0.4, 0, 0.2], scale: 1.5, colour: "#b9c46a" },
              { at: [radius * 0.3, 0, -0.4], scale: 1.9, colour: "#e0a450" },
              { at: [radius * 0.1, 0, 0.8], scale: 1.1, colour: "#9db565" },
            ]}
            ease={0}
          />
        </group>
      ))}
    </group>
  );
}

// The ground, the ledges, the spikes and the exit: one mesh, made again when the level changes.
function Course({ level }: { level: WorkshopLevel }) {
  const clay = useToon({ vertexColors: true });
  const geometry = useMemo(() => landmarkGeometry(courseMesh(level)), [level]);

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );

  return <mesh geometry={geometry} material={clay} castShadow receiveShadow />;
}

// The flag over the goal, its cloth waving.
function Flag({ level }: { level: WorkshopLevel }) {
  const clay = useToon({ vertexColors: true });
  const post = useModel(pole);
  const rag = useModel(cloth);
  const ref = useRef<Mesh>(null);
  const { x, bottom } = flagOf(level);

  useFrame(() => {
    const at = seconds();
    ref.current?.rotation.set(0, Math.sin(at * 2.1) * 0.22 - 0.1, Math.sin(at * 3.3) * 0.05);
  });

  if (level.exit !== undefined || !Number.isFinite(x)) return null;

  return (
    <group position={[x, bottom, -0.5]}>
      <mesh geometry={post} material={clay} castShadow />
      <mesh ref={ref} geometry={rag} material={clay} position={[0.03, 1.2, 0]} castShadow />
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// The runners.

type Puff = { x: number; y: number; z: number; born: number; drift: number };

function Runners({ show, clock }: Life) {
  const clay = useToon({ vertexColors: true });
  const body = useModel(hero);
  const cloud = useModel(puff);
  const ref = useRef<InstancedMesh>(null);
  const clouds = useRef<InstancedMesh>(null);
  const tools = useMemo(() => ({ dummy: new Object3D(), colour: new Color() }), []);
  // What each runner's body remembers from frame to frame, and the dust in the air.
  const bodies = useRef({
    facing: new Float32Array(ACTORS).fill(1),
    ground: new Uint8Array(ACTORS).fill(1),
    fall: new Float32Array(ACTORS),
    squash: new Float32Array(ACTORS),
    puffs: [] as Puff[],
  });

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const { dummy, colour } = tools;
    const { facing, ground, fall, squash, puffs } = bodies.current;
    const step = Math.min(delta, 0.05);
    const at = seconds();
    const isLive = clock.current.live !== null;
    const count = isLive ? 1 : Math.min(ACTORS, show.actors.length);
    const dust = (x: number, y: number, z: number, many: number) => {
      for (let index = 0; index < many; index += 1) {
        puffs.push({ x, y, z, born: at, drift: (index / Math.max(1, many - 1)) * 2 - 1 });
      }
      while (puffs.length > PUFFS) puffs.shift();
    };
    for (let index = 0; index < count; index += 1) {
      const { x, y, vx, vy, onGround }: Moment = momentOfStage(show, clock.current, index);
      const lane = isLive ? 0 : (show.actors[index]?.lane ?? 0);
      if (Math.abs(vx) > 0.05) facing[index] = Math.sign(vx);
      if (onGround && !ground[index]) {
        squash[index] = Math.min(0.34, Math.abs(fall[index] ?? 0) * 0.045);
        if (count <= 3) dust(x, y, lane, 5);
      } else if (!onGround && ground[index] && vy > 1 && count <= 3) dust(x, y, lane, 3);
      ground[index] = onGround ? 1 : 0;
      if (!onGround) fall[index] = vy;
      squash[index] = (squash[index] ?? 0) * Math.exp(-step * 9);
      const stretch = onGround ? 0 : Math.max(-0.1, Math.min(0.16, Math.abs(vy) * 0.018));
      const tall = 1 + stretch - (squash[index] ?? 0);
      const idle = Math.abs(vx) < 0.05 && onGround ? Math.sin(at * 2.6 + index) * 0.02 : 0;
      // It turns towards the viewer a little, so its lantern's face is seen on the way.
      const yaw = (facing[index] ?? 1) > 0 ? -0.5 : -Math.PI + 0.5;
      dummy.position.set(x, y, lane);
      dummy.rotation.set(0, yaw, -vx * 0.028 * (facing[index] ?? 1));
      dummy.scale.set(1 - stretch * 0.4 + (squash[index] ?? 0) * 0.5, tall + idle, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      const runner = isLive ? "hero" : (show.actors[index]?.runner ?? "hero");
      mesh.setColorAt(index, colour.set(runnerPaints[runner]));
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    const smoke = clouds.current;
    if (!smoke) return;
    let shown = 0;
    for (const { x, y, z, born, drift } of puffs) {
      const age = (at - born) / 0.55;
      if (age >= 1) continue;
      dummy.position.set(x + drift * 0.55 * age, y + 0.08 + age * 0.22, z + 0.15);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(Math.max(1e-3, Math.sin(Math.PI * Math.min(1, age + 0.25)) * 1.1));
      dummy.updateMatrix();
      smoke.setMatrixAt(shown, dummy.matrix);
      shown += 1;
    }
    smoke.count = shown;
    smoke.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={ref} args={[body, clay, ACTORS]} frustumCulled={false} castShadow />
      <instancedMesh ref={clouds} args={[cloud, clay, PUFFS]} frustumCulled={false} />
    </>
  );
}

// The path of up to three runners, as dots: the arc of a jump before it is even played.
function Trails({ show }: { show: Show }) {
  const clay = useToon({ vertexColors: true });
  const bead = useModel(dot);
  const items = useMemo(
    (): Item[] =>
      show.actors.length > 3
        ? []
        : show.actors.flatMap(({ frames, lane, runner }) =>
            trailOf(frames).map((frame) => ({
              at: [frame.x, frame.y + HEIGHT / 2, lane - 0.05] as const,
              colour: runnerPaints[runner],
            })),
          ),
    [show.actors],
  );

  return <Instances geometry={bead} material={clay} items={items} capacity={660} ease={14} />;
}

// ---------------------------------------------------------------------------------------------
// What moves or goes by itself: the coins, the crates, the enemies, the checkpoints, the plate.

function Things({ show, clock }: Life) {
  const { level } = show;
  const clay = useToon({ vertexColors: true });
  const shapes = {
    coin: useModel(coin),
    crate: useModel(crate),
    beetle: useModel(beetle),
    checkpoint: useModel(checkpoint),
    plate: useModel(plate),
  };
  const coins = useRef<InstancedMesh>(null);
  const crates = useRef<InstancedMesh>(null);
  const beetles = useRef<InstancedMesh>(null);
  const plates = useRef<InstancedMesh>(null);
  const tools = useMemo(
    () => ({ dummy: new Object3D(), colour: new Color(), gone: new Map<number, number>() }),
    [],
  );

  useFrame(() => {
    const { dummy, colour, gone } = tools;
    const at = seconds();
    const t = timeOfStage(clock.current);
    const { live } = clock.current;
    const lead = momentOfStage(show, clock.current, 0);
    const put = (mesh: InstancedMesh, index: number) => {
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    };
    const finish = (mesh: InstancedMesh, count: number) => {
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    if (coins.current) {
      const mesh = coins.current;
      const all = level.coins ?? [];
      all.forEach(({ x, y }, index) => {
        const isTaken = live
          ? live.state.taken.has(index)
          : (show.actors[0]?.coins?.some((taken) => taken.index === index && taken.t <= t) ??
            false);
        if (!isTaken) gone.delete(index);
        else if (!gone.has(index)) gone.set(index, at);
        // A coin that is taken jumps up and is gone.
        const age = isTaken ? (at - (gone.get(index) ?? at)) / 0.35 : 0;
        dummy.position.set(x, y + Math.sin(at * 2.2 + index) * 0.05 + age * 0.7, 0);
        dummy.rotation.set(0, at * 1.7 + index * 0.6 + age * 6, 0);
        dummy.scale.setScalar(Math.max(1e-4, age >= 1 ? 1e-4 : 1 - age * 0.6));
        put(mesh, index);
      });
      finish(mesh, all.length);
    }
    if (crates.current) {
      const mesh = crates.current;
      const all = level.crates ?? [];
      const now = live?.state.crates ?? lead.crates;
      all.forEach(({ x, y, size }, index) => {
        dummy.position.set(now?.[index]?.x ?? x, now?.[index]?.y ?? y ?? level.start.y, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(size);
        put(mesh, index);
      });
      finish(mesh, all.length);
      const { plate: pad } = level;
      if (plates.current) {
        if (pad) {
          const first = all.at(0);
          const middle = (now?.at(0)?.x ?? first?.x ?? 0) + (first?.size ?? 1) / 2;
          const isOn = middle >= pad.left && middle <= pad.right;
          dummy.position.set((pad.left + pad.right) / 2, level.start.y - (isOn ? 0.03 : 0), 0);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(pad.right - pad.left, 1, 1);
          put(plates.current, 0);
          plates.current.setColorAt(0, colour.set(isOn ? "#9db565" : "#e27f6d"));
        }
        finish(plates.current, pad ? 1 : 0);
      }
    }
    if (beetles.current) {
      const mesh = beetles.current;
      const all = level.enemies ?? [];
      // They walk while nobody plays, too.
      const when = t > 0 || live ? t : at;
      all.forEach((enemy, index) => {
        const x = enemyAt(enemy, show.enemySpeed, when);
        const next = enemyAt(enemy, show.enemySpeed, when + 0.05);
        dummy.position.set(x, enemy.y + Math.abs(Math.sin(when * 9 * show.enemySpeed)) * 0.04, 0);
        dummy.rotation.set(0, next > x ? 0.75 : -0.75, Math.sin(when * 9) * 0.05);
        dummy.scale.setScalar(1);
        put(mesh, index);
      });
      finish(mesh, all.length);
    }
  });

  return (
    <>
      <instancedMesh ref={coins} args={[shapes.coin, clay, 420]} frustumCulled={false} castShadow />
      <instancedMesh
        ref={crates}
        args={[shapes.crate, clay, 400]}
        frustumCulled={false}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={beetles}
        args={[shapes.beetle, clay, 8]}
        frustumCulled={false}
        castShadow
      />
      <instancedMesh ref={plates} args={[shapes.plate, clay, 1]} frustumCulled={false} />
      <Instances
        geometry={shapes.checkpoint}
        material={clay}
        items={(level.sections ?? []).map((x, index) => ({
          at: [x, 0, -0.75],
          colour: index < show.checkpoints ? "#9db565" : "#b9ad9c",
          scale: index < show.checkpoints ? 1.1 : 0.8,
        }))}
        capacity={4}
        castShadow
      />
    </>
  );
}

// Lamps and cameras, which nothing bumps into.
function Scenery({ pieces }: { pieces: readonly Piece[] }) {
  const clay = useToon({ vertexColors: true });
  const light = useModel(lamp);
  const film = useModel(filmCamera);
  const of = (kind: Piece["kind"]): Item[] =>
    pieces
      .filter((piece) => piece.kind === kind)
      .map(({ column, row, turn }) => ({
        at: [column + 0.5, row, -0.35],
        turn: [0, (turn * Math.PI) / 2, 0],
      }));

  return (
    <>
      <Instances geometry={light} material={clay} items={of("lamp")} capacity={384} castShadow />
      <Instances geometry={film} material={clay} items={of("camera")} capacity={384} castShadow />
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Debug: the boxes the engine collides with, drawn as lines over everything.

function Outline({ box, colour }: { box: Box; colour: string }) {
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(1, 1, 1)), []);

  useEffect(
    () => () => {
      edges.dispose();
    },
    [edges],
  );

  return (
    <lineSegments
      geometry={edges}
      position={[(box.left + box.right) / 2, (box.bottom + box.top) / 2, 0]}
      scale={[box.right - box.left, box.top - box.bottom, 2.3]}
      renderOrder={5}
    >
      <lineBasicMaterial color={colour} depthTest={false} transparent toneMapped={false} />
    </lineSegments>
  );
}

function Hitboxes({ show, clock, selected }: Life & { selected: number | undefined }) {
  const ref = useRef<LineSegments>(null);
  const edges = useMemo(
    () => new EdgesGeometry(new BoxGeometry(HALF_WIDTH * 2, HEIGHT, HALF_WIDTH * 2)),
    [],
  );

  useEffect(
    () => () => {
      edges.dispose();
    },
    [edges],
  );

  useFrame(() => {
    const { x, y } = momentOfStage(show, clock.current, 0);
    ref.current?.position.set(x, y + HEIGHT / 2, show.actors[0]?.lane ?? 0);
  });

  return (
    <>
      {show.level.solids.map((solid, index) => (
        <Outline
          key={index}
          box={colliderOf(solid)}
          colour={index === selected ? "#c2492f" : "#2f7f88"}
        />
      ))}
      <lineSegments ref={ref} geometry={edges} renderOrder={6}>
        <lineBasicMaterial color="#c2492f" depthTest={false} transparent toneMapped={false} />
      </lineSegments>
    </>
  );
}

// Counts the frames and the draw calls, and tells the page twice a second. The renderer counts from
// frame to frame by itself, pass by pass; here it counts a whole frame, with its effects.
function Counter({ onStats }: { onStats: (stats: StageStats) => void }) {
  const gl = useThree((state) => state.gl);
  const count = useRef({ frames: 0, since: 0 });

  useEffect(() => {
    assign(gl.info, { autoReset: false });

    return () => {
      assign(gl.info, { autoReset: true });
    };
  }, [gl]);

  useFrame(() => {
    const { calls } = gl.info.render;
    gl.info.reset();
    const now = performance.now();
    const counted = count.current;
    counted.frames += 1;
    if (counted.since === 0) counted.since = now;
    const long = now - counted.since;
    if (long < 500) return;
    onStats({ fps: Math.round((counted.frames * 1000) / long), calls });
    counted.frames = 0;
    counted.since = now;
  });

  return null;
}

// The editor: a plane that tells which cell the pointer is over, and the piece in hand, in outline.
function EditorPlane({
  level,
  editor,
  world,
}: {
  level: WorkshopLevel;
  editor: SceneEditor;
  world: WorldRef;
}) {
  const { cursor, kind, turn, onCell, onHover } = editor;
  const cellOf = (event: ThreeEvent<PointerEvent | MouseEvent>): Cell | undefined => {
    const shift = world.current?.position;
    if (!shift) return undefined;
    const column = Math.floor(event.point.x - shift.x);
    const row = Math.floor(event.point.y - shift.y);

    return column >= 0 && row >= 0 && column < level.width && row < level.height
      ? { column, row }
      : undefined;
  };
  const box: Box | undefined =
    cursor &&
    ((kind === "platform" || kind === "spike"
      ? boxOfPiece({ kind, ...cursor, turn })
      : undefined) ?? {
      left: cursor.column,
      right: cursor.column + 1,
      bottom: cursor.row,
      top: cursor.row + 1,
    });

  return (
    <>
      <mesh
        position={[level.width / 2, level.height / 2, 0]}
        onClick={(event) => {
          const cell = cellOf(event);
          if (cell) onCell(cell);
        }}
        onPointerMove={(event) => {
          const cell = cellOf(event);
          if (cell && (cell.column !== cursor?.column || cell.row !== cursor.row)) onHover(cell);
        }}
      >
        <planeGeometry args={[level.width, level.height]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {box && <Outline box={box} colour="#c96f4a" />}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// workshop-shader: the portal, its panel painted by the learner's own function.

const FILM_FPS = 12;

function Portal({ film, x }: { film: PortalFilm | undefined; x: number }) {
  const clay = useToon({ vertexColors: true });
  const frame = useModel(portal);
  const texture = useMemo(() => {
    const size = film?.size ?? 1;
    const made = new DataTexture(
      film ? new Uint8Array(size * size * 4) : new Uint8Array([160, 140, 120, 255]),
      size,
      size,
    );
    made.colorSpace = SRGBColorSpace;
    made.magFilter = LinearFilter;
    made.minFilter = LinearFilter;
    made.needsUpdate = true;

    return made;
  }, [film]);

  useEffect(
    () => () => {
      texture.dispose();
    },
    [texture],
  );

  useFrame(() => {
    if (!film) return;
    const { data } = texture.image;
    const index = Math.floor((seconds() * FILM_FPS) % film.count);
    const long = film.size * film.size * 4;
    if (!(data instanceof Uint8Array)) return;
    data.set(film.pixels.subarray(index * long, (index + 1) * long));
    assign(texture, { needsUpdate: true });
  });

  return (
    <group position={[x, 0, -0.55]}>
      <mesh geometry={frame} material={clay} castShadow receiveShadow />
      <mesh position={[0, PORTAL_Y, 0.2]}>
        <planeGeometry args={[PORTAL, PORTAL]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// The boss. Its shots rain over the level and touch nothing: what hurts is the stutter.

function LagMonster({ show, clock, lag: foe }: Life & { lag: SceneLag }) {
  const clay = useToon({ vertexColors: true });
  const body = useModel(lag);
  const hand = useModel(lagHand);
  const stone = useModel(shot);
  const monster = useRef<Group>(null);
  const needle = useRef<Mesh>(null);
  const shots = useRef<InstancedMesh>(null);
  const tools = useMemo(() => ({ dummy: new Object3D() }), []);
  const grown = useRef(0);
  const { level } = show;
  const from = { x: level.width - 1.5, y: 7.5 };

  useFrame((_, delta) => {
    const at = seconds();
    const t = timeOfStage(clock.current);
    const size = foe.isBeaten ? 0 : 1.25 + (foe.shots / SHOTS) * 0.5;
    grown.current += (size - grown.current) * (1 - Math.exp(-Math.min(delta, 0.05) * 2.4));
    // It moves in jerks, a few frames a second, as what it does to the game.
    const jerk = Math.floor(at * 5) / 5;
    monster.current?.position.set(
      from.x + Math.sin(jerk * 0.9) * 0.4,
      from.y - 1.6 + Math.sin(jerk * 1.7) * 0.3,
      -2.2,
    );
    monster.current?.rotation.set(
      0,
      -0.45 + Math.sin(jerk * 1.1) * 0.12,
      Math.sin(jerk * 2) * 0.05,
    );
    monster.current?.scale.setScalar(Math.max(1e-3, grown.current));
    needle.current?.rotation.set(-0.1, 0, -Math.floor(at * 4) * 0.52);
    const mesh = shots.current;
    if (!mesh) return;
    const { dummy } = tools;
    const count = foe.isBeaten ? 0 : Math.min(SHOTS, foe.shots);
    for (let index = 0; index < count; index += 1) {
      const life = 1.6 + ((index * 37) % 29) / 22;
      const age = ((t + at * 0.25 + ((index * 61) % 97) / 40) % life) / life;
      const reach = 3 + ((index * 53) % 101) * (level.width / 108);
      dummy.position.set(
        from.x - reach * age,
        from.y + Math.sin(age * Math.PI) * (1 + ((index * 17) % 13) / 8) - age * age * 8.5,
        -1.5 + ((index * 29) % 31) / 14,
      );
      dummy.rotation.set(age * 9, age * 7 + index, 0);
      dummy.scale.setScalar(Math.min(1, age * 8) * 0.9);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <group ref={monster}>
        <mesh geometry={body} material={clay} castShadow />
        <mesh ref={needle} geometry={hand} material={clay} position={[0, 1.2, 1.2]} />
      </group>
      <ShotsMesh meshRef={shots} geometry={stone} />
    </>
  );
}

function ShotsMesh({
  meshRef,
  geometry,
}: {
  meshRef: RefObject<InstancedMesh | null>;
  geometry: ReturnType<typeof useModel>;
}) {
  const paint = useToon({ color: "#e27f6d" });

  return <instancedMesh ref={meshRef} args={[geometry, paint, SHOTS]} frustumCulled={false} />;
}

// workshop-loop-order's key, which is pressed at a known moment.
function KeyCap({ show, clock }: Life) {
  const ref = useRef<Mesh>(null);
  const tools = useMemo(() => ({ up: new Color("#fbf0dc"), down: new Color("#58a7ae") }), []);
  const paint = useToon();
  const { cue } = show;

  useFrame(() => {
    const isDown = cue !== undefined && timeOfStage(clock.current) >= cue.at;
    ref.current?.position.set(cue?.x ?? 0, isDown ? 1.95 : 2.1, 0);
    ref.current?.scale.set(1, isDown ? 0.55 : 1, 1);
    paint.color.copy(isDown ? tools.down : tools.up);
  });

  if (!cue) return null;

  return (
    <group>
      <mesh ref={ref} material={paint} castShadow>
        <boxGeometry args={[0.62, 0.34, 0.62]} />
      </mesh>
      <mesh position={[cue.x, 1.78, 0]} material={paint}>
        <boxGeometry args={[0.82, 0.12, 0.82]} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------------------------

// Keeps the page's labels over their runners, one label per runner in order.
function RunnerLabels({
  show,
  clock,
  world,
  layer,
}: Life & { world: WorldRef; layer: RefObject<HTMLElement | null> }) {
  const at = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size }) => {
    const labels = layer.current?.children;
    const shift = world.current?.position;
    if (!labels || !shift) return;
    const places = show.actors.map((_, index) => momentOfStage(show, clock.current, index));
    show.actors.forEach(({ lane }, index) => {
      const label = labels.item(index);
      const place = places.at(index);
      if (!(label instanceof HTMLElement) || !place) return;
      at.set(place.x + shift.x, place.y + shift.y + 1.25, lane).project(camera);
      label.style.left = `${String(((at.x + 1) / 2) * size.width)}px`;
      label.style.top = `${String(((1 - at.y) / 2) * size.height - stackOf(places, index) * LABEL_PX)}px`;
    });
  });

  return null;
}

type WorkshopSceneProps = SceneProps & {
  show: Show;
  clock: RefObject<StageClock>;
  // Grows by one on every win.
  circle: number;
  isDebug: boolean;
  onStats?: (stats: StageStats) => void;
  // The solid whose collider the learner is moving.
  selected?: number;
  // Lamps and cameras on the deck.
  pieces?: readonly Piece[];
  labels?: RefObject<HTMLElement | null>;
  editor?: SceneEditor;
  // workshop-shader: what the portal shows, and how high the light stands, in degrees.
  film?: PortalFilm;
  light?: number;
  lag?: SceneLag;
};

const noPieces: readonly Piece[] = [];

export function WorkshopScene({
  show,
  clock,
  circle,
  isDebug,
  onStats,
  selected,
  pieces = noPieces,
  labels,
  editor,
  film,
  light,
  lag: foe,
  ...stage
}: WorkshopSceneProps) {
  const world = useRef<Group>(null);
  const backdrop = useRef<Group>(null);
  const { level } = show;
  const reach = Math.min(22, level.width / 2 + 3);

  return (
    <GameStage {...stage} lens="deep" reach={reach} elevation={light}>
      <Rig show={show} clock={clock} world={world} backdrop={backdrop} circle={circle} />
      <Backdrop groupRef={backdrop} />
      <group ref={world}>
        <Course level={level} />
        {light === undefined && <Flag level={level} />}
        <Trails show={show} />
        <Things show={show} clock={clock} />
        <Runners show={show} clock={clock} />
        <Scenery pieces={pieces} />
        {show.cue && <KeyCap show={show} clock={clock} />}
        {light !== undefined && <Portal film={film} x={level.width / 2} />}
        {foe && <LagMonster show={show} clock={clock} lag={foe} />}
        {isDebug && <Hitboxes show={show} clock={clock} selected={selected} />}
        {editor && <EditorPlane level={level} editor={editor} world={world} />}
      </group>
      {onStats && <Counter onStats={onStats} />}
      {labels && <RunnerLabels show={show} clock={clock} world={world} layer={labels} />}
    </GameStage>
  );
}
