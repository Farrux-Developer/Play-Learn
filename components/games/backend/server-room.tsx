import { backendStages } from "@/content/games/backend";
import type { Packet, Run, StageKind } from "@/lib/games/backend/simulate";
import { QUEUE_LIMIT, SERVER_SPEEDS } from "@/lib/games/backend/simulate";
import { type Request, bots } from "@/lib/games/backend/traffic";

// The server room of Server Dispatcher, in the 480 by 270 units of every game's stage: the
// clients on the left, what the stage is about in the middle, and where requests end on the right.
// Requests are dots, placed for one moment of the run, `time`, in ticks. Pure, so the server draws
// it as the game's still picture. Decoration: the stage says in words what it shows.

type Point = readonly [number, number];

const SERVICES = ["menu", "orders", "notFound"] as const;
const SERVICE_Y = [62, 135, 208] as const;
const SERVER_Y = [62, 135, 208] as const;
const RIGHT = 392;
const BIN: Point = [208, 236];
const LIMIT_BIN: Point = [116, 236];

function hubOf(kind: StageKind): Point {
  return kind === "route" ? [184, 135] : kind === "cache" ? [196, 135] : [208, 135];
}

const LIMIT: Point = [116, 135];
const CACHE: Point = [336, 70];
const DATABASE: Point = [380, 196];

function clientsOf(traffic: readonly Request[]): string[] {
  return [...new Set(traffic.map((request) => request.client))].sort(
    (a, b) => Number(bots.includes(a)) - Number(bots.includes(b)) || a.localeCompare(b),
  );
}

function clientY(index: number, count: number): number {
  const gap = Math.min(34, 220 / Math.max(1, count - 1));

  return 135 + (index - (count - 1) / 2) * gap;
}

const lerp = (from: Point, to: Point, share: number): Point => {
  const s = Math.min(1, Math.max(0, share));

  return [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s];
};

// A small pile of dots: the `index`-th place of a grid of six columns that grows from `origin`.
// It holds three rows; the requests past them are counted beside it instead.
const COLUMNS = 6;
const PILE = COLUMNS * 3;

function pile(origin: Point, index: number): Point {
  return [origin[0] - 25 + (index % COLUMNS) * 10, origin[1] - 8 + Math.floor(index / COLUMNS) * 9];
}

function targetOf(kind: StageKind, packet: Packet): Point {
  if (packet.outcome === "rejected") return LIMIT_BIN;
  if (packet.outcome === "dropped") return BIN;
  if (kind === "route") {
    const index = Math.max(0, SERVICES.indexOf(packet.target as (typeof SERVICES)[number]));

    return [RIGHT, SERVICE_Y[index] ?? 208];
  }
  if (kind === "cache") return packet.viaDb ? DATABASE : CACHE;

  return [RIGHT, SERVER_Y[Number(packet.target)] ?? 135];
}

type Placed = { packet: Packet; at: Point; settled: boolean };

// A pile that grew past its three rows: where it is, and how many it could not show.
type Overflow = { at: Point; count: number };

// Where every packet is at `time`, or nothing when it has not arrived or is already answered.
function place(
  kind: StageKind,
  run: Run,
  from: Map<string, Point>,
  time: number,
): { placed: Placed[]; overflows: Overflow[] } {
  const hub = hubOf(kind);
  const placed: Placed[] = [];
  const piles = new Map<string, { at: Point; size: number }>();
  for (const packet of run.packets) {
    if (time < packet.arrival) continue;
    const start = from.get(packet.client) ?? [40, 135];
    const lost = packet.outcome !== "served";
    const gate = kind === "ddos" ? LIMIT : hub;
    const step = time - packet.arrival;
    // The first tick takes it from its client to the router, the balancer or the limit.
    if (step < 1) {
      placed.push({ packet, at: lerp(start, gate, step), settled: false });
      continue;
    }
    // Lost requests and wrongly routed ones stay where they ended, so the end of a run shows them.
    const keeps = lost || kind === "route";
    if (time >= packet.finish && !keeps) continue;
    const target = targetOf(kind, packet);
    const travel = packet.outcome === "rejected" ? step - 1 : step - 1 - (kind === "ddos" ? 1 : 0);
    if (kind === "ddos" && packet.outcome !== "rejected" && step < 2) {
      placed.push({ packet, at: lerp(LIMIT, hub, step - 1), settled: false });
      continue;
    }
    if (travel < 1 && !(kind === "cache" && !packet.viaDb)) {
      placed.push({ packet, at: lerp(hub, target, travel), settled: false });
      continue;
    }
    // A server's queue shows as its slots, not as dots.
    if (!lost && (kind === "balance" || kind === "ddos")) continue;
    const key = `${packet.outcome === "served" || kind === "route" ? "" : packet.outcome}${String(target)}`;
    const heap = piles.get(key) ?? { at: target, size: 0 };
    piles.set(key, { at: target, size: heap.size + 1 });
    if (heap.size < PILE) placed.push({ packet, at: pile(target, heap.size), settled: true });
  }
  const overflows = [...piles.values()]
    .filter((heap) => heap.size > PILE)
    .map((heap) => ({ at: heap.at, count: heap.size - PILE }));

  return { placed, overflows };
}

