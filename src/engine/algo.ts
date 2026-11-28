/**
 * Pure deterministic "Algo" interpreter:
 * - Supports variables, numbers, strings, booleans (rost/yolgon), lists, arithmetic, logic (va/yoki/emas)
 * - Control flow: agar/aks holda, uchun i = a dan b gacha, toki (shart)
 * - Built-in chopEt(...) / print(...) + external action hooks (e.g. yur(), chap(), ong(), sarala())
 * - Produces immutable step-by-step TraceFrame[] for "Qadamlab bajar" and blocks <-> text sync
 * - Strictly pure: no DOM, no eval, bounded by maxSteps to stop infinite loops safely
 */

export type AlgoValue = number | string | boolean | AlgoValue[];

export type AlgoBlock =
  | { id: string; type: 'assign'; name: string; expr: string }
  | { id: string; type: 'call'; name: string; args: string[] }
  | { id: string; type: 'repeat'; count: number; body: AlgoBlock[] }
  | { id: string; type: 'if'; condition: string; thenBody: AlgoBlock[]; elseBody?: AlgoBlock[] };

export interface TraceFrame {
  step: number;
  line: number;
  statement: string;
  vars: Record<string, AlgoValue>;
  output: string[];
  action?: { name: string; args: AlgoValue[] };
}

export interface AlgoTraceResult {
  ok: boolean;
  frames: TraceFrame[];
  finalVars: Record<string, AlgoValue>;
  output: string[];
  actions: Array<{ name: string; args: AlgoValue[]; line: number }>;
  error?: string;
  haltedByLimit: boolean;
}

type StmtNode =
  | { kind: 'assign'; line: number; text: string; name: string; expr: string }
  | { kind: 'call'; line: number; text: string; name: string; argsExprs: string[] }
  | {
      kind: 'if';
      line: number;
      text: string;
      condition: string;
      thenBody: StmtNode[];
      elseBody: StmtNode[];
    }
  | {
      kind: 'forRange';
      line: number;
      text: string;
      varName: string;
      startExpr: string;
      endExpr: string;
      body: StmtNode[];
    }
  | {
      kind: 'repeat';
      line: number;
      text: string;
      countExpr: string;
      body: StmtNode[];
    }
  | {
      kind: 'while';
      line: number;
      text: string;
      condition: string;
      body: StmtNode[];
    };

function cloneValue(v: AlgoValue): AlgoValue {
  if (Array.isArray(v)) return v.map(cloneValue);
  return v;
}

function cloneVars(vars: Record<string, AlgoValue>): Record<string, AlgoValue> {
  const copy: Record<string, AlgoValue> = {};
  for (const [k, v] of Object.entries(vars)) {
    copy[k] = cloneValue(v);
  }
  return copy;
}

export function formatAlgoValue(val: AlgoValue): string {
  if (typeof val === 'boolean') return val ? 'rost' : 'yolgʻon';
  if (Array.isArray(val)) return `[${val.map(formatAlgoValue).join(', ')}]`;
  return String(val);
}

// --- Safe expression tokenizer & recursive-descent evaluator ---

type TokType = 'num' | 'str' | 'id' | 'op' | 'lp' | 'rp' | 'lb' | 'rb' | 'comma';

interface Token {
  type: TokType;
  value: string;
}

function tokenizeExpr(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i]!;
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      let buf = '';
      while (i < expr.length && expr[i] !== quote) {
        buf += expr[i];
        i += 1;
      }
      if (expr[i] !== quote) throw new Error('Yopilmagan matn qoʻshtirnogʻi');
      i += 1;
      tokens.push({ type: 'str', value: buf });
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let num = ch;
      i += 1;
      while (i < expr.length && /[0-9.]/.test(expr[i]!)) {
        num += expr[i];
        i += 1;
      }
      tokens.push({ type: 'num', value: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let id = ch;
      i += 1;
      while (i < expr.length && /[A-Za-z0-9_]/.test(expr[i]!)) {
        id += expr[i];
        i += 1;
      }
      tokens.push({ type: 'id', value: id });
      continue;
    }
    const two = expr.slice(i, i + 2);
    if (two === '==' || two === '!=' || two === '<=' || two === '>=') {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }
    if ('+-*/%<>!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i += 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lp', value: ch });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rp', value: ch });
      i += 1;
      continue;
    }
    if (ch === '[') {
      tokens.push({ type: 'lb', value: ch });
      i += 1;
      continue;
    }
    if (ch === ']') {
      tokens.push({ type: 'rb', value: ch });
      i += 1;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma', value: ch });
      i += 1;
      continue;
    }
    throw new Error(`Nomaʼlum belgi: ${ch}`);
  }
  return tokens;
}

