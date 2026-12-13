// A shift's run as the page plays it: compact typed arrays instead of an object per parcel and per
// stop, so the boss's 3,000 parcels cross from the worker cheaply and the scene mutates its
// instances from them in the frame (Appendix B, risk 5). Pure, so Node tests it.

import type { Cause, Meter, Packet, Run, Visit } from "@/lib/games/warehouse/simulate";
import type { Method } from "@/lib/games/warehouse/traffic";

export const causes: readonly Cause[] = [
  "answered",
  "route",
  "guard",
  "limit",
  "full",
  "down",
  "noTarget",
  "noExit",
  "fault",
  "supplier",
  "unpaid",
];
export const methods: readonly Method[] = ["GET", "POST", "PUT", "DELETE"];

export type Timeline = {
  // The machines, by index: a stop's `node` and a parcel's `at` index into it.
  nodes: string[];
  count: number;
  // Per parcel.
  arrival: Uint32Array;
  finish: Uint32Array;
  status: Uint16Array;
  cause: Uint8Array;
  method: Uint8Array;
  // 1 for a customer's, 0 for a bot's.
  user: Uint8Array;
  at: Uint16Array;
  path: string[];
  body: string[];
  // The stops of parcel i are `first[i]` up to `first[i + 1]`.
  first: Uint32Array;
  stopNode: Uint16Array;
  stopAt: Uint32Array;
  stopStart: Uint32Array;
  stopEnd: Uint32Array;
  meters: Readonly<Partial<Record<string, Meter>>>;
  end: number;
};

export function timelineOf(run: Run): Timeline {
  const { packets } = run;
  const nodes: string[] = [];
  const indices = new Map<string, number>();
  const indexOf = (node: string) => {
    let index = indices.get(node);
    if (index === undefined) {
      index = nodes.length;
      nodes.push(node);
      indices.set(node, index);
    }

    return index;
  };
  const count = packets.length;
  const stops = packets.reduce((sum, packet) => sum + packet.trail.length, 0);
  const timeline: Timeline = {
    nodes,
    count,
    arrival: new Uint32Array(count),
    finish: new Uint32Array(count),
    status: new Uint16Array(count),
    cause: new Uint8Array(count),
    method: new Uint8Array(count),
    user: new Uint8Array(count),
    at: new Uint16Array(count),
    path: [],
    body: [],
    first: new Uint32Array(count + 1),
    stopNode: new Uint16Array(stops),
    stopAt: new Uint32Array(stops),
    stopStart: new Uint32Array(stops),
    stopEnd: new Uint32Array(stops),
    meters: run.meters,
    end: run.end,
  };
  let stop = 0;
  packets.forEach((packet: Packet, index) => {
    timeline.arrival[index] = packet.arrival;
    timeline.finish[index] = packet.finish;
    timeline.status[index] = packet.status;
    timeline.cause[index] = Math.max(0, causes.indexOf(packet.cause));
    timeline.method[index] = Math.max(
      0,
      methods.findIndex((method) => method === packet.method),
    );
    timeline.user[index] = packet.user ? 1 : 0;
    timeline.at[index] = indexOf(packet.at);
    timeline.path.push(packet.path);
    timeline.body.push(packet.body);
    timeline.first[index] = stop;
    for (const visit of packet.trail) {
      timeline.stopNode[stop] = indexOf(visit.node);
      timeline.stopAt[stop] = visit.at;
      timeline.stopStart[stop] = visit.start;
      timeline.stopEnd[stop] = visit.end;
      stop += 1;
    }
  });
  timeline.first[count] = stop;

  return timeline;
}

// A parcel's stops, for "Follow a parcel" and the run log.
export function stopsOf(timeline: Timeline, index: number): Visit[] {
  const from = timeline.first[index] ?? 0;
  const to = timeline.first[index + 1] ?? from;

  return Array.from({ length: to - from }, (_, offset) => {
    const stop = from + offset;

    return {
      node: timeline.nodes[timeline.stopNode[stop] ?? 0] ?? "",
      at: timeline.stopAt[stop] ?? 0,
      start: timeline.stopStart[stop] ?? 0,
      end: timeline.stopEnd[stop] ?? 0,
    };
  });
}