function Label({
  at,
  text,
  anchor = "middle",
}: {
  at: Point;
  text: string;
  anchor?: "middle" | "start";
}) {
  return (
    <text
      x={at[0]}
      y={at[1]}
      textAnchor={anchor}
      className="fill-foreground font-mono"
      fontSize="11"
    >
      {text}
    </text>
  );
}

function Box({ at, label, wide = 64 }: { at: Point; label: string; wide?: number }) {
  return (
    <g>
      <rect
        x={at[0] - wide / 2}
        y={at[1] - 22}
        width={wide}
        height={44}
        rx="8"
        className="fill-card stroke-border"
        strokeWidth="1.5"
      />
      <Label at={[at[0], at[1] + 34]} text={label} />
    </g>
  );
}

function Client({ at, isBot }: { at: Point; isBot: boolean }) {
  return (
    <g transform={`translate(${String(at[0])} ${String(at[1])})`}>
      <rect
        x="-11"
        y="-8"
        width="22"
        height="14"
        rx="2"
        className={isBot ? "fill-secondary" : "fill-island-backend"}
      />
      <rect x="-14" y="6" width="28" height="3" rx="1" className="fill-foreground/60" />
    </g>
  );
}

function Server({ at, speed, waiting }: { at: Point; speed: number; waiting: number }) {
  const slow = speed > 2;

  return (
    <g>
      <rect
        x={at[0] - 40}
        y={at[1] - 20}
        width="80"
        height="40"
        rx="6"
        className={slow ? "fill-muted stroke-border" : "fill-card stroke-border"}
        strokeWidth="1.5"
        strokeDasharray={slow ? "4 3" : undefined}
      />
      {Array.from({ length: QUEUE_LIMIT }, (_, slot) => (
        <rect
          key={slot}
          x={at[0] - 66}
          y={at[1] - 19 + slot * 10}
          width="16"
          height="8"
          rx="2"
          className={slot < waiting ? "fill-warning" : "fill-background stroke-border"}
        />
      ))}
    </g>
  );
}

function Database({ at }: { at: Point }) {
  const [x, y] = at;

  return (
    <g>
      <path
        d={`M${String(x - 26)} ${String(y - 18)} v36 a26 8 0 0 0 52 0 v-36`}
        className="fill-card stroke-border"
        strokeWidth="1.5"
      />
      <ellipse
        cx={x}
        cy={y - 18}
        rx="26"
        ry="8"
        className="fill-muted stroke-border"
        strokeWidth="1.5"
      />
      <Label at={[x, y + 40]} text="db" />
    </g>
  );
}

export type ServerRoomProps = {
  kind: StageKind;
  traffic: readonly Request[];
  run: Run | null;
  // The moment of the run to show, in ticks.
  time: number;
};

