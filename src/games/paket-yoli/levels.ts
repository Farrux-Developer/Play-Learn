import { getDailySeed } from '../rng';
import {
  findShortestRoute,
  generateSeededPacketLevel,
  type PacketLevel,
  type RouterEdge,
} from './engine';

const NODES = [
  { id: 'C', label: 'Mijoz', ip: '192.168.1.10', x: 60, y: 150 },
  { id: 'R1', label: 'R1', ip: '10.0.1.1', x: 190, y: 65 },
  { id: 'R2', label: 'R2', ip: '10.0.2.1', x: 190, y: 235 },
  { id: 'R3', label: 'R3', ip: '172.16.0.4', x: 340, y: 65 },
  { id: 'R4', label: 'R4', ip: '172.16.0.8', x: 340, y: 235 },
  { id: 'S', label: 'Server', ip: '93.184.216.34', x: 470, y: 150 },
];

const DNS = [
  { domain: 'dars.uz', ip: '93.184.216.34' },
  { domain: 'xarita.uz', ip: '198.51.100.7' },
  { domain: 'qomus.uz', ip: '203.0.113.19' },
];

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: PacketLevel['tier'],
  domain: string,
  targetIp: string,
  edges: RouterEdge[]
): PacketLevel {
  const lvl: PacketLevel = {
    id,
    order,
    title,
    tier,
    domain,
    dnsRecords: DNS.map((r) => (r.domain === domain ? { domain, ip: targetIp } : r)),
    nodes: NODES,
    edges,
    startNode: 'C',
    goalNode: 'S',
    parHops: 3,
    hints: [
      `DNS jadvalidan "${domain}" domening IP-manzilini tanlang.`,
      'Qizil uzilgan chiziqlar orqali paket oʻta olmaydi.',
      'Eng qisqa faol tugunlarni bosib S serveriga yeting.',
    ],
    referenceRoute: [],
  };
  const route = findShortestRoute(lvl) ?? ['C', 'R1', 'R3', 'S'];
  lvl.referenceRoute = route;
  lvl.parHops = route.length - 1;
  return lvl;
}

export const HANDCRAFTED_PACKET_LEVELS: PacketLevel[] = [
  makeLevel('1', 1, 'Toʻgʻri yoʻlak', 'oson', 'dars.uz', '93.184.216.34', [
    { from: 'C', to: 'R1' }, { from: 'R1', to: 'R3' }, { from: 'R3', to: 'S' },
  ]),
  makeLevel('2', 2, 'Yuqori liniya uzilgan', 'oson', 'dars.uz', '93.184.216.34', [
    { from: 'C', to: 'R1', broken: true }, { from: 'C', to: 'R2' }, { from: 'R2', to: 'R4' }, { from: 'R4', to: 'S' },
  ]),
  makeLevel('3', 3, 'DNS nomini toping', 'oson', 'xarita.uz', '198.51.100.7', [
    { from: 'C', to: 'R1' }, { from: 'C', to: 'R2' }, { from: 'R1', to: 'R3' }, { from: 'R3', to: 'S' }, { from: 'R2', to: 'R4', broken: true },
  ]),
  makeLevel('4', 4, 'Oʻrtadan sakrash', 'oson', 'qomus.uz', '203.0.113.19', [
    { from: 'C', to: 'R1' }, { from: 'R1', to: 'R3', broken: true }, { from: 'R1', to: 'R2' }, { from: 'R2', to: 'R4' }, { from: 'R4', to: 'S' },
  ]),
  makeLevel('5', 5, 'Zaxira yoʻl', 'orta', 'dars.uz', '93.184.216.34', [
    { from: 'C', to: 'R1' }, { from: 'C', to: 'R2', broken: true }, { from: 'R1', to: 'R3', broken: true }, { from: 'R1', to: 'R4' }, { from: 'R4', to: 'S' },
  ]),
  makeLevel('6', 6, 'Diagonal bogʻlanish', 'orta', 'xarita.uz', '198.51.100.7', [
    { from: 'C', to: 'R2' }, { from: 'R2', to: 'R3' }, { from: 'R3', to: 'S' }, { from: 'R2', to: 'R4' }, { from: 'R4', to: 'S', broken: true },
  ]),
  makeLevel('7', 7, 'Ikki uzilish', 'orta', 'qomus.uz', '203.0.113.19', [
    { from: 'C', to: 'R1' }, { from: 'C', to: 'R2' }, { from: 'R1', to: 'R3', broken: true }, { from: 'R2', to: 'R4', broken: true }, { from: 'R1', to: 'R4' }, { from: 'R4', to: 'S' },
  ]),
  makeLevel('8', 8, 'Aylanma trassa', 'orta', 'dars.uz', '93.184.216.34', [
    { from: 'C', to: 'R1', broken: true }, { from: 'C', to: 'R2' }, { from: 'R2', to: 'R4' }, { from: 'R4', to: 'R3' }, { from: 'R3', to: 'S' }, { from: 'R4', to: 'S', broken: true },
  ]),
  makeLevel('9', 9, 'Tez yoʻlni tanla', 'qiyin', 'xarita.uz', '198.51.100.7', [
    { from: 'C', to: 'R1' }, { from: 'C', to: 'R2' }, { from: 'R1', to: 'R2' }, { from: 'R2', to: 'R4' }, { from: 'R4', to: 'R3' }, { from: 'R3', to: 'S' }, { from: 'R1', to: 'S' },
  ]),
  makeLevel('10', 10, 'Kechki tirbandlik', 'qiyin', 'qomus.uz', '203.0.113.19', [
    { from: 'C', to: 'R1' }, { from: 'R1', to: 'R3' }, { from: 'R3', to: 'R4' }, { from: 'R4', to: 'S' }, { from: 'R3', to: 'S', broken: true }, { from: 'C', to: 'R2', broken: true },
  ]),
];

export function getPacketLevels(isoDate: string): PacketLevel[] {
  return [
    ...HANDCRAFTED_PACKET_LEVELS,
    generateSeededPacketLevel('packet-proc-11', 11),
    generateSeededPacketLevel(`${getDailySeed(isoDate)}-packet`, 12),
  ];
}