export function evalAlgoExpr(
  expr: string,
  vars: Record<string, AlgoValue>,
  callHandler?: (name: string, args: AlgoValue[]) => AlgoValue | undefined
): AlgoValue {
  const tokens = tokenizeExpr(expr);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => {
    const t = tokens[pos];
    pos += 1;
    return t;
  };

  function parseOr(): AlgoValue {
    let left = parseAnd();
    while (peek()?.type === 'id' && (peek()!.value === 'yoki' || peek()!.value === 'or')) {
      consume();
      const right = parseAnd();
      left = Boolean(left) || Boolean(right);
    }
    return left;
  }

  function parseAnd(): AlgoValue {
    let left = parseCmp();
    while (peek()?.type === 'id' && (peek()!.value === 'va' || peek()!.value === 'and')) {
      consume();
      const right = parseCmp();
      left = Boolean(left) && Boolean(right);
    }
    return left;
  }

  function parseCmp(): AlgoValue {
    const left = parseAdd();
    const t = peek();
    if (t?.type === 'op' && ['==', '!=', '<', '<=', '>', '>='].includes(t.value)) {
      consume();
      const right = parseAdd();
      switch (t.value) {
        case '==':
          return left === right;
        case '!=':
          return left !== right;
        case '<':
          return Number(left) < Number(right);
        case '<=':
          return Number(left) <= Number(right);
        case '>':
          return Number(left) > Number(right);
        case '>=':
          return Number(left) >= Number(right);
      }
    }
    return left;
  }

  function parseAdd(): AlgoValue {
    let left = parseMul();
    while (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume()!.value;
      const right = parseMul();
      if (op === '+') {
        if (typeof left === 'string' || typeof right === 'string') {
          left = String(left) + String(right);
        } else {
          left = Number(left) + Number(right);
        }
      } else {
        left = Number(left) - Number(right);
      }
    }
    return left;
  }

  function parseMul(): AlgoValue {
    let left = parseUnary();
    while (peek()?.type === 'op' && ['*', '/', '%'].includes(peek()!.value)) {
      const op = consume()!.value;
      const right = parseUnary();
      if (op === '*') left = Number(left) * Number(right);
      else if (op === '/') {
        const d = Number(right);
        if (d === 0) throw new Error('Nolga boʻlish mumkin emas');
        left = Math.trunc(Number(left) / d);
      } else {
        const d = Number(right);
        if (d === 0) throw new Error('Nolga boʻlish mumkin emas');
        left = Number(left) % d;
      }
    }
    return left;
  }

  function parseUnary(): AlgoValue {
    const t = peek();
    if (t?.type === 'op' && t.value === '-') {
      consume();
      return -Number(parseUnary());
    }
    if ((t?.type === 'id' && (t.value === 'emas' || t.value === 'not')) || (t?.type === 'op' && t.value === '!')) {
      consume();
      return !Boolean(parseUnary());
    }
    return parsePrimary();
  }

  function parsePrimary(): AlgoValue {
    const t = consume();
    if (!t) throw new Error('Ifoda kutilgan edi');
    let base: AlgoValue;
    if (t.type === 'num') {
      base = Number(t.value);
    } else if (t.type === 'str') {
      base = t.value;
    } else if (t.type === 'lp') {
      base = parseOr();
      if (consume()?.type !== 'rp') throw new Error('Yopiluvchi ) yetishmayapti');
    } else if (t.type === 'lb') {
      const items: AlgoValue[] = [];
      if (peek()?.type !== 'rb') {
        items.push(parseOr());
        while (peek()?.type === 'comma') {
          consume();
          items.push(parseOr());
        }
      }
      if (consume()?.type !== 'rb') throw new Error('Yopiluvchi ] yetishmayapti');
      base = items;
    } else if (t.type === 'id') {
      if (t.value === 'rost' || t.value === 'true') base = true;
      else if (t.value === 'yolgon' || t.value === 'false') base = false;
      else if (peek()?.type === 'lp') {
        consume();
        const args: AlgoValue[] = [];
        if (peek()?.type !== 'rp') {
          args.push(parseOr());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseOr());
          }
        }
        if (consume()?.type !== 'rp') throw new Error('Yopiluvchi ) yetishmayapti');
        if (t.value === 'uzunlik' || t.value === 'len') {
          const first = args[0];
          base = Array.isArray(first) || typeof first === 'string' ? first.length : 0;
        } else if (callHandler) {
          const res = callHandler(t.value, args);
          base = res ?? 0;
        } else {
          throw new Error(`Nomaʼlum funksiya: ${t.value}`);
        }
      } else {
        if (!(t.value in vars)) throw new Error(`"${t.value}" oʻzgaruvchisi topilmadi`);
        base = vars[t.value]!;
      }
    } else {
      throw new Error(`Kutilmagan belgi: ${t.value}`);
    }

    while (peek()?.type === 'lb') {
      consume();
      const idx = Number(parseOr());
      if (consume()?.type !== 'rb') throw new Error('Yopiluvchi ] yetishmayapti');
      if (Array.isArray(base) && idx >= 0 && idx < base.length) {
        base = base[idx]!;
      } else if (typeof base === 'string' && idx >= 0 && idx < base.length) {
        base = base[idx]!;
      } else {
        throw new Error(`Indeks chegaradan tashqarida: ${idx}`);
      }
    }
    return base;
  }

  const result = parseOr();
  if (pos < tokens.length) {
    throw new Error(`Ortiqcha belgi: ${tokens[pos]!.value}`);
  }
  return result;
}

