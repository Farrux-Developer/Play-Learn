"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { Color, type Group, type InstancedMesh, Object3D } from "three";
import type { SceneProps } from "@/components/games/mission/scene-box";
import { GroundIsland, Landmark } from "@/components/three/kit/diorama";
import { GameStage } from "@/components/three/kit/game-stage";
import { Instances, type Item, useModel } from "@/components/three/kit/instances";
import { type LabelPoint, LabelTracker } from "@/components/three/kit/labels";
import { useLantern } from "@/components/three/kit/lantern";
import { useToon } from "@/components/three/kit/toon";
import { firTree, ringPlanting, roundTree } from "@/lib/games/forest/models";
import type { ShiftClock } from "@/lib/games/warehouse/clock";
import { type Blueprint, type Floor, type NodeKind, DOCK } from "@/lib/games/warehouse/layout";
import {
  beltLeg,
  beltStretch,
  cabinet,
  chevron,
  lampColours,
  lampGood,
  lampPost,
  lampShapes,
  longShelf,
  machineModels,
  methodColours,
  padMark,
  parcel,
  pedestal,
  robot,
  robotPaints,
  yard,
} from "@/lib/games/warehouse/models";
import type { RacePlay } from "@/lib/games/warehouse/race";
import type { Failure } from "@/lib/games/warehouse/simulate";
import type { Timeline } from "@/lib/games/warehouse/timeline";
import {
  BELT_Y,
  type BeltView,
  CABINET,
  type RackView,
  TIER,
  type Walk,
  along,
  beltsOf,
  lampsAt,
  lengthOf,
  parcelsAt,
  placesOf,
  racksFraming,
  rackTiers,
  spotOf,
  yardFraming,
  yardOf,
} from "@/lib/games/warehouse/view";
import { mulberry32 } from "@/lib/random";

// Warehouse-Server in 3D: a clay yard on the Backend island, in front of the caravanserai. A floor
// mission shows its machines, belts and, while a shift plays, every parcel of it
// (lib/games/warehouse/view.ts says where each is at a moment); a rack mission shows the tables as
// shelves and the robot that walks them as the database planned; the race shows two robots and the
// last lamp. Decoration: the page says in words what happens.

const PARCELS = 420;

const seconds = () => performance.now() / 1000;

const CYPRESS = ["#7d9a4e", "#6b8a4a", "#8aa75c"] as const;
const ORCHARD = ["#9db565", "#e0a450", "#86a356"] as const;

function Grounds({ radius, back }: { radius: number; back: number }) {
  const leaf = useToon({ vertexColors: true });
  const round = useModel(roundTree);
  const fir = useModel(firTree);
  const [rounds, firs] = useMemo(() => {
    const random = mulberry32(21);
    // None in front, where a crown would hide a machine from the camera.
    const trees = ringPlanting(22, random, {
      near: radius * 0.8,
      far: radius * 0.93,
      gap: 2.5,
    }).filter(({ x, z }) => z + x * 0.45 < radius * 0.3);
    const toItem = (tones: readonly string[], tall: number) => (tree: (typeof trees)[number]) => ({
      at: [tree.x, 0, tree.z] as const,
      scale: [tree.scale, tree.scale * tall, tree.scale] as const,
      turn: [0, tree.turn, 0] as const,
      colour: tones[Math.floor(tree.tone * tones.length)],
    });

    return [
      trees.filter((_, index) => index % 2 === 0).map(toItem(ORCHARD, 1)),
      trees.filter((_, index) => index % 2 === 1).map(toItem(CYPRESS, 1.7)),
    ];
  }, [radius]);

  return (
    <>
      <GroundIsland id="backend" radius={radius} />
      <Landmark id="backend" at={[0.4, 0.3, -back]} scale={1.5} turn={0.36} />
      <Instances geometry={round} material={leaf} items={rounds} ease={5} castShadow />
      <Instances geometry={fir} material={leaf} items={firs} ease={5} castShadow />
    </>
  );
}

