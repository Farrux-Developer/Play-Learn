import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface DataRow {
  id: number;
  ism: string;
  shahar: string;
  yonalish: string;
  mashq_soni: number;
  yosh: number;
}

export const ACADEMY_TABLE: DataRow[] = [
  { id: 1, ism: 'Aziza', shahar: 'Samarqand', yonalish: 'Dasturlash', mashq_soni: 94, yosh: 13 },
  { id: 2, ism: 'Behruz', shahar: 'Buxoro', yonalish: 'Tarmoq', mashq_soni: 82, yosh: 14 },
  { id: 3, ism: 'Dilnoza', shahar: 'Qarshi', yonalish: 'Algoritm', mashq_soni: 98, yosh: 12 },
  { id: 4, ism: 'Farrux', shahar: 'Termiz', yonalish: 'Dasturlash', mashq_soni: 76, yosh: 11 },
  { id: 5, ism: 'Gulshan', shahar: 'Xiva', yonalish: 'Dizayn', mashq_soni: 89, yosh: 15 },
  { id: 6, ism: 'Husan', shahar: 'Andijon', yonalish: 'Maʼlumot', mashq_soni: 91, yosh: 14 },
  { id: 7, ism: 'Jasur', shahar: 'Samarqand', yonalish: 'Algoritm', mashq_soni: 85, yosh: 13 },
  { id: 8, ism: 'Kamola', shahar: 'Toshkent', yonalish: 'Maʼlumot', mashq_soni: 96, yosh: 15 },
];

export interface SqlLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  prompt: string;
  starterSql: string;
  referenceSql: string;
  expectedIds: number[];
  orderSensitive?: boolean;
  parQueries: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export interface SqlExecResult {
  ok: boolean;
  rows: DataRow[];
  columns: Array<keyof DataRow>;
  error?: string;
}

export function runSqlQuery(sql: string, table: readonly DataRow[] = ACADEMY_TABLE): SqlExecResult {
  const clean = sql.trim().replace(/;$/, '').replace(/\s+/g, ' ');
  const m = clean.match(
    /^SELECT\s+(.+?)\s+FROM\s+jadval(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([a-z_]+)(?:\s+(ASC|DESC))?)?$/i
  );
  if (!m) {
    return {
      ok: false,
      rows: [],
      columns: ['ism', 'shahar', 'yonalish', 'mashq_soni', 'yosh'],
      error: 'Sintaksis: SELECT * FROM jadval WHERE ... shaklida yozing.',
    };
  }

  const rawCols = m[1]!.trim();
  const allCols: Array<keyof DataRow> = ['id', 'ism', 'shahar', 'yonalish', 'mashq_soni', 'yosh'];
  const columns: Array<keyof DataRow> =
    rawCols === '*'
      ? ['ism', 'shahar', 'yonalish', 'mashq_soni', 'yosh']
      : (rawCols
          .split(',')
          .map((c) => c.trim().toLowerCase())
          .filter((c): c is keyof DataRow => allCols.includes(c as keyof DataRow)));

  if (columns.length === 0) {
    return { ok: false, rows: [], columns: ['ism'], error: 'Ustun nomi notoʻgʻri.' };
  }

  let rows = [...table];
  const whereClause = m[2];
  if (whereClause) {
    const conds = whereClause.split(/\s+AND\s+/i);
    for (const cond of conds) {
      const cm = cond.trim().match(/^([a-z_]+)\s*(=|>=|<=|>|<)\s*(.+)$/i);
      if (!cm) {
        return { ok: false, rows: [], columns, error: `WHERE sharti tushunarsiz: ${cond}` };
      }
      const field = cm[1]!.toLowerCase() as keyof DataRow;
      const op = cm[2]!;
      let rawVal = cm[3]!.trim();
      if ((rawVal.startsWith("'") && rawVal.endsWith("'")) || (rawVal.startsWith('"') && rawVal.endsWith('"'))) {
        rawVal = rawVal.slice(1, -1);
      }
      const numVal = Number(rawVal);

      rows = rows.filter((row) => {
        const cell = row[field];
        if (cell === undefined) return false;
        if (typeof cell === 'number' && Number.isFinite(numVal)) {
          if (op === '=') return cell === numVal;
          if (op === '>') return cell > numVal;
          if (op === '<') return cell < numVal;
          if (op === '>=') return cell >= numVal;
          if (op === '<=') return cell <= numVal;
        }
        if (op === '=') return String(cell).toLowerCase() === rawVal.toLowerCase();
        return false;
      });
    }
  }

  const orderField = m[3]?.toLowerCase() as keyof DataRow | undefined;
  const orderDir = (m[4]?.toUpperCase() ?? 'ASC') as 'ASC' | 'DESC';
  if (orderField && allCols.includes(orderField)) {
    rows.sort((a, b) => {
      const av = a[orderField];
      const bv = b[orderField];
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return orderDir === 'DESC' ? -cmp : cmp;
    });
  }

  return { ok: true, rows, columns };
}

export function verifySqlLevel(level: SqlLevel, sql: string): { solved: boolean; res: SqlExecResult } {
  const res = runSqlQuery(sql);
  if (!res.ok) return { solved: false, res };
  const gotIds = res.rows.map((r) => r.id);
  const solved = level.orderSensitive
    ? gotIds.length === level.expectedIds.length && gotIds.every((id, i) => id === level.expectedIds[i])
    : gotIds.length === level.expectedIds.length &&
      level.expectedIds.every((id) => gotIds.includes(id));
  return { solved, res };
}

export function generateSeededSqlLevel(seed: string, order: number): SqlLevel {
  const rng = createSeededRng(seed);
  const thresholds = [85, 88, 90, 92];
  const minCount = thresholds[Math.floor(rng() * thresholds.length)]!;
  const ref = `SELECT * FROM jadval WHERE mashq_soni >= ${minCount} ORDER BY mashq_soni DESC`;
  const expected = runSqlQuery(ref).rows.map((r) => r.id);
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik SQL tekshiruvi' : `SQL sinovi #${order}`,
    tier: 'qiyin',
    prompt: `Mashqlar soni ${minCount} va undan yuqori oʻquvchilarni eng kattasidan boshlab chiqaring.`,
    starterSql: 'SELECT * FROM jadval',
    referenceSql: ref,
    expectedIds: expected,
    orderSensitive: true,
    parQueries: 1,
    hints: [
      `WHERE mashq_soni >= ${minCount} shartini qoʻshing.`,
      'Kattadan kichikka saralash uchun ORDER BY mashq_soni DESC yozing.',
      ref,
    ],
    isProcedural: true,
  };
}
