// Where the things of Warehouse-Server stand and how a shift moves them: the yard, the belts between
// the machines, and where each parcel is at a moment of the shift. Pure, without React or Three.js:
// the still picture and the 3D scene draw the same numbers, and Node tests them.

import { returnHeight, droppedHeight } from "@/lib/games/motion";
import type { SqlMission } from "@/content/warehouse-schema";
import {
  type Belt,
  type Blueprint,
  type Cell,
  DOCK,
  type Floor,
} from "@/lib/games/warehouse/layout";
import type { PlanStep } from "@/lib/games/warehouse/sql-floor";
import { type Timeline, causes } from "@/lib/games/warehouse/timeline";
import { type Framing, frame } from "@/lib/scene-kit/camera";

// From one cell of the blueprint to the next, in the scene's units.
const CELL = 2;
// How high the belts run.
export const BELT_Y = 0.34;

export type Spot = readonly [x: number, z: number];

// The middle of a cell: the blueprint's middle is the yard's.
export function spotOf({ cols, rows }: Blueprint, { col, row }: Cell): Spot {
  return [(col - (cols - 1) / 2) * CELL, (row - (rows - 1) / 2) * CELL];
}

// Half the yard's paving, across and away.
export const yardOf = ({ cols, rows }: Blueprint): Spot => [
  ((cols - 1) / 2) * CELL + 1.5,
  ((rows - 1) / 2) * CELL + 1.35,
];

const YAW = 0.42;

export function yardFraming(half: Spot): Framing {
  const across = 2 * (half[0] * Math.cos(YAW) + half[1] * Math.sin(YAW));

  return frame({
    target: [0, 0.6, -0.2],
    distance: 30,
    elevation: 0.62,
    yaw: YAW,
    viewWidth: Math.max(12.6, across + 0.9),
    zoom: { min: 0.8, max: 2.4 },
  });
}

export const racksFraming = frame({
  target: [0, 1.25, 0],
  distance: 30,
  elevation: 0.5,
  yaw: 0.34,
  viewWidth: 12.4,
  zoom: { min: 0.8, max: 2.4 },
});

// The way of a belt: along its row, then across just before the machine it leads to, so that belts
// that leave one machine share their start.
function beltPath(from: Spot, to: Spot): Spot[] {
  if (Math.abs(from[1] - to[1]) < 1e-6 || Math.abs(from[0] - to[0]) < 1e-6) return [from, to];
  const turn = to[0] - Math.sign(to[0] - from[0]) * (CELL / 2);

  return [from, [turn, from[1]], [turn, to[1]], to];
}

export const lengthOf = (path: readonly Spot[]) =>
  path
    .slice(1)
    .reduce((sum, [x, z], index) => sum + Math.hypot(x - path[index][0], z - path[index][1]), 0);

// The point a share of the way along a path.
export function along(path: readonly Spot[], share: number): Spot {
  let left = Math.min(1, Math.max(0, share)) * lengthOf(path);
  for (let index = 1; index < path.length; index += 1) {
    const [a, b] = [path[index - 1], path[index]];
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= span || index === path.length - 1) {
      const t = span === 0 ? 1 : Math.min(1, left / span);

      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    left -= span;
  }

  return path[0] ?? [0, 0];
}

export type BeltView = { path: Spot[]; isRunning: boolean };

export function beltsOf(blueprint: Blueprint, floor: Floor): BeltView[] {
  const places = new Map<string, Spot>(
    [...blueprint.fixtures, ...blueprint.pads].map((place) => [place.id, spotOf(blueprint, place)]),
  );
  const isRunning = ([from, to]: Belt) => floor.belts.some(([a, b]) => a === from && b === to);

  return blueprint.belts.flatMap((belt) => {
    const [from, to] = [places.get(belt[0]), places.get(belt[1])];

    return from && to ? [{ path: beltPath(from, to), isRunning: isRunning(belt) }] : [];
  });
}

// Every place by its id, as the parcels need it.
export const placesOf = (blueprint: Blueprint): ReadonlyMap<string, Spot> =>
  new Map(
    [...blueprint.fixtures, ...blueprint.pads].map((place) => [place.id, spotOf(blueprint, place)]),
  );

