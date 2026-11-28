import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface RouterNode {
  id: string;
  label: string;
  ip: string;
  x: number;
  y: number;
}

export interface RouterEdge {
  from: string;
  to: string;
  broken?: boolean;
}

export interface PacketLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  domain: string;
  dnsRecords: Array<{ domain: string; ip: string }>;
  nodes: RouterNode[];
  edges: RouterEdge[];
  startNode: string;
  goalNode: string;
  parHops: number;
  hints: [string, string, string];
  referenceRoute: string[];
  isProcedural?: boolean;
}

export function isEdgeActive(edges: readonly RouterEdge[], a: string, b: string): boolean {
  return edges.some(
    (e) => !e.broken && ((e.from === a && e.to === b) || (e.from === b && e.to === a))
  );
}

export function findShortestRoute(level: PacketLevel): string[] | null {
  const queue: string[][] = [[level.startNode]];
  const visited = new Set<string>([level.startNode]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const tail = path[path.length - 1]!;
    if (tail === level.goalNode) return path;
    for (const node of level.nodes) {
      if (!visited.has(node.id) && isEdgeActive(level.edges, tail, node.id)) {
        visited.add(node.id);
        queue.push([...path, node.id]);
      }
    }
  }
  return null;
}

export function verifyPacketMission(
  level: PacketLevel,
  chosenIp: string,
  route: string[]
): { ok: boolean; error?: string; stars: 1 | 2 | 3 } {
  const expectedIp = level.dnsRecords.find((r) => r.domain === level.domain)?.ip;
  if (!expectedIp || chosenIp !== expectedIp) {
    return { ok: false, error: `Avval DNS jadvalidan "${level.domain}" IP-manzilini toʻgʻri tanlang.`, stars: 1 };
  }
  if (route.length === 0 || route[0] !== level.startNode) {
    return { ok: false, error: 'Marshrut mijoz qurilmasidan boshlanishi shart.', stars: 1 };
  }
  for (let i = 1; i < route.length; i += 1) {
    if (!isEdgeActive(level.edges, route[i - 1]!, route[i]!)) {
      return { ok: false, error: `${route[i - 1]} va ${route[i]} orasida faol liniya yoʻq.`, stars: 1 };
    }
  }
  if (route[route.length - 1] !== level.goalNode) {
    return { ok: false, error: 'Paket hali manzil serverga yetib bormadi.', stars: 1 };
  }
  const hops = route.length - 1;
  const stars: 1 | 2 | 3 = hops <= level.parHops ? 3 : hops <= level.parHops + 1 ? 2 : 1;
  return { ok: true, stars };
}

const BASE_NODES: RouterNode[] = [
  { id: 'C', label: 'Mijoz', ip: '192.168.1.10', x: 60, y: 150 },
  { id: 'R1', label: 'R1', ip: '10.0.1.1', x: 190, y: 65 },
  { id: 'R2', label: 'R2', ip: '10.0.2.1', x: 190, y: 235 },
  { id: 'R3', label: 'R3', ip: '172.16.0.4', x: 340, y: 65 },
  { id: 'R4', label: 'R4', ip: '172.16.0.8', x: 340, y: 235 },
  { id: 'S', label: 'Server', ip: '93.184.216.34', x: 470, y: 150 },
];

export function generateSeededPacketLevel(seed: string, order: number): PacketLevel {
  const rng = createSeededRng(seed);
  const topBroken = rng() > 0.5;
  const edges: RouterEdge[] = [
    { from: 'C', to: 'R1', broken: topBroken },
    { from: 'C', to: 'R2' },
    { from: 'R1', to: 'R3' },
    { from: 'R1', to: 'R2' },
    { from: 'R2', to: 'R4' },
    { from: 'R3', to: 'R4' },
    { from: 'R3', to: 'S', broken: !topBroken },
    { from: 'R4', to: 'S' },
  ];
  const draft: PacketLevel = {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik tarmoq marshruti' : `Tarmoq sinovi #${order}`,
    tier: 'qiyin',
    domain: 'akademiya.uz',
    dnsRecords: [
      { domain: 'akademiya.uz', ip: '93.184.216.34' },
      { domain: 'kutubxona.uz', ip: '198.51.100.12' },
      { domain: 'pochta.uz', ip: '203.0.113.45' },
    ],
    nodes: BASE_NODES,
    edges,
    startNode: 'C',
    goalNode: 'S',
    parHops: 3,
    hints: [
      'Avval DNS jadvalidan domenning haqiqiy IP-manzilini tanlang.',
      'Uzilgan (qizil) chiziqlarni aylanib oʻting.',
      'Eng qisqa faol yoʻl 3 ta sakrashdan (hop) iborat.',
    ],
    referenceRoute: [],
    isProcedural: true,
  };
  const shortest = findShortestRoute(draft) ?? ['C', 'R2', 'R4', 'S'];
  draft.referenceRoute = shortest;
  draft.parHops = shortest.length - 1;
  return draft;
}