// The belts: a bed with two rails for every stretch, and chevrons that ride the running ones.
function Belts({ belts }: { belts: readonly BeltView[] }) {
  const bed = useModel(beltStretch);
  const leg = useModel(beltLeg);
  const arrow = useModel(chevron);
  const clay = useToon({ vertexColors: true });
  const ref = useRef<InstancedMesh>(null);
  const tools = useMemo(() => ({ dummy: new Object3D() }), []);
  const running = useMemo(() => belts.filter(({ isRunning }) => isRunning), [belts]);
  const counts = running.map(({ path }) => Math.max(1, Math.round(lengthOf(path) / 0.62)));
  const total = counts.reduce((sum, count) => sum + count, 0);

  const stretches = belts.flatMap(({ path, isRunning }) =>
    path.slice(1).map(([x, z], index): Item => {
      const [fromX, fromZ] = path[index] ?? [x, z];
      const isAcross = Math.abs(x - fromX) > Math.abs(z - fromZ);
      const long = Math.hypot(x - fromX, z - fromZ);

      return {
        at: [(x + fromX) / 2, isRunning ? 0 : -0.14, (z + fromZ) / 2],
        scale: [long + 0.5, 1, 1],
        turn: [0, isAcross ? 0 : Math.PI / 2, 0],
        colour: isRunning ? "#f3e2c4" : "#c9b795",
      };
    }),
  );
  const legs = belts.flatMap(({ path }) =>
    [0.25, 0.5, 0.75].map((share): Item => {
      const [x, z] = along(path, share);

      return { at: [x, 0, z] };
    }),
  );

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const { dummy } = tools;
    const ride = (seconds() * 0.9) % 0.62;
    let copy = 0;
    running.forEach(({ path }, index) => {
      const long = lengthOf(path);
      const count = counts[index] ?? 0;
      for (let step = 0; step < count; step += 1) {
        const at = (step * 0.62 + ride) / long;
        const [x, z] = along(path, at);
        const [nextX, nextZ] = along(path, at + 0.02);
        dummy.position.set(x, BELT_Y, z);
        dummy.rotation.set(0, Math.atan2(-(nextZ - z), nextX - x), 0);
        dummy.scale.setScalar(at > 0.97 ? 0.0001 : 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(copy, dummy.matrix);
        copy += 1;
      }
    });
    mesh.count = copy;
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <Instances
        geometry={bed}
        material={clay}
        items={stretches}
        capacity={48}
        castShadow
        receiveShadow
      />
      <Instances geometry={leg} material={clay} items={legs} capacity={60} />
      <instancedMesh
        key={total}
        ref={ref}
        args={[arrow, clay, Math.max(1, total)]}
        frustumCulled={false}
      />
    </>
  );
}

// Every machine of one kind. Workers hop a little while they have something to do.
function Machines({
  kind,
  blueprint,
  floor,
  clock,
  timeline,
  onPick,
}: {
  kind: NodeKind;
  blueprint: Blueprint;
  floor: Floor;
  clock: RefObject<ShiftClock>;
  timeline: Timeline | undefined;
  onPick: (id: string) => void;
}) {
  const shape = useModel(machineModels[kind]);
  const clay = useToon({ vertexColors: true });
  const nodes = floor.nodes.filter((node) => node.kind === kind);
  const isBusy = (index: number) => {
    const id = nodes[index]?.id ?? "";

    return (timeline?.meters[id]?.held[Math.floor(clock.current.tick)] ?? 0) > 0;
  };

  return (
    <Instances
      geometry={shape}
      material={clay}
      items={nodes.map((node) => {
        const [x, z] = spotOf(blueprint, node);

        return { at: [x, 0, z], scale: 1.12, turn: [0, 0, 0] };
      })}
      capacity={8}
      ease={7}
      castShadow
      receiveShadow
      bob={(index, at) => (isBusy(index) ? Math.abs(Math.sin(at * 9 + index)) * 0.05 : 0)}
      onPick={(index) => {
        const id = nodes.at(index)?.id;
        if (id !== undefined) onPick(id);
      }}
    />
  );
}

const KINDS = Object.keys(machineModels) as NodeKind[];