// How a parcel looks at a moment: on its way (coloured by its method), or an answer flying back
// (coloured by its status), or lost on the floor.
export type ParcelLook = "way" | "ok" | "client" | "server";

export type ParcelView = {
  x: number;
  y: number;
  z: number;
  scale: number;
  look: ParcelLook;
  method: number;
};

// Ticks the answer takes to fly back to the dock, and a lost parcel to fade, on screen.
const FLIGHT = 5;
const LOST = new Set(["full", "down"].map((cause) => causes.findIndex((known) => known === cause)));

export const lookOf = (status: number): Exclude<ParcelLook, "way"> =>
  status >= 500 ? "server" : status >= 400 ? "client" : "ok";

// Calls `show` for every parcel that is on the floor at `tick` (a fraction of a tick too), with one
// object that it reuses. Parcels come in the order they arrived, so those that wait stand in line.
export function parcelsAt(
  timeline: Timeline,
  tick: number,
  places: ReadonlyMap<string, Spot>,
  show: (parcel: ParcelView) => void,
): void {
  const parcel: ParcelView = { x: 0, y: 0, z: 0, scale: 1, look: "way", method: 0 };
  const line = new Map<string, number>();
  const dock = places.get(DOCK) ?? [0, 0];
  for (let index = 0; index < timeline.count; index += 1) {
    const arrival = timeline.arrival[index] ?? 0;
    if (arrival > tick) continue;
    const first = timeline.first[index] ?? 0;
    const last = timeline.first[index + 1] ?? first;
    const done = last > first ? (timeline.stopEnd[last - 1] ?? arrival) : arrival;
    if (tick > Math.max(done, timeline.finish[index] ?? 0) + FLIGHT) continue;
    parcel.method = timeline.method[index] ?? 0;
    parcel.look = "way";
    parcel.scale = 1;
    let spot: Spot = dock;
    let left = arrival;
    let isShown = false;
    for (let stop = first; stop < last; stop += 1) {
      const node = timeline.nodes[timeline.stopNode[stop] ?? 0] ?? DOCK;
      const to = places.get(node) ?? spot;
      const at = timeline.stopAt[stop] ?? 0;
      const start = timeline.stopStart[stop] ?? 0;
      const end = timeline.stopEnd[stop] ?? 0;
      if (tick < at) {
        const [x, z] = along(beltPath(spot, to), (tick - left) / Math.max(0.001, at - left));
        parcel.x = x;
        parcel.y = BELT_Y + 0.16;
        parcel.z = z;
        isShown = true;
        break;
      }
      if (tick < start) {
        // In line: rows of five, back along the belt and then out to the side.
        const place = line.get(node) ?? 0;
        line.set(node, place + 1);
        parcel.x = to[0] - 0.62 - (place % 5) * 0.26;
        parcel.y = BELT_Y + 0.16 + Math.floor(place / 15) * 0.25;
        parcel.z = to[1] + (Math.floor(place / 5) % 3) * 0.28;
        isShown = true;
        break;
      }
      if (tick < end) {
        parcel.x = to[0];
        parcel.y = 1.05 + Math.sin(((tick - start) / Math.max(0.001, end - start)) * Math.PI) * 0.2;
        parcel.z = to[1];
        isShown = true;
        break;
      }
      spot = to;
      left = end;
    }
    if (!isShown) {
      const share = (tick - done) / FLIGHT;
      if (share < 0 || share > 1) continue;
      const status = timeline.status[index] ?? 0;
      parcel.look = lookOf(status);
      if (LOST.has(timeline.cause[index] ?? 0)) {
        // Off the belt and onto the paving.
        parcel.x = spot[0] - 0.5;
        parcel.y = droppedHeight(share, BELT_Y + 0.3);
        parcel.z = spot[1] + 0.35 + share * 0.45 + (index % 5) * 0.12;
        parcel.scale = 1 - share ** 4;
      } else {
        parcel.x = spot[0] + (dock[0] - spot[0]) * share;
        parcel.y = returnHeight(share);
        parcel.z = spot[1] + (dock[1] - spot[1]) * share;
        parcel.scale = 0.72;
      }
    }
    show(parcel);
  }
}

// How many answers of each kind are back at the dock by a moment.
export type Lamps = { ok: number; client: number; server: number };

