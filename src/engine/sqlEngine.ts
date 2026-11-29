/**
 * Pure relational SQL runner (SELECT, JOIN, WHERE, GROUP BY, ORDER BY, LIMIT, aggregates)
 * for Stage 8 (Fargʻona) and SQL tergovchi without external WASM/CDN requests.
 */

export type SqlRow = Record<string, string | number | null>;

export interface SqlResult {
  ok: boolean;
  columns: string[];
  rows: SqlRow[];
  errorUz?: string;
}

export function runSqlQuery(
  query: string,
  tables: Record<string, SqlRow[]>
): SqlResult {
  const cleaned = query.trim().replace(/;+$/, '').replace(/\s+/g, ' ');
  if (!cleaned) {
    return { ok: false, columns: [], rows: [], errorUz: 'SQL soʻrov boʻsh. SELECT bilan boshlang.' };
  }

  const m = cleaned.match(
    /^SELECT\s+(DISTINCT\s+)?(.+?)\s+FROM\s+([A-Za-z_]\w*)(?:\s+(?:INNER\s+)?JOIN\s+([A-Za-z_]\w*)\s+ON\s+([A-Za-z_.\w]+)\s*=\s*([A-Za-z_.\w]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([A-Za-z_.\w]+))?(?:\s+ORDER\s+BY\s+([A-Za-z_.\w()]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i
  );

  if (!m) {
    return {
      ok: false,
      columns: [],
      rows: [],
      errorUz: 'Soʻrov tuzilishini tekshiring: SELECT ustunlar FROM jadval [WHERE shart] [ORDER BY ustun].',
    };
  }

  const isDistinct = Boolean(m[1]);
  const selectRaw = m[2]!.trim();
  const baseTableName = m[3]!;
  const joinTableName = m[4];
  const joinLeft = m[5];
  const joinRight = m[6];
  const whereClause = m[7];
  const groupCol = m[8];
  const orderCol = m[9];
  const orderDir = (m[10] ?? 'ASC').toUpperCase();
  const limitNum = m[11] ? parseInt(m[11], 10) : null;

  const baseRows = tables[baseTableName];
  if (!baseRows) {
    return {
      ok: false,
      columns: [],
      rows: [],
      errorUz: `"${baseTableName}" nomli jadval topilmadi. Mavjud jadvallar: ${Object.keys(tables).join(', ')}.`,
    };
  }

  let workingRows: SqlRow[] = baseRows.map((r) => ({ ...r }));

  // Inner join
  if (joinTableName && joinLeft && joinRight) {
    const rightRows = tables[joinTableName];
    if (!rightRows) {
      return {
        ok: false,
        columns: [],
        rows: [],
        errorUz: `"${joinTableName}" jadvali topilmadi.`,
      };
    }
    const leftField = joinLeft.includes('.') ? joinLeft.split('.')[1]! : joinLeft;
    const rightField = joinRight.includes('.') ? joinRight.split('.')[1]! : joinRight;
    const joined: SqlRow[] = [];
    for (const lr of workingRows) {
      for (const rr of rightRows) {
        if (lr[leftField] === rr[rightField]) {
          joined.push({ ...rr, ...lr });
        }
      }
    }
    workingRows = joined;
  }

  // WHERE filter (supports AND, =, !=, <, >, <=, >=, LIKE)
  if (whereClause) {
    const conds = whereClause.split(/\s+AND\s+/i);
    workingRows = workingRows.filter((row) =>
      conds.every((cond) => {
        const cm = cond.trim().match(/^([A-Za-z_.\w]+)\s*(=|!=|<=|>=|<|>|LIKE)\s*(.+)$/i);
        if (!cm) return false;
        const colName = cm[1]!.includes('.') ? cm[1]!.split('.')[1]! : cm[1]!;
        const op = cm[2]!.toUpperCase();
        const rawLit = cm[3]!.trim();
        const lit =
          (rawLit.startsWith('"') && rawLit.endsWith('"')) || (rawLit.startsWith("'") && rawLit.endsWith("'"))
            ? rawLit.slice(1, -1)
            : Number(rawLit);
        const val = row[colName];
        if (op === '=') return val == lit;
        if (op === '!=') return val != lit;
        if (op === '<') return Number(val) < Number(lit);
        if (op === '>') return Number(val) > Number(lit);
        if (op === '<=') return Number(val) <= Number(lit);
        if (op === '>=') return Number(val) >= Number(lit);
        if (op === 'LIKE') {
          const pattern = String(lit).replace(/%/g, '.*').replace(/_/g, '.');
          return new RegExp(`^${pattern}$`, 'i').test(String(val ?? ''));
        }
        return false;
      })
    );
  }

  const selectParts = selectRaw.split(',').map((s) => s.trim());
  const hasAgg = selectParts.some((p) => /^(COUNT|SUM|AVG|MIN|MAX)\(/i.test(p));

  if (orderCol && !groupCol && !hasAgg && workingRows.some((r) => orderCol.split('.').pop()! in r)) {
    const fld = orderCol.includes('.') ? orderCol.split('.')[1]! : orderCol;
    workingRows.sort((a, b) => {
      const av = a[fld];
      const bv = b[fld];
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av ?? '').localeCompare(String(bv ?? ''));
      return orderDir === 'DESC' ? -cmp : cmp;
    });
  }

  // GROUP BY or aggregates
  let projected: SqlRow[] = [];
  let outCols: string[] = [];

  if (groupCol || hasAgg) {
    const groups = new Map<string, SqlRow[]>();
    for (const r of workingRows) {
      const k = groupCol ? String(r[groupCol.includes('.') ? groupCol.split('.')[1]! : groupCol] ?? '') : '__all__';
      const arr = groups.get(k) ?? [];
      arr.push(r);
      groups.set(k, arr);
    }
    for (const [, grpRows] of groups.entries()) {
      const outRow: SqlRow = {};
      for (const expr of selectParts) {
        const aggM = expr.match(/^(COUNT|SUM|AVG|MIN|MAX)\(\s*([*A-Za-z_.\w]+)\s*\)(?:\s+AS\s+([A-Za-z_]\w*))?$/i);
        if (aggM) {
          const fn = aggM[1]!.toUpperCase();
          const fld = aggM[2]!.includes('.') ? aggM[2]!.split('.')[1]! : aggM[2]!;
          const alias = aggM[3] ?? expr;
          if (fn === 'COUNT') {
            outRow[alias] = grpRows.length;
          } else {
            const nums = grpRows.map((r) => Number(r[fld] ?? 0));
            if (fn === 'SUM') outRow[alias] = nums.reduce((a, b) => a + b, 0);
            if (fn === 'AVG') outRow[alias] = Math.round((nums.reduce((a, b) => a + b, 0) / Math.max(1, nums.length)) * 100) / 100;
            if (fn === 'MIN') outRow[alias] = Math.min(...nums);
            if (fn === 'MAX') outRow[alias] = Math.max(...nums);
          }
        } else {
          const fld = expr.includes('.') ? expr.split('.')[1]! : expr;
          outRow[fld] = grpRows[0]?.[fld] ?? null;
        }
      }
      projected.push(outRow);
    }
    outCols = projected[0] ? Object.keys(projected[0]) : selectParts;
  } else if (selectRaw === '*') {
    const sample = workingRows[0] ?? baseRows[0];
    outCols = sample ? Object.keys(sample) : [];
    projected = workingRows;
  } else {
    outCols = selectParts.map((p) => {
      const asMatch = p.match(/^([A-Za-z_.\w]+)(?:\s+AS\s+([A-Za-z_]\w*))?$/i);
      return asMatch?.[2] ?? (p.includes('.') ? p.split('.')[1]! : p);
    });
    projected = workingRows.map((r) => {
      const row: SqlRow = {};
      selectParts.forEach((p, idx) => {
        const asMatch = p.match(/^([A-Za-z_.\w]+)(?:\s+AS\s+([A-Za-z_]\w*))?$/i);
        const src = asMatch?.[1] ?? p;
        const srcField = src.includes('.') ? src.split('.')[1]! : src;
        row[outCols[idx]!] = r[srcField] ?? null;
      });
      return row;
    });
  }

  if (isDistinct) {
    const seen = new Set<string>();
    projected = projected.filter((r) => {
      const k = JSON.stringify(r);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }

  if (orderCol && (groupCol || hasAgg || !workingRows.some((r) => orderCol.split('.').pop()! in r))) {
    const fld = orderCol.includes('.') ? orderCol.split('.')[1]! : orderCol;
    projected.sort((a, b) => {
      const av = a[fld];
      const bv = b[fld];
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av ?? '').localeCompare(String(bv ?? ''));
      return orderDir === 'DESC' ? -cmp : cmp;
    });
  }

  if (limitNum !== null && Number.isFinite(limitNum)) {
    projected = projected.slice(0, Math.max(0, limitNum));
  }

  return { ok: true, columns: outCols, rows: projected };
}