export function ServerRoom({ kind, traffic, run, time }: ServerRoomProps) {
  const clients = clientsOf(traffic);
  const from = new Map<string, Point>(
    clients.map((client, index) => [client, [40, clientY(index, clients.length)]]),
  );
  const hub = hubOf(kind);
  const { placed, overflows } = run ? place(kind, run, from, time) : { placed: [], overflows: [] };
  const waitingAt = (server: number) =>
    run?.packets.filter(
      (packet) =>
        packet.outcome === "served" &&
        packet.target === String(server) &&
        packet.arrival + (kind === "ddos" ? 2 : 1) <= time &&
        time < packet.finish,
    ).length ?? 0;

  return (
    <svg viewBox="0 0 480 270" aria-hidden="true" className="absolute inset-0 size-full">
      <rect width="480" height="270" className="fill-muted" />
      <g className="stroke-border" strokeWidth="1.5" strokeDasharray="3 4">
        {clients.map((client) => {
          const at = from.get(client) ?? hub;

          return (
            <line
              key={client}
              x1={at[0] + 14}
              y1={at[1]}
              x2={kind === "ddos" ? LIMIT[0] : hub[0]}
              y2={kind === "ddos" ? LIMIT[1] : hub[1]}
            />
          );
        })}
        {kind === "route" &&
          SERVICE_Y.map((y) => <line key={y} x1={hub[0]} y1={hub[1]} x2={RIGHT - 32} y2={y} />)}
        {kind === "cache" && (
          <>
            <line x1={hub[0]} y1={hub[1]} x2={CACHE[0]} y2={CACHE[1]} />
            <line x1={hub[0]} y1={hub[1]} x2={DATABASE[0]} y2={DATABASE[1]} />
          </>
        )}
        {(kind === "balance" || kind === "ddos") &&
          SERVER_Y.map((y) => <line key={y} x1={hub[0]} y1={hub[1]} x2={RIGHT - 66} y2={y} />)}
        {kind === "ddos" && <line x1={LIMIT[0]} y1={LIMIT[1]} x2={hub[0]} y2={hub[1]} />}
      </g>
      {clients.map((client) => (
        <Client key={client} at={from.get(client) ?? hub} isBot={bots.includes(client)} />
      ))}
      {kind === "route" &&
        SERVICES.map((service, index) => (
          <Box key={service} at={[RIGHT, SERVICE_Y[index] ?? 0]} label={service} wide={72} />
        ))}
      {kind === "cache" && (
        <>
          <Box at={CACHE} label="cache" />
          <Database at={DATABASE} />
        </>
      )}
      {(kind === "balance" || kind === "ddos") &&
        SERVER_SPEEDS.map((speed, index) => (
          <g key={index}>
            <Server at={[RIGHT, SERVER_Y[index] ?? 0]} speed={speed} waiting={waitingAt(index)} />
            <Label at={[RIGHT, (SERVER_Y[index] ?? 0) + 4]} text={String(index)} />
          </g>
        ))}
      {kind === "ddos" && (
        <g>
          <rect
            x={LIMIT[0] - 6}
            y={LIMIT[1] - 30}
            width="12"
            height="60"
            rx="3"
            className="fill-warning"
          />
          <Label at={[LIMIT_BIN[0], LIMIT_BIN[1] + 28]} text="429" />
        </g>
      )}
      {(kind === "balance" || kind === "ddos") && (
        <path
          d={`M${String(BIN[0] - 7)} ${String(BIN[1] + 22)} l14 0`}
          className="stroke-destructive"
          strokeWidth="2"
        />
      )}
      <g transform={`translate(${String(hub[0])} ${String(hub[1])})`}>
        {kind === "route" ? (
          <rect
            x="-16"
            y="-16"
            width="32"
            height="32"
            rx="4"
            transform="rotate(45)"
            className="fill-primary"
          />
        ) : kind === "cache" ? (
          <rect x="-20" y="-24" width="40" height="48" rx="6" className="fill-primary" />
        ) : (
          <circle r="18" className="fill-primary" />
        )}
      </g>
      {overflows.map(({ at, count }) => (
        <Label
          key={`${String(at[0])} ${String(at[1])}`}
          at={[at[0] + 34, at[1] + 4]}
          text={`+${String(count)}`}
          anchor="start"
        />
      ))}
      {placed.map(({ packet, at, settled }) => {
        const lost = packet.outcome === "dropped" || packet.outcome === "rejected";
        const wrong = packet.outcome === "wrong";

        return (
          <g key={packet.id} data-outcome={settled ? packet.outcome : undefined}>
            {wrong && settled && (
              <circle
                cx={at[0]}
                cy={at[1]}
                r="6.5"
                fill="none"
                className="stroke-foreground"
                strokeWidth="1.5"
              />
            )}
            <circle
              cx={at[0]}
              cy={at[1]}
              r="3.5"
              className={
                lost && settled
                  ? "fill-destructive"
                  : bots.includes(packet.client)
                    ? "fill-secondary"
                    : "fill-foreground"
              }
            />
          </g>
        );
      })}
    </svg>
  );
}

// The game's still picture: the first stage's room before any traffic.
export function ServerRoomPicture() {
  const [first] = backendStages;

  return <ServerRoom kind={first.kind} traffic={first.traffic} run={null} time={0} />;
}