// What changes in every frame of a shift: the parcels, the answers that fly back, the lamps of the
// dock, and by each machine a column that grows and warms with its load.
function ShiftLife({
  blueprint,
  floor,
  timeline,
  clock,
  failures,
}: {
  blueprint: Blueprint;
  floor: Floor;
  timeline: Timeline | undefined;
  clock: RefObject<ShiftClock>;
  failures: readonly Failure[];
}) {
  const parcelShape = useModel(parcel);
  const shapes = {
    ok: useModel(lampShapes.ok),
    client: useModel(lampShapes.client),
    server: useModel(lampShapes.server),
  };
  const post = useModel(lampPost);
  const clay = useToon({ vertexColors: true });
  const parcels = useRef<InstancedMesh>(null);
  const ok = useRef<InstancedMesh>(null);
  const client = useRef<InstancedMesh>(null);
  const server = useRef<InstancedMesh>(null);
  const heat = useRef<InstancedMesh>(null);
  const places = useMemo(() => placesOf(blueprint), [blueprint]);
  const tools = useMemo(
    () => ({
      dummy: new Object3D(),
      colour: new Color(),
      cool: new Color("#8fc46a"),
      warm: new Color("#f2b65a"),
      hot: new Color("#dd5f4c"),
    }),
    [],
  );
  // How brightly each lamp of the dock flares, and how many answers it has shown.
  const flares = useRef({
    flash: { ok: 0, client: 0, server: 0 },
    seen: { ok: 0, client: 0, server: 0 },
  });
  const [dockX, dockZ] = places.get(DOCK) ?? [0, 0];
  const lamps = [
    ["ok", -0.55],
    ["client", 0],
    ["server", 0.55],
  ] as const;

  useFrame((_, delta) => {
    const { dummy, colour } = tools;
    const { flash, seen } = flares.current;
    const { tick } = clock.current;
    const answers = { ok: ok.current, client: client.current, server: server.current };
    const counts = { way: 0, ok: 1, client: 1, server: 1 };
    const place = (
      mesh: InstancedMesh,
      index: number,
      at: readonly [number, number, number],
      scale: number,
      turn: number,
    ) => {
      dummy.position.set(...at);
      dummy.rotation.set(0, turn, 0);
      dummy.scale.setScalar(Math.max(1e-4, scale));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    };
    if (timeline && parcels.current) {
      const boxes = parcels.current;
      parcelsAt(timeline, tick, places, ({ x, y, z, scale, look, method }) => {
        const mesh = look === "way" ? boxes : answers[look];
        if (!mesh || counts[look] >= PARCELS) return;
        place(mesh, counts[look], [x, y, z], scale * 1.35, look === "way" ? 0 : tick);
        if (look === "way")
          boxes.setColorAt(counts.way, colour.set(methodColours[method] ?? "#fff"));
        else mesh.setColorAt(counts[look], colour.set(lampColours[look]));
        counts[look] += 1;
      });
    }
    // The lamps of the dock: each flares when an answer of its kind comes back.
    const lit = timeline ? lampsAt(timeline, tick) : { ok: 0, client: 0, server: 0 };
    for (const [kind, side] of lamps) {
      if (lit[kind] > seen[kind]) flash[kind] = 1;
      seen[kind] = lit[kind];
      flash[kind] = Math.max(0, flash[kind] - Math.min(delta, 0.05) * 2.2);
      const mesh = answers[kind];
      if (!mesh) continue;
      place(
        mesh,
        0,
        [dockX + 0.45, 1.98, dockZ - 1.12 + side * 0.82],
        1.15 + flash[kind] * 0.75,
        Math.PI / 4,
      );
      colour.set(lampColours[kind]).multiplyScalar(lit[kind] > 0 ? 1 : 0.55);
      mesh.setColorAt(0, colour);
    }
    for (const [kind, mesh] of Object.entries({ way: parcels.current, ...answers })) {
      if (!mesh) continue;
      mesh.count = counts[kind as keyof typeof counts];
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    if (heat.current) {
      const mesh = heat.current;
      floor.nodes.forEach((node, index) => {
        const [x, z] = places.get(node.id) ?? [0, 0];
        const load = timeline?.meters[node.id]?.load[Math.floor(tick)] ?? 0;
        const isDown =
          timeline !== undefined &&
          failures.some((failure) => failure.node === node.id && failure.fromTick <= tick);
        const high = node.kind === "dock" ? 0.0001 : isDown ? 1.5 : 0.06 + load * 1.3;
        dummy.position.set(x + 0.78, high / 2, z - 0.72);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(node.kind === "dock" ? 0.0001 : 0.16, high, 0.16);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
        if (isDown) colour.set(Math.floor(seconds() * 3) % 2 === 0 ? "#dd5f4c" : "#5a4a42");
        else if (load < 0.5) colour.lerpColors(tools.cool, tools.warm, load * 2);
        else colour.lerpColors(tools.warm, tools.hot, load * 2 - 1);
        mesh.setColorAt(index, colour);
      });
      mesh.count = floor.nodes.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  const unit = useMemo(() => parcelShape, [parcelShape]);

  return (
    <>
      <instancedMesh ref={parcels} args={[unit, clay, PARCELS]} frustumCulled={false} castShadow />
      <instancedMesh ref={ok} args={[shapes.ok, clay, PARCELS]} frustumCulled={false} />
      <instancedMesh ref={client} args={[shapes.client, clay, PARCELS]} frustumCulled={false} />
      <instancedMesh ref={server} args={[shapes.server, clay, PARCELS]} frustumCulled={false} />
      <HeatColumns meshRef={heat} />
      <Instances
        geometry={post}
        material={clay}
        items={lamps.map(([, side]) => ({ at: [dockX + 0.45, 0, dockZ - 1.12 + side * 0.82] }))}
        castShadow
      />
    </>
  );
}

function HeatColumns({ meshRef }: { meshRef: RefObject<InstancedMesh | null> }) {
  const paint = useToon();

  return (
    <instancedMesh ref={meshRef} args={[undefined, paint, 24]} frustumCulled={false} castShadow>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

// A turning ring under the machine or the pad that the learner is working on.
function Marker({ at }: { at: readonly [number, number] }) {
  const paint = useToon({ color: "#c96f4a" });
  const ref = useRef<Group>(null);

  useFrame(() => {
    if (ref.current) ref.current.rotation.y = seconds() * 0.5;
  });

  return (
    <group ref={ref} position={[at[0], 0.06, at[1]]}>
      <mesh rotation-x={-Math.PI / 2} material={paint}>
        <ringGeometry args={[0.92, 1.02, 6]} />
      </mesh>
    </group>
  );
}

type FloorStage = {
  stage: "floor";
  blueprint: Blueprint;
  floor: Floor;
  timeline: Timeline | undefined;
  failures: readonly Failure[];
  selected: string | undefined;
};

function FloorWorld({
  world,
  clock,
  onPick,
}: {
  world: FloorStage;
  clock: RefObject<ShiftClock>;
  onPick: (id: string) => void;
}) {
  const { blueprint, floor, timeline, failures, selected } = world;
  const clay = useToon({ vertexColors: true });
  const half = yardOf(blueprint);
  const paving = useModel(() => yard(half));
  const mark = useModel(padMark);
  const belts = useMemo(() => beltsOf(blueprint, floor), [blueprint, floor]);
  const empty = blueprint.pads.filter((pad) => !floor.nodes.some((node) => node.id === pad.id));
  const place = selected === undefined ? undefined : placesOf(blueprint).get(selected);

  return (
    <>
      <mesh geometry={paving} material={clay} position-y={0.04} receiveShadow castShadow />
      <Belts belts={belts} />
      {KINDS.map((kind) => (
        <Machines
          key={kind}
          kind={kind}
          blueprint={blueprint}
          floor={floor}
          clock={clock}
          timeline={timeline}
          onPick={onPick}
        />
      ))}
      <Instances
        geometry={mark}
        material={clay}
        items={empty.map((pad) => {
          const [x, z] = spotOf(blueprint, pad);

          return { at: [x, 0.05, z] };
        })}
        capacity={8}
        bob={(index, at) => 0.05 + Math.sin(at * 2.4 + index) * 0.04}
        onPick={(index) => {
          const id = empty.at(index)?.id;
          if (id !== undefined) onPick(id);
        }}
      />
      {place && <Marker at={place} />}
      <ShiftLife
        blueprint={blueprint}
        floor={floor}
        timeline={timeline}
        clock={clock}
        failures={failures}
      />
      <Grounds
        radius={Math.hypot(half[0], half[1]) * 0.92 + 1.6}
        back={Math.hypot(half[0], half[1]) * 0.35 + half[1] * 0.75 + 1.2}
      />
    </>
  );
}

type RacksStage = {
  stage: "racks";
  racks: readonly RackView[];
  walk: Walk | undefined;
  // Whether the plan uses an index: the cabinet of cards stands there.
  hasIndex: boolean;
};

const BOXES = ["#d9a860", "#c98f5a", "#e2bd84"] as const;

function RacksWorld({ world }: { world: RacksStage }) {
  const { racks, walk, hasIndex } = world;
  const clay = useToon({ vertexColors: true });
  const paving = useModel(() => yard([6.1, 3.6]));
  const shelf = useModel(() => longShelf(9.1, rackTiers, TIER));
  const small = useModel(() => longShelf(2.6, 1, TIER));
  const cards = useModel(cabinet);
  const box = useModel(parcel);
  const bot = useModel(() => robot(robotPaints[0]));
  const ref = useRef<Group>(null);
  const started = useRef(0);
  const [arrived, setArrived] = useState<Walk>();

  useEffect(() => {
    started.current = seconds();
  }, [walk]);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const path = walk?.points ?? [[4.9, 1.4] as const];
    const share = walk ? Math.min(1, (seconds() - started.current) / walk.seconds) : 0;
    const [x, z] = along(path, share);
    const [nextX, nextZ] = along(path, Math.min(1, share + 0.01));
    const isMoving = share > 0 && share < 1;
    group.position.set(x, 0.04 + (isMoving ? Math.abs(Math.sin(seconds() * 9)) * 0.06 : 0), z);
    group.rotation.y = isMoving ? Math.atan2(nextX - x, nextZ - z) : 0.3;
    if (walk && share > 0.82 && arrived !== walk) setArrived(walk);
  });

  const isLit = walk !== undefined && arrived === walk;

  return (
    <>
      <mesh geometry={paving} material={clay} receiveShadow castShadow />
      <mesh geometry={shelf} material={clay} position={[0, 0, -1.2]} castShadow receiveShadow />
      <mesh
        geometry={small}
        material={clay}
        position={[-1.2, 0.04, 2.2]}
        castShadow
        receiveShadow
      />
      {hasIndex && (
        <mesh
          geometry={cards}
          material={clay}
          position={[CABINET[0], 0, CABINET[1] - 0.8]}
          castShadow
        />
      )}
      {racks.map((rack) => (
        <Instances
          key={rack.name}
          geometry={box}
          material={clay}
          items={rack.boxes.map(([x, y, z], index): Item => {
            const isPicked = isLit && rack.picked.includes(index);

            return {
              at: [x, y + (isPicked ? 0.06 : 0), z + (isPicked ? 0.34 : 0)],
              scale: isPicked ? 1.5 : 1.28,
              turn: [0, isPicked ? 0.5 : 0, 0],
              colour: isPicked ? "#8fc46a" : BOXES[(index * 7) % BOXES.length],
            };
          })}
          ease={5}
          castShadow
        />
      ))}
      <group ref={ref} scale={1.35}>
        <mesh geometry={bot} material={clay} castShadow />
      </group>
      <Grounds radius={8.4} back={5.4} />
    </>
  );
}

type RaceStage = {
  stage: "race";
  play: RacePlay | undefined;
  // How many of the play's steps have been taken.
  step: number;
};

// What the race's tables say after a number of steps.
function raceAt(play: RacePlay | undefined, step: number) {
  const stockAfter = (count: number) => {
    if (count === 0) return 1;
    const table = play?.tables[count - 1]?.find(({ name }) => name === "stock");
    const column = table?.columns.indexOf("qty") ?? -1;

    return Number(table?.rows[0]?.[column] ?? 1);
  };
  const steps = play?.steps.slice(0, step) ?? [];
  const sold = steps.flatMap(({ robot }, index) =>
    stockAfter(index + 1) < stockAfter(index) ? [robot] : [],
  );

  return { stock: stockAfter(step), sold, active: steps.at(-1)?.robot };
}

function RaceWorld({ world }: { world: RaceStage }) {
  const clay = useToon({ vertexColors: true });
  const light = useLantern({ color: "#ffffff", brightness: 1, edge: 0.5 });
  const paving = useModel(() => yard([5.2, 3.4]));
  const counter = useModel(pedestal);
  const good = useModel(lampGood);
  const bots = [useModel(() => robot(robotPaints[0])), useModel(() => robot(robotPaints[1]))];
  const { stock, sold, active } = raceAt(world.play, world.step);
  const isOversold = stock < 0;

  return (
    <>
      <mesh geometry={paving} material={clay} receiveShadow castShadow />
      <mesh geometry={counter} material={clay} scale={1.4} castShadow receiveShadow />
      {bots.map((shape, index) => {
        const side = index === 0 ? -1 : 1;
        const isNear = active === index;

        return (
          <Instances
            key={side}
            geometry={shape}
            material={clay}
            items={[
              {
                at: [side * (isNear ? 1.5 : 2.9), 0.02, 0.6],
                turn: [0, (-side * Math.PI) / 2.6, 0],
                scale: 1.9,
              },
            ]}
            ease={4}
            castShadow
            bob={(_, at) => (isNear ? Math.abs(Math.sin(at * 5)) * 0.08 : 0)}
          />
        );
      })}
      <Instances
        geometry={good}
        material={light}
        items={[
          // The lamp on the counter, until the first robot takes it; then one over each robot that
          // sold one: the second is a lamp that was never there.
          { at: [0, 1.48, 0], scale: sold.length === 0 ? 1.7 : 0, colour: "#f7c766" },
          ...[0, 1].map((order): Item => {
            const owner = sold.at(order);
            const side = owner === 0 ? -1 : 1;

            return {
              at: [owner === undefined ? 0 : side * 2.2, owner === undefined ? 1.5 : 2.35, 0.6],
              scale: owner === undefined ? 0 : 1.5,
              colour: order === 1 || isOversold ? "#dd5f4c" : "#f7c766",
            };
          }),
        ]}
        ease={4}
        bob={(index, at) => Math.sin(at * 2 + index) * 0.05}
      />
      <Grounds radius={7.6} back={5} />
    </>
  );
}

type WarehouseWorld = FloorStage | RacksStage | RaceStage;

export type WarehouseSceneProps = SceneProps & {
  world: WarehouseWorld;
  circle: number;
  clock: RefObject<ShiftClock>;
  // The page's labels, kept over the machines and the shelves.
  labels?: { layer: RefObject<HTMLElement | null>; points: readonly LabelPoint[] };
  onPick?: (id: string) => void;
};

const pickNothing = () => undefined;

export function WarehouseScene({
  world,
  circle,
  clock,
  labels,
  onPick = pickNothing,
  frameloop,
  hasEffects,
  onReady,
  onFail,
}: WarehouseSceneProps) {
  // The framing is the blueprint's: a machine placed must not move the camera.
  const blueprint = world.stage === "floor" ? world.blueprint : undefined;
  const framing = useMemo(
    () => (blueprint ? yardFraming(yardOf(blueprint)) : racksFraming),
    [blueprint],
  );

  return (
    <GameStage
      frameloop={frameloop}
      framing={framing}
      circle={circle}
      hasEffects={hasEffects}
      reach={framing.viewWidth * 0.72}
      onReady={onReady}
      onFail={onFail}
    >
      {world.stage === "floor" && <FloorWorld world={world} clock={clock} onPick={onPick} />}
      {world.stage === "racks" && <RacksWorld world={world} />}
      {world.stage === "race" && <RaceWorld world={world} />}
      {labels && <LabelTracker layer={labels.layer} points={labels.points} />}
    </GameStage>
  );
}