export function lampsAt(timeline: Timeline, tick: number): Lamps {
  const lamps: Lamps = { ok: 0, client: 0, server: 0 };
  for (let index = 0; index < timeline.count; index += 1) {
    if ((timeline.finish[index] ?? 0) <= tick) lamps[lookOf(timeline.status[index] ?? 0)] += 1;
  }

  return lamps;
}

// The moment the last parcel is back, with its flight.
export const endOf = (timeline: Timeline) => timeline.end + FLIGHT;

// Ticks a second at speed 1: a short shift is slowed down so that each parcel can be followed, and
// a long one is over in about a quarter of a minute.
export const paceOf = (timeline: Timeline) => Math.min(60, Math.max(7, endOf(timeline) / 15));

// The racks of an SQL mission: its tables, each a shelf of boxes, one box a row.
export type RackView = {
  name: string;
  boxes: Spot3[];
  // The numbers of the rows the query brought, by the boxes' order.
  picked: number[];
};

type Spot3 = readonly [x: number, y: number, z: number];

// How many rows each table of the mission's database holds: the missions share one database of 4
// customers and 60 orders (content/games/warehouse.ts).
const ROWS: Readonly<Record<string, number>> = { customers: 4, orders: 60 };
export const TIER = 0.78;
export const rackTiers = 3;
const ACROSS = 20;

export const tablesOf = (mission: Pick<SqlMission, "setup">): string[] =>
  [...mission.setup.matchAll(/CREATE TABLE (\w+)/g)].flatMap(([, name]) => (name ? [name] : []));

export function racksOf(tables: readonly string[], picked: readonly number[]): RackView[] {
  return tables.map((name) => {
    const count = ROWS[name] ?? 0;
    const isLong = count > ACROSS;

    return {
      name,
      boxes: Array.from({ length: count }, (_, index): Spot3 => {
        if (!isLong) return [-2.1 + index * 0.62, 0.5, 2.2];
        const tier = rackTiers - 1 - Math.floor(index / ACROSS);

        return [((index % ACROSS) - (ACROSS - 1) / 2) * 0.44, 0.42 + tier * TIER, -1.2];
      }),
      picked: isLong ? picked.filter((id) => id >= 1 && id <= count).map((id) => id - 1) : [],
    };
  });
}

// The robot's way through the racks, as the database's plan says: the whole shelf when it scans,
// straight to the boxes when it searches, by way of the index's card cabinet when it has one.
export type Walk = { points: Spot[]; seconds: number };

export const CABINET: Spot = [-5.1, 0.7];
const HOME: Spot = [4.9, 1.4];

export function walkOf(plan: readonly PlanStep[], racks: readonly RackView[]): Walk {
  const points: Spot[] = [HOME];
  for (const step of plan) {
    const rack = racks.find(({ name }) => name.toLowerCase() === step.table.toLowerCase());
    if (!rack || rack.boxes.length === 0) continue;
    const front = (rack.boxes[0]?.[2] ?? 0) + (rack.boxes.length > ACROSS ? 1 : 0.75);
    const xs = rack.boxes.map(([x]) => x);
    const [left, right] = [Math.min(...xs), Math.max(...xs)];
    if (step.how === "scan") {
      // Tier by tier, from one end to the other and back.
      const tiers = rack.boxes.length > ACROSS ? rackTiers : 1;
      for (let tier = 0; tier < tiers; tier += 1) {
        points.push(tier % 2 === 0 ? [left, front] : [right, front]);
        points.push(tier % 2 === 0 ? [right, front] : [left, front]);
      }
    } else {
      if (step.index !== null) points.push(CABINET);
      const wanted = rack.picked.length > 0 ? rack.picked : rack.boxes.map((_, index) => index);
      const stops = [...new Set(wanted.map((index) => rack.boxes[index]?.[0] ?? 0))].sort(
        (a, b) => a - b,
      );
      const some = stops.filter((_, index) => index % Math.ceil(stops.length / 4) === 0);
      points.push(...some.map((x): Spot => [x, front]));
    }
  }
  if (points.length > 1) points.push(HOME);

  return { points, seconds: lengthOf(points) / 6.5 };
}