// --- Statement parser (brace-based `{ ... }` Algo syntax) ---

function splitArgs(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const args: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let cur = '';
  for (const ch of trimmed) {
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[') depth += 1;
    if (ch === ')' || ch === ']') depth -= 1;
    if (ch === ',' && depth === 0) {
      args.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) args.push(cur.trim());
  return args;
}

interface RawLine {
  line: number;
  text: string;
}

export function parseAlgo(source: string): StmtNode[] {
  const rawLines: RawLine[] = source
    .split('\n')
    .map((text, idx) => ({ line: idx + 1, text: text.trim() }))
    .filter((l) => l.text.length > 0 && !l.text.startsWith('#') && !l.text.startsWith('//'));

  let idx = 0;

  function parseBlock(stopAtBrace: boolean): StmtNode[] {
    const stmts: StmtNode[] = [];
    while (idx < rawLines.length) {
      const cur = rawLines[idx]!;
      if (stopAtBrace && (cur.text === '}' || cur.text.startsWith('} aks holda'))) {
        return stmts;
      }
      if (cur.text === '}') {
        throw new Error(`${cur.line}-qator: ortiqcha } qavs`);
      }

      // if block: agar (shart) {
      const ifMatch = cur.text.match(/^agar\s*\((.+)\)\s*\{$/);
      if (ifMatch) {
        idx += 1;
        const thenBody = parseBlock(true);
        let elseBody: StmtNode[] = [];
        const afterThen = rawLines[idx];
        if (!afterThen) throw new Error(`${cur.line}-qator: } yopilmagan`);
        if (afterThen.text.match(/^\}\s*aks\s+holda\s*\{$/)) {
          idx += 1;
          elseBody = parseBlock(true);
          const afterElse = rawLines[idx];
          if (!afterElse || afterElse.text !== '}') {
            throw new Error(`${afterThen.line}-qator: aks holda } yopilmagan`);
          }
          idx += 1;
        } else if (afterThen.text === '}') {
          idx += 1;
        } else {
          throw new Error(`${cur.line}-qator: notoʻgʻri blok yakuni`);
        }
        stmts.push({
          kind: 'if',
          line: cur.line,
          text: cur.text,
          condition: ifMatch[1]!.trim(),
          thenBody,
          elseBody,
        });
        continue;
      }

      // for range: uchun i = a dan b gacha {
      const forMatch = cur.text.match(/^uchun\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+?)\s+dan\s+(.+?)\s+gacha\s*\{$/);
      if (forMatch) {
        idx += 1;
        const body = parseBlock(true);
        const endLine = rawLines[idx];
        if (!endLine || endLine.text !== '}') {
          throw new Error(`${cur.line}-qator: uchun sikli } bilan yopilmagan`);
        }
        idx += 1;
        stmts.push({
          kind: 'forRange',
          line: cur.line,
          text: cur.text,
          varName: forMatch[1]!,
          startExpr: forMatch[2]!.trim(),
          endExpr: forMatch[3]!.trim(),
          body,
        });
        continue;
      }

      // repeat N: takrorla(N) {
      const repMatch = cur.text.match(/^takrorla\s*\((.+)\)\s*\{$/);
      if (repMatch) {
        idx += 1;
        const body = parseBlock(true);
        const endLine = rawLines[idx];
        if (!endLine || endLine.text !== '}') {
          throw new Error(`${cur.line}-qator: takrorla sikli } bilan yopilmagan`);
        }
        idx += 1;
        stmts.push({
          kind: 'repeat',
          line: cur.line,
          text: cur.text,
          countExpr: repMatch[1]!.trim(),
          body,
        });
        continue;
      }

      // while: toki (shart) {
      const whileMatch = cur.text.match(/^toki\s*\((.+)\)\s*\{$/);
      if (whileMatch) {
        idx += 1;
        const body = parseBlock(true);
        const endLine = rawLines[idx];
        if (!endLine || endLine.text !== '}') {
          throw new Error(`${cur.line}-qator: toki sikli } bilan yopilmagan`);
        }
        idx += 1;
        stmts.push({
          kind: 'while',
          line: cur.line,
          text: cur.text,
          condition: whileMatch[1]!.trim(),
          body,
        });
        continue;
      }

      // function/action call: nom(args)
      const callMatch = cur.text.match(/^([A-Za-z_][A-Za-z0-9_]*)\((.*)\)$/);
      if (callMatch) {
        idx += 1;
        stmts.push({
          kind: 'call',
          line: cur.line,
          text: cur.text,
          name: callMatch[1]!,
          argsExprs: splitArgs(callMatch[2]!),
        });
        continue;
      }

      // assignment: x = expr
      const assignMatch = cur.text.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
      if (assignMatch) {
        idx += 1;
        stmts.push({
          kind: 'assign',
          line: cur.line,
          text: cur.text,
          name: assignMatch[1]!,
          expr: assignMatch[2]!.trim(),
        });
        continue;
      }

      throw new Error(`${cur.line}-qator tushunarsiz buyruq: ${cur.text}`);
    }
    if (stopAtBrace) {
      throw new Error('Yopilmagan { blok qavsi');
    }
    return stmts;
  }

  return parseBlock(false);
}

export interface TraceOptions {
  maxSteps?: number;
  initialVars?: Record<string, AlgoValue>;
  envFunctions?: Record<string, (args: AlgoValue[], vars: Record<string, AlgoValue>) => AlgoValue | undefined | void>;
}

export function traceAlgo(source: string, options: TraceOptions = {}): AlgoTraceResult {
  const maxSteps = options.maxSteps ?? 200;
  const vars: Record<string, AlgoValue> = cloneVars(options.initialVars ?? {});
  const output: string[] = [];
  const frames: TraceFrame[] = [];
  const actions: Array<{ name: string; args: AlgoValue[]; line: number }> = [];
  let steps = 0;
  let haltedByLimit = false;

  try {
    const ast = parseAlgo(source);

    const callHandler = (name: string, args: AlgoValue[]): AlgoValue | undefined => {
      if (options.envFunctions && name in options.envFunctions) {
        const res = options.envFunctions[name]!(args, vars);
        return res === undefined ? undefined : (res as AlgoValue);
      }
      return undefined;
    };

    const pushFrame = (line: number, statement: string, action?: { name: string; args: AlgoValue[] }) => {
      steps += 1;
      if (steps > maxSteps) {
        haltedByLimit = true;
        throw new Error(`Cheksiz sikl toʻxtatildi (${maxSteps} qadam chegarasi)`);
      }
      frames.push({
        step: steps,
        line,
        statement,
        vars: cloneVars(vars),
        output: [...output],
        action,
      });
    };

    const execBlock = (nodes: StmtNode[]) => {
      for (const node of nodes) {
        if (node.kind === 'assign') {
          const val = evalAlgoExpr(node.expr, vars, callHandler);
          vars[node.name] = val;
          pushFrame(node.line, node.text);
        } else if (node.kind === 'call') {
          const args = node.argsExprs.map((a) => evalAlgoExpr(a, vars, callHandler));
          if (node.name === 'chopEt' || node.name === 'print') {
            output.push(args.map(formatAlgoValue).join(' '));
            pushFrame(node.line, node.text);
          } else {
            if (options.envFunctions && node.name in options.envFunctions) {
              options.envFunctions[node.name]!(args, vars);
            }
            actions.push({ name: node.name, args, line: node.line });
            pushFrame(node.line, node.text, { name: node.name, args });
          }
        } else if (node.kind === 'if') {
          const cond = Boolean(evalAlgoExpr(node.condition, vars, callHandler));
          pushFrame(node.line, `${node.text} -> ${cond ? 'rost' : 'yolgʻon'}`);
          if (cond) {
            execBlock(node.thenBody);
          } else if (node.elseBody.length > 0) {
            execBlock(node.elseBody);
          }
        } else if (node.kind === 'forRange') {
          const start = Number(evalAlgoExpr(node.startExpr, vars, callHandler));
          const end = Number(evalAlgoExpr(node.endExpr, vars, callHandler));
          for (let i = start; i <= end; i += 1) {
            vars[node.varName] = i;
            pushFrame(node.line, `${node.varName} = ${i}`);
            execBlock(node.body);
          }
        } else if (node.kind === 'repeat') {
          const count = Math.max(0, Math.trunc(Number(evalAlgoExpr(node.countExpr, vars, callHandler))));
          for (let i = 1; i <= count; i += 1) {
            pushFrame(node.line, `takror ${i}/${count}`);
            execBlock(node.body);
          }
        } else if (node.kind === 'while') {
          while (Boolean(evalAlgoExpr(node.condition, vars, callHandler))) {
            pushFrame(node.line, `${node.text} -> rost`);
            execBlock(node.body);
          }
          pushFrame(node.line, `${node.text} -> yolgʻon`);
        }
      }
    };

    execBlock(ast);

    return {
      ok: true,
      frames,
      finalVars: cloneVars(vars),
      output,
      actions,
      haltedByLimit: false,
    };
  } catch (err) {
    return {
      ok: false,
      frames,
      finalVars: cloneVars(vars),
      output,
      actions,
      error: err instanceof Error ? err.message : 'Nomaʼlum xato',
      haltedByLimit,
    };
  }
}

export function serializeBlocksToAlgo(blocks: AlgoBlock[], indent = ''): string {
  const lines: string[] = [];
  for (const b of blocks) {
    if (b.type === 'assign') {
      lines.push(`${indent}${b.name} = ${b.expr}`);
    } else if (b.type === 'call') {
      lines.push(`${indent}${b.name}(${b.args.join(', ')})`);
    } else if (b.type === 'repeat') {
      lines.push(`${indent}takrorla(${b.count}) {`);
      const inner = serializeBlocksToAlgo(b.body, `${indent}  `);
      if (inner) lines.push(inner);
      lines.push(`${indent}}`);
    } else if (b.type === 'if') {
      lines.push(`${indent}agar (${b.condition}) {`);
      const thenText = serializeBlocksToAlgo(b.thenBody, `${indent}  `);
      if (thenText) lines.push(thenText);
      if (b.elseBody && b.elseBody.length > 0) {
        lines.push(`${indent}} aks holda {`);
        lines.push(serializeBlocksToAlgo(b.elseBody, `${indent}  `));
      }
      lines.push(`${indent}}`);
    }
  }
  return lines.join('\n');
}
