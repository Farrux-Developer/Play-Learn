/**
 * Pure, DOM-free deterministic Python 3 subset interpreter + 9 Uzbek Friendly Error Translators.
 * Runs inside Web Worker in browser (instant offline, zero CDN) and directly in Node tests / CI.
 */

export type PythonErrorKind =
  | 'SyntaxError'
  | 'IndentationError'
  | 'NameError'
  | 'TypeError'
  | 'IndexError'
  | 'KeyError'
  | 'ZeroDivisionError'
  | 'ValueError'
  | 'RecursionError'
  | 'AssertionError'
  | 'TimeoutError';

export interface FriendlyPythonError {
  kind: PythonErrorKind;
  line: number;
  raw: string;
  uzTitle: string;
  uzMessage: string;
  fixExample: string;
}

export interface PythonRunResult {
  ok: boolean;
  output: string[];
  error?: FriendlyPythonError;
  stepsExecuted: number;
  variables: Record<string, string>;
}

export interface PythonRunOptions {
  inputs?: string[];
  maxSteps?: number;
  maxDepth?: number;
  envFunctions?: Record<string, (...args: PyValue[]) => PyValue>;
}

export type PyValue =
  | number
  | string
  | boolean
  | null
  | PyValue[]
  | { [key: string]: PyValue };

class PyRuntimeError extends Error {
  kind: PythonErrorKind;
  line: number;
  detail: string;
  constructor(kind: PythonErrorKind, line: number, detail: string) {
    super(`${kind} (line ${line}): ${detail}`);
    this.kind = kind;
    this.line = line;
    this.detail = detail;
  }
}

class ReturnSignal {
  value: PyValue;
  constructor(value: PyValue) {
    this.value = value;
  }
}
class BreakSignal {}
class ContinueSignal {}

export function translatePythonErrorUz(
  kind: PythonErrorKind,
  line: number,
  detail: string
): FriendlyPythonError {
  const ln = Math.max(1, line);
  switch (kind) {
    case 'SyntaxError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Sintaksis xatosi (${ln}-qator)`,
        uzMessage: `${ln}-qatorda Python yozuv qoidasi buzilgan: ${detail}. Qavs (), qoʻshtirnoq "" yoki ikki nuqta (:) tushib qolmaganini tekshiring.`,
        fixExample: 'if x > 0:\n    print("Musbat")',
      };
    case 'IndentationError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Boʻsh joy / chekinish xatosi (${ln}-qator)`,
        uzMessage: `${ln}-qatorda chekinish (4 ta boʻsh joy) notoʻgʻri qoʻyilgan. if, for, while va def bloklarining ichidagi barcha qatorlar bir xil masofadan boshlanishi kerak.`,
        fixExample: 'for i in range(3):\n    print(i)',
      };
    case 'NameError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Nomaʼlum nom (${ln}-qator)`,
        uzMessage: `${ln}-qatorda "${detail}" nomli oʻzgaruvchi yoki funksiya topilmadi. Avval uni eʼlon qiling yoki imlosini tekshiring.`,
        fixExample: `${detail || 'natija'} = 0\nprint(${detail || 'natija'})`,
      };
    case 'TypeError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Maʼlumot turi mos emas (${ln}-qator)`,
        uzMessage: `${ln}-qatorda turli xil maʼlumotlarni bevosita qoʻshib yoki solishtirib boʻlmadi (${detail}). Matn va sonni birlashtirish uchun str() yoki int() ishlating.`,
        fixExample: 'yosh = 12\nprint("Yosh: " + str(yosh))',
      };
    case 'IndexError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Roʻyxat chegarasidan chiqish (${ln}-qator)`,
        uzMessage: `${ln}-qatorda roʻyxatda mavjud boʻlmagan indeksga murojaat qilindi (${detail}). Indekslar 0 dan len(royxat) - 1 gacha sanaladi.`,
        fixExample: 'sonlar = [10, 20, 30]\nprint(sonlar[2])  # oxirgi element',
      };
    case 'KeyError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Lugʻat kaliti topilmadi (${ln}-qator)`,
        uzMessage: `${ln}-qatorda lugʻat ichida "${detail}" kaliti yoʻq. Xavfsiz oʻqish uchun .get() metodidan foydalaning.`,
        fixExample: `baho = talaba.get("${detail || 'ism'}", "Topilmadi")`,
      };
    case 'ZeroDivisionError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Nolga boʻlish xatosi (${ln}-qator)`,
        uzMessage: `${ln}-qatorda sonni 0 ga boʻlishga urinildi. Boʻlishdan oldin boʻluvchi 0 emasligini if bilan tekshiring.`,
        fixExample: 'if b != 0:\n    print(a / b)',
      };
    case 'ValueError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Qiymat xatosi (${ln}-qator)`,
        uzMessage: `${ln}-qatorda qiymat kutilgan shaklga mos kelmadi (${detail}). Masalan, int("salom") son emas.`,
        fixExample: 'son = int("42")',
      };
    case 'RecursionError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Cheksiz rekursiya (${ln}-qator)`,
        uzMessage: `${ln}-qatorda funksiya oʻzini toʻxtamasdan juda koʻp marta chaqirdi. Rekursiyada toʻxtash sharti (base case) boʻlishi shart.`,
        fixExample: 'def sana(n):\n    if n <= 0:\n        return\n    sana(n - 1)',
      };
    case 'AssertionError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Test sharti bajarilmadi (${ln}-qator)`,
        uzMessage: `${ln}-qatordagi assert tekshiruvi kutilgan natijani bermadi: ${detail}`,
        fixExample: 'assert yigindi(2, 3) == 5',
      };
    case 'TimeoutError':
      return {
        kind,
        line: ln,
        raw: detail,
        uzTitle: `Bajarish vaqti tugadi (${ln}-qator)`,
        uzMessage: `Dastur juda uzoq ishladi (ehtimol while sikli toʻxtamay qoldi). Sikl ichida hisoblagich oʻzgarayotganini tekshiring.`,
        fixExample: 'i = 0\nwhile i < 5:\n    i += 1',
      };
  }
}

export function formatPyValue(val: PyValue, forPrint = false): string {
  if (val === null) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'string') return forPrint ? val : `'${val}'`;
  if (Array.isArray(val)) return `[${val.map((v) => formatPyValue(v, false)).join(', ')}]`;
  const entries = Object.entries(val).map(([k, v]) => `'${k}': ${formatPyValue(v, false)}`);
  return `{${entries.join(', ')}}`;
}

function isTruthy(val: PyValue): boolean {
  if (val === null || val === false || val === 0 || val === '') return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') return Object.keys(val).length > 0;
  return true;
}

function deepEqual(a: PyValue, b: PyValue): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]!));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => k in b && deepEqual(a[k]!, b[k]!));
  }
  return false;
}

interface ParsedLine {
  lineNo: number;
  indent: number;
  text: string;
}

function stripInlineComment(raw: string): string {
  let quote: string | null = null;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]!;
    if (quote) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === quote) {
        quote = null;
      }
    } else {
      if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '#') {
        return raw.slice(0, i);
      }
    }
  }
  return raw;
}

function parseLines(source: string): ParsedLine[] {
  const out: ParsedLine[] = [];
  const rawLines = source.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < rawLines.length; i += 1) {
    const noComment = stripInlineComment(rawLines[i]!);
    const trimmed = noComment.trim();
    if (!trimmed) continue;
    const expanded = noComment.replace(/\t/g, '    ');
    const indent = expanded.length - expanded.trimStart().length;
    out.push({ lineNo: i + 1, indent, text: trimmed });
  }
  return out;
}

type StmtNode =
  | { kind: 'pass'; line: number }
  | { kind: 'break'; line: number }
  | { kind: 'continue'; line: number }
  | { kind: 'return'; line: number; expr: string | null }
  | { kind: 'assert'; line: number; expr: string; msg: string | null }
  | { kind: 'assign'; line: number; target: string; op: string; expr: string }
  | { kind: 'expr'; line: number; expr: string }
  | { kind: 'if'; line: number; branches: Array<{ cond: string | null; body: StmtNode[]; line: number }> }
  | { kind: 'for'; line: number; varName: string; iterExpr: string; body: StmtNode[] }
  | { kind: 'while'; line: number; cond: string; body: StmtNode[] }
  | { kind: 'def'; line: number; name: string; params: string[]; body: StmtNode[] }
  | { kind: 'try'; line: number; tryBody: StmtNode[]; exceptBody: StmtNode[] };

function parseBlock(lines: ParsedLine[], startIdx: number, expectedIndent: number): { stmts: StmtNode[]; nextIdx: number } {
  const stmts: StmtNode[] = [];
  let i = startIdx;

  while (i < lines.length) {
    const cur = lines[i]!;
    if (cur.indent < expectedIndent) break;
    if (cur.indent > expectedIndent) {
      throw new PyRuntimeError('IndentationError', cur.lineNo, `Kutilmagan chekinish (${cur.indent} boʻsh joy)`);
    }

    const txt = cur.text;
    if (txt === 'pass') {
      stmts.push({ kind: 'pass', line: cur.lineNo });
      i += 1;
      continue;
    }
    if (txt === 'break') {
      stmts.push({ kind: 'break', line: cur.lineNo });
      i += 1;
      continue;
    }
    if (txt === 'continue') {
      stmts.push({ kind: 'continue', line: cur.lineNo });
      i += 1;
      continue;
    }
    if (txt === 'return' || txt.startsWith('return ')) {
      stmts.push({ kind: 'return', line: cur.lineNo, expr: txt === 'return' ? null : txt.slice(7).trim() });
      i += 1;
      continue;
    }
    if (txt.startsWith('assert ')) {
      const rest = txt.slice(7);
      const parts = splitTopLevel(rest, ',');
      stmts.push({
        kind: 'assert',
        line: cur.lineNo,
        expr: parts[0]!.trim(),
        msg: parts[1] ? parts[1].trim() : null,
      });
      i += 1;
      continue;
    }

    if (txt.startsWith('def ')) {
      const m = txt.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (!m) throw new PyRuntimeError('SyntaxError', cur.lineNo, 'def sarlavhasi notoʻgʻri');
      const params = m[2]!
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const next = lines[i + 1];
      if (!next || next.indent <= cur.indent) {
        throw new PyRuntimeError('IndentationError', cur.lineNo + 1, 'def ichida boʻsh joy bilan boshlangan qator kerak');
      }
      const parsedBody = parseBlock(lines, i + 1, next.indent);
      stmts.push({ kind: 'def', line: cur.lineNo, name: m[1]!, params, body: parsedBody.stmts });
      i = parsedBody.nextIdx;
      continue;
    }

    if (txt.startsWith('if ')) {
      if (!txt.endsWith(':')) throw new PyRuntimeError('SyntaxError', cur.lineNo, 'if oxirida : belgisini qoʻying');
      const branches: Array<{ cond: string | null; body: StmtNode[]; line: number }> = [];
      const firstCond = txt.slice(3, -1).trim();
      const firstNext = lines[i + 1];
      if (!firstNext || firstNext.indent <= cur.indent) {
        throw new PyRuntimeError('IndentationError', cur.lineNo + 1, 'if ichida boʻsh joy bilan qator yozing');
      }
      const firstBody = parseBlock(lines, i + 1, firstNext.indent);
      branches.push({ cond: firstCond, body: firstBody.stmts, line: cur.lineNo });
      i = firstBody.nextIdx;

      while (i < lines.length && lines[i]!.indent === cur.indent) {
        const branchTxt = lines[i]!.text;
        const bLine = lines[i]!.lineNo;
        if (branchTxt.startsWith('elif ')) {
          if (!branchTxt.endsWith(':')) throw new PyRuntimeError('SyntaxError', bLine, 'elif oxirida : kerak');
          const cond = branchTxt.slice(5, -1).trim();
          const bNext = lines[i + 1];
          if (!bNext || bNext.indent <= cur.indent) {
            throw new PyRuntimeError('IndentationError', bLine + 1, 'elif ichida chekinish kerak');
          }
          const bBody = parseBlock(lines, i + 1, bNext.indent);
          branches.push({ cond, body: bBody.stmts, line: bLine });
          i = bBody.nextIdx;
        } else if (branchTxt === 'else:') {
          const bNext = lines[i + 1];
          if (!bNext || bNext.indent <= cur.indent) {
            throw new PyRuntimeError('IndentationError', bLine + 1, 'else ichida chekinish kerak');
          }
          const bBody = parseBlock(lines, i + 1, bNext.indent);
          branches.push({ cond: null, body: bBody.stmts, line: bLine });
          i = bBody.nextIdx;
          break;
        } else {
          break;
        }
      }

      stmts.push({ kind: 'if', line: cur.lineNo, branches });
      continue;
    }

    if (txt.startsWith('for ')) {
      const m = txt.match(/^for\s+([A-Za-z_]\w*)\s+in\s+(.+):$/);
      if (!m) throw new PyRuntimeError('SyntaxError', cur.lineNo, 'for ... in ...: shaklini tekshiring');
      const next = lines[i + 1];
      if (!next || next.indent <= cur.indent) {
        throw new PyRuntimeError('IndentationError', cur.lineNo + 1, 'for sikli ichida chekinish kerak');
      }
      const parsedBody = parseBlock(lines, i + 1, next.indent);
      stmts.push({ kind: 'for', line: cur.lineNo, varName: m[1]!, iterExpr: m[2]!.trim(), body: parsedBody.stmts });
      i = parsedBody.nextIdx;
      continue;
    }

    if (txt.startsWith('while ')) {
      if (!txt.endsWith(':')) throw new PyRuntimeError('SyntaxError', cur.lineNo, 'while oxirida : belgisini qoʻying');
      const cond = txt.slice(6, -1).trim();
      const next = lines[i + 1];
      if (!next || next.indent <= cur.indent) {
        throw new PyRuntimeError('IndentationError', cur.lineNo + 1, 'while sikli ichida chekinish kerak');
      }
      const parsedBody = parseBlock(lines, i + 1, next.indent);
      stmts.push({ kind: 'while', line: cur.lineNo, cond, body: parsedBody.stmts });
      i = parsedBody.nextIdx;
      continue;
    }

    if (txt === 'try:') {
      const next = lines[i + 1];
      if (!next || next.indent <= cur.indent) {
        throw new PyRuntimeError('IndentationError', cur.lineNo + 1, 'try ichida chekinish kerak');
      }
      const tryParsed = parseBlock(lines, i + 1, next.indent);
      i = tryParsed.nextIdx;
      const exLine = lines[i];
      if (!exLine || exLine.indent !== cur.indent || !/^except(?:\s+[A-Za-z_]\w*)?(?:\s+as\s+[A-Za-z_]\w*)?:$/.test(exLine.text)) {
        throw new PyRuntimeError('SyntaxError', cur.lineNo, 'try blokidan keyin except: yozilishi kerak');
      }
      const exNext = lines[i + 1];
      if (!exNext || exNext.indent <= cur.indent) {
        throw new PyRuntimeError('IndentationError', exLine.lineNo + 1, 'except ichida chekinish kerak');
      }
      const exParsed = parseBlock(lines, i + 1, exNext.indent);
      stmts.push({ kind: 'try', line: cur.lineNo, tryBody: tryParsed.stmts, exceptBody: exParsed.stmts });
      i = exParsed.nextIdx;
      continue;
    }

    // Check assignment (`=`, `+=`, `-=`, `*=`, `//=`, `%=`) at top bracket depth
    const assignMatch = findTopLevelAssignment(txt);
    if (assignMatch) {
      stmts.push({
        kind: 'assign',
        line: cur.lineNo,
        target: assignMatch.target,
        op: assignMatch.op,
        expr: assignMatch.expr,
      });
      i += 1;
      continue;
    }

    stmts.push({ kind: 'expr', line: cur.lineNo, expr: txt });
    i += 1;
  }

  return { stmts, nextIdx: i };
}

function findTopLevelAssignment(txt: string): { target: string; op: string; expr: string } | null {
  let depth = 0;
  let quote: string | null = null;
  const ops = ['//=', '+=', '-=', '*=', '%=', '='];

  for (let i = 0; i < txt.length; i += 1) {
    const ch = txt[i]!;
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    else if (depth === 0) {
      for (const op of ops) {
        if (txt.startsWith(op, i)) {
          if (op === '=') {
            const prev = txt[i - 1];
            const next = txt[i + 1];
            if (next === '=' || prev === '=' || prev === '!' || prev === '<' || prev === '>') {
              continue;
            }
          }
          return {
            target: txt.slice(0, i).trim(),
            op,
            expr: txt.slice(i + op.length).trim(),
          };
        }
      }
    }
  }
  return null;
}

function splitTopLevel(expr: string, sep: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < expr.length; i += 1) {
    const ch = expr[i]!;
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    else if (depth === 0 && expr.startsWith(sep, i)) {
      parts.push(expr.slice(start, i));
      start = i + sep.length;
      i += sep.length - 1;
    }
  }
  parts.push(expr.slice(start));
  return parts;
}

interface PyFunc {
  params: string[];
  body: StmtNode[];
  closure: Map<string, PyValue>;
}

interface Env {
  vars: Map<string, PyValue>;
  parent: Env | null;
}

export function runPythonCode(source: string, options: PythonRunOptions = {}): PythonRunResult {
  const maxSteps = options.maxSteps ?? 5000;
  const maxDepth = options.maxDepth ?? 40;
  const inputQueue = [...(options.inputs ?? [])];
  const output: string[] = [];
  const funcs = new Map<string, PyFunc>();
  const globalEnv: Env = { vars: new Map<string, PyValue>(), parent: null };
  let stepsExecuted = 0;
  let callDepth = 0;

  const lookup = (env: Env, name: string, line: number): PyValue => {
    let cur: Env | null = env;
    while (cur) {
      if (cur.vars.has(name)) return cur.vars.get(name)!;
      cur = cur.parent;
    }
    throw new PyRuntimeError('NameError', line, name);
  };

  const assignVar = (env: Env, name: string, value: PyValue) => {
    env.vars.set(name, value);
  };

  const stepGuard = (line: number) => {
    stepsExecuted += 1;
    if (stepsExecuted > maxSteps) {
      throw new PyRuntimeError('TimeoutError', line, 'Max steps exceeded');
    }
  };

  const evalStringLiteral = (raw: string, env: Env, line: number): string => {
    let s = raw;
    let isF = false;
    if (s.startsWith('f"') || s.startsWith("f'")) {
      isF = true;
      s = s.slice(1);
    }
    let inner = s.slice(1, -1);
    inner = inner
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'");
    if (!isF) return inner;
    return inner.replace(/\{([^{}]+)\}/g, (_, codeExpr: string) =>
      formatPyValue(evalExpr(codeExpr.trim(), env, line), true)
    );
  };

  const findTopKeywordOp = (expr: string, kw: string): number => {
    let depth = 0;
    let quote: string | null = null;
    for (let i = 0; i < expr.length; i += 1) {
      const ch = expr[i]!;
      if (quote) {
        if (ch === '\\') i += 1;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === '(' || ch === '[' || ch === '{') depth += 1;
      else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
      else if (depth === 0 && expr.startsWith(kw, i)) {
        return i;
      }
    }
    return -1;
  };

  const findRightmostBinaryOp = (expr: string, ops: string[]): { idx: number; op: string } | null => {
    let depth = 0;
    let quote: string | null = null;
    let best: { idx: number; op: string } | null = null;
    for (let i = 0; i < expr.length; i += 1) {
      const ch = expr[i]!;
      if (quote) {
        if (ch === '\\') i += 1;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        continue;
      }
      if (ch === '(' || ch === '[' || ch === '{') depth += 1;
      else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
      else if (depth === 0) {
        for (const op of ops) {
          if (expr.startsWith(op, i)) {
            if ((op === '+' || op === '-') && i === 0) continue;
            if ((op === '+' || op === '-') && /[+\-*/%(,=<>]/.test(expr.slice(0, i).trim().slice(-1))) {
              continue;
            }
            if ((op === '*' && (expr[i + 1] === '*' || expr[i - 1] === '*')) || (op === '/' && (expr[i + 1] === '/' || expr[i - 1] === '/'))) {
              continue;
            }
            best = { idx: i, op };
          }
        }
      }
    }
    return best;
  };

  const unwrapOuterParens = (s: string): string => {
    let cur = s.trim();
    while (cur.startsWith('(') && cur.endsWith(')')) {
      let depth = 0;
      let quote: string | null = null;
      let wrapsAll = true;
      for (let i = 0; i < cur.length; i += 1) {
        const ch = cur[i]!;
        if (quote) {
          if (ch === '\\') i += 1;
          else if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '(') depth += 1;
        else if (ch === ')') {
          depth -= 1;
          if (depth === 0 && i < cur.length - 1) {
            wrapsAll = false;
            break;
          }
        }
      }
      if (!wrapsAll) break;
      const inside = cur.slice(1, -1).trim();
      if (splitTopLevel(inside, ',').length > 1) break;
      cur = inside;
    }
    return cur;
  };

  const applyBinary = (op: string, a: PyValue, b: PyValue, line: number): PyValue => {
    if (op === '+') {
      if (typeof a === 'number' && typeof b === 'number') return a + b;
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
      throw new PyRuntimeError('TypeError', line, `${typeof a} + ${typeof b}`);
    }
    if (op === '-') {
      if (typeof a === 'number' && typeof b === 'number') return a - b;
      throw new PyRuntimeError('TypeError', line, `${typeof a} - ${typeof b}`);
    }
    if (op === '*') {
      if (typeof a === 'number' && typeof b === 'number') return a * b;
      if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, b));
      if (Array.isArray(a) && typeof b === 'number') {
        const res: PyValue[] = [];
        for (let k = 0; k < b; k += 1) res.push(...a);
        return res;
      }
      throw new PyRuntimeError('TypeError', line, `${typeof a} * ${typeof b}`);
    }
    if (op === '/' || op === '//' || op === '%') {
      if (typeof a !== 'number' || typeof b !== 'number') {
        throw new PyRuntimeError('TypeError', line, `${typeof a} ${op} ${typeof b}`);
      }
      if (b === 0) throw new PyRuntimeError('ZeroDivisionError', line, 'division by zero');
      if (op === '/') return a / b;
      if (op === '//') return Math.floor(a / b);
      return ((a % b) + b) % b;
    }
    if (op === '**') {
      if (typeof a === 'number' && typeof b === 'number') return a ** b;
      throw new PyRuntimeError('TypeError', line, 'pow');
    }
    throw new PyRuntimeError('SyntaxError', line, op);
  };

  const callBuiltinOrFunc = (callee: string, argExprs: string[], env: Env, line: number): PyValue => {
    const args = argExprs.map((a) => evalExpr(a, env, line));

    if (options.envFunctions && callee in options.envFunctions) {
      return options.envFunctions[callee]!(...args);
    }

    if (callee === 'print') {
      output.push(args.map((v) => formatPyValue(v, true)).join(' '));
      return null;
    }
    if (callee === 'input') {
      if (args[0] !== undefined) output.push(formatPyValue(args[0], true));
      return inputQueue.length > 0 ? inputQueue.shift()! : '';
    }
    if (callee === 'len') {
      const target = args[0];
      if (typeof target === 'string' || Array.isArray(target)) return target.length;
      if (target && typeof target === 'object') return Object.keys(target).length;
      throw new PyRuntimeError('TypeError', line, 'len() faqat matn, roʻyxat yoki lugʻatga qoʻllanadi');
    }
    if (callee === 'range') {
      let start = 0;
      let stop = 0;
      let step = 1;
      if (args.length === 1) stop = Number(args[0]);
      else if (args.length === 2) {
        start = Number(args[0]);
        stop = Number(args[1]);
      } else if (args.length >= 3) {
        start = Number(args[0]);
        stop = Number(args[1]);
        step = Number(args[2]);
      }
      if (!Number.isFinite(start) || !Number.isFinite(stop) || !Number.isFinite(step) || step === 0) {
        throw new PyRuntimeError('ValueError', line, 'range() parametrlari notoʻgʻri');
      }
      const res: number[] = [];
      for (let v = start; step > 0 ? v < stop : v > stop; v += step) {
        res.push(v);
        if (res.length > 2000) break;
      }
      return res;
    }
    if (callee === 'int') {
      const v = args[0];
      if (typeof v === 'number') return Math.trunc(v);
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (typeof v === 'string' && /^-?\d+$/.test(v.trim())) return parseInt(v.trim(), 10);
      throw new PyRuntimeError('ValueError', line, `int(${formatPyValue(v ?? null)})`);
    }
    if (callee === 'float') {
      const n = Number(args[0]);
      if (Number.isNaN(n)) throw new PyRuntimeError('ValueError', line, 'float()');
      return n;
    }
    if (callee === 'str') return formatPyValue(args[0] ?? '', true);
    if (callee === 'bool') return isTruthy(args[0] ?? false);
    if (callee === 'abs') return Math.abs(Number(args[0]));
    if (callee === 'round') return Math.round(Number(args[0]));
    if (callee === 'sum') {
      const arr = args[0];
      if (!Array.isArray(arr)) throw new PyRuntimeError('TypeError', line, 'sum() roʻyxat kutadi');
      return arr.reduce<number>((acc, x) => acc + Number(x), 0);
    }
    if (callee === 'min' || callee === 'max') {
      const arr = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
      if (arr.length === 0) throw new PyRuntimeError('ValueError', line, `${callee}() boʻsh`);
      return callee === 'min'
        ? Math.min(...arr.map(Number))
        : Math.max(...arr.map(Number));
    }
    if (callee === 'sorted') {
      const arr = args[0];
      if (!Array.isArray(arr)) throw new PyRuntimeError('TypeError', line, 'sorted()');
      return [...arr].sort((a, b) => Number(a) - Number(b));
    }
    if (callee === 'enumerate') {
      const arr = args[0];
      if (!Array.isArray(arr)) throw new PyRuntimeError('TypeError', line, 'enumerate()');
      return arr.map((item, idx) => [idx, item]);
    }
    if (callee === 'list') {
      const v = args[0];
      if (Array.isArray(v)) return [...v];
      if (typeof v === 'string') return v.split('');
      return [];
    }
    if (callee === 'tuple') {
      const v = args[0];
      if (Array.isArray(v)) return [...v];
      if (typeof v === 'string') return v.split('');
      return [];
    }
    if (callee === 'set') {
      const v = args[0];
      const items = Array.isArray(v) ? v : typeof v === 'string' ? v.split('') : [];
      const unique: PyValue[] = [];
      for (const item of items) {
        if (!unique.some((u) => deepEqual(u, item))) unique.push(item);
      }
      return unique;
    }

    const fn = funcs.get(callee);
    if (!fn) throw new PyRuntimeError('NameError', line, callee);
    callDepth += 1;
    if (callDepth > maxDepth) {
      callDepth -= 1;
      throw new PyRuntimeError('RecursionError', line, callee);
    }
    const localEnv: Env = { vars: new Map(fn.closure), parent: globalEnv };
    fn.params.forEach((p, idx) => {
      localEnv.vars.set(p, args[idx] ?? null);
    });
    try {
      execBlock(fn.body, localEnv);
      callDepth -= 1;
      return null;
    } catch (sig) {
      callDepth -= 1;
      if (sig instanceof ReturnSignal) return sig.value;
      throw sig;
    }
  };

  const evalMethodCall = (targetExpr: string, method: string, argExprs: string[], env: Env, line: number): PyValue => {
    const obj = evalExpr(targetExpr, env, line);
    const args = argExprs.map((a) => evalExpr(a, env, line));
    if (Array.isArray(obj)) {
      if (method === 'append') {
        obj.push(args[0] ?? null);
        return null;
      }
      if (method === 'pop') {
        if (obj.length === 0) throw new PyRuntimeError('IndexError', line, 'boʻsh roʻyxatdan pop()');
        if (args.length > 0) {
          const idx = Number(args[0]);
          const norm = idx < 0 ? obj.length + idx : idx;
          if (!Number.isInteger(norm) || norm < 0 || norm >= obj.length) {
            throw new PyRuntimeError('IndexError', line, `pop(${idx})`);
          }
          return obj.splice(norm, 1)[0] ?? null;
        }
        return obj.pop() ?? null;
      }
      if (method === 'sort') {
        obj.sort((a, b) => Number(a) - Number(b));
        return null;
      }
    }
    if (typeof obj === 'string') {
      if (method === 'lower') return obj.toLowerCase();
      if (method === 'upper') return obj.toUpperCase();
      if (method === 'strip') return obj.trim();
      if (method === 'split') return obj.split(typeof args[0] === 'string' ? args[0] : /\s+/);
      if (method === 'replace') return obj.replaceAll(String(args[0] ?? ''), String(args[1] ?? ''));
    }
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      if (method === 'get') {
        const k = String(args[0] ?? '');
        return k in obj ? obj[k]! : (args[1] ?? null);
      }
      if (method === 'keys') return Object.keys(obj);
      if (method === 'values') return Object.values(obj);
    }
    throw new PyRuntimeError('TypeError', line, `Metod topilmadi: .${method}()`);
  };

  const evalExpr = (rawExpr: string, env: Env, line: number): PyValue => {
    const expr = unwrapOuterParens(rawExpr);
    if (!expr) throw new PyRuntimeError('SyntaxError', line, 'Boʻsh ifoda');

    // Ternary `a if cond else b`
    const ifIdx = findTopKeywordOp(expr, ' if ');
    if (ifIdx > 0) {
      const elseIdx = findTopKeywordOp(expr.slice(ifIdx + 4), ' else ');
      if (elseIdx > 0) {
        const trueExpr = expr.slice(0, ifIdx).trim();
        const condExpr = expr.slice(ifIdx + 4, ifIdx + 4 + elseIdx).trim();
        const falseExpr = expr.slice(ifIdx + 4 + elseIdx + 6).trim();
        return isTruthy(evalExpr(condExpr, env, line))
          ? evalExpr(trueExpr, env, line)
          : evalExpr(falseExpr, env, line);
      }
    }

    // Boolean `or`, `and`, `not`
    const orIdx = findTopKeywordOp(expr, ' or ');
    if (orIdx > 0) {
      const left = evalExpr(expr.slice(0, orIdx), env, line);
      return isTruthy(left) ? left : evalExpr(expr.slice(orIdx + 4), env, line);
    }
    const andIdx = findTopKeywordOp(expr, ' and ');
    if (andIdx > 0) {
      const left = evalExpr(expr.slice(0, andIdx), env, line);
      return !isTruthy(left) ? left : evalExpr(expr.slice(andIdx + 5), env, line);
    }
    if (expr.startsWith('not ')) {
      return !isTruthy(evalExpr(expr.slice(4), env, line));
    }

    // Comparisons
    for (const cop of [' not in ', ' in ', ' == ', ' != ', ' <= ', ' >= ', ' < ', ' > ', '==', '!=', '<=', '>=', '<', '>']) {
      const cIdx = findTopKeywordOp(expr, cop);
      if (cIdx > 0) {
        const left = evalExpr(expr.slice(0, cIdx), env, line);
        const right = evalExpr(expr.slice(cIdx + cop.length), env, line);
        const op = cop.trim();
        if (op === '==') return deepEqual(left, right);
        if (op === '!=') return !deepEqual(left, right);
        if (op === '<') return Number(left) < Number(right);
        if (op === '>') return Number(left) > Number(right);
        if (op === '<=') return Number(left) <= Number(right);
        if (op === '>=') return Number(left) >= Number(right);
        if (op === 'in' || op === 'not in') {
          const found =
            Array.isArray(right)
              ? right.some((item) => deepEqual(left, item))
              : typeof right === 'string'
                ? right.includes(String(left))
                : right && typeof right === 'object'
                  ? String(left) in right
                  : false;
          return op === 'in' ? found : !found;
        }
      }
    }

    // Arithmetic + / -
    const addSub = findRightmostBinaryOp(expr, ['+', '-']);
    if (addSub) {
      return applyBinary(
        addSub.op,
        evalExpr(expr.slice(0, addSub.idx), env, line),
        evalExpr(expr.slice(addSub.idx + addSub.op.length), env, line),
        line
      );
    }

    // Arithmetic * / // %
    const mulDiv = findRightmostBinaryOp(expr, ['//', '*', '/', '%']);
    if (mulDiv) {
      return applyBinary(
        mulDiv.op,
        evalExpr(expr.slice(0, mulDiv.idx), env, line),
        evalExpr(expr.slice(mulDiv.idx + mulDiv.op.length), env, line),
        line
      );
    }

    // Power **
    const powIdx = findTopKeywordOp(expr, '**');
    if (powIdx > 0) {
      return applyBinary(
        '**',
        evalExpr(expr.slice(0, powIdx), env, line),
        evalExpr(expr.slice(powIdx + 2), env, line),
        line
      );
    }

    // Unary minus
    if (expr.startsWith('-')) {
      const val = evalExpr(expr.slice(1), env, line);
      if (typeof val !== 'number') throw new PyRuntimeError('TypeError', line, 'unariy minus');
      return -val;
    }

    // Literals
    if (expr === 'True') return true;
    if (expr === 'False') return false;
    if (expr === 'None') return null;
    if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);
    if (
      (expr.startsWith('"') && expr.endsWith('"')) ||
      (expr.startsWith("'") && expr.endsWith("'")) ||
      (expr.startsWith('f"') && expr.endsWith('"')) ||
      (expr.startsWith("f'") && expr.endsWith("'"))
    ) {
      return evalStringLiteral(expr, env, line);
    }

    // Tuple literal `(a, b)` (when comma is present inside outer parens)
    if (expr.startsWith('(') && expr.endsWith(')')) {
      const inner = expr.slice(1, -1).trim();
      const parts = splitTopLevel(inner, ',');
      if (parts.length > 1) {
        return parts.filter((s) => s.trim()).map((item) => evalExpr(item, env, line));
      }
    }

    // List literal or list comprehension `[...]`
    if (expr.startsWith('[') && expr.endsWith(']')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      const forCompIdx = findTopKeywordOp(inner, ' for ');
      if (forCompIdx > 0) {
        const mapExpr = inner.slice(0, forCompIdx).trim();
        const rest = inner.slice(forCompIdx + 5).trim();
        const inIdx = findTopKeywordOp(rest, ' in ');
        if (inIdx < 0) throw new PyRuntimeError('SyntaxError', line, 'roʻyxat generatori');
        const varName = rest.slice(0, inIdx).trim();
        const iterAndFilter = rest.slice(inIdx + 4).trim();
        const filterIdx = findTopKeywordOp(iterAndFilter, ' if ');
        const iterExpr = filterIdx > 0 ? iterAndFilter.slice(0, filterIdx).trim() : iterAndFilter;
        const filterExpr = filterIdx > 0 ? iterAndFilter.slice(filterIdx + 4).trim() : null;
        const iterVal = evalExpr(iterExpr, env, line);
        if (!Array.isArray(iterVal)) throw new PyRuntimeError('TypeError', line, 'iterable kutilgan');
        const outList: PyValue[] = [];
        for (const item of iterVal) {
          const compEnv: Env = { vars: new Map([[varName, item]]), parent: env };
          if (!filterExpr || isTruthy(evalExpr(filterExpr, compEnv, line))) {
            outList.push(evalExpr(mapExpr, compEnv, line));
          }
        }
        return outList;
      }
      return splitTopLevel(inner, ',').filter((s) => s.trim()).map((item) => evalExpr(item, env, line));
    }

    // Dict literal `{k: v}`
    if (expr.startsWith('{') && expr.endsWith('}')) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return {};
      const outObj: Record<string, PyValue> = {};
      for (const pair of splitTopLevel(inner, ',')) {
        if (!pair.trim()) continue;
        const kv = splitTopLevel(pair, ':');
        if (kv.length !== 2) throw new PyRuntimeError('SyntaxError', line, 'lugʻat juftligi');
        const key = String(evalExpr(kv[0]!, env, line));
        outObj[key] = evalExpr(kv[1]!, env, line);
      }
      return outObj;
    }

    // Balanced trailing call `(args)`: either `callee(args)` or `target.method(args)`
    if (expr.endsWith(')')) {
      let depth = 0;
      let quote: string | null = null;
      let openParen = -1;
      for (let i = expr.length - 1; i >= 0; i -= 1) {
        const ch = expr[i]!;
        if (quote) {
          if (ch === quote && expr[i - 1] !== '\\') quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === ')') depth += 1;
        else if (ch === '(') {
          depth -= 1;
          if (depth === 0) {
            openParen = i;
            break;
          }
        }
      }
      if (openParen > 0) {
        const calleePart = expr.slice(0, openParen).trim();
        const argStr = expr.slice(openParen + 1, -1).trim();
        const args = argStr ? splitTopLevel(argStr, ',') : [];
        if (/^[A-Za-z_]\w*$/.test(calleePart)) {
          return callBuiltinOrFunc(calleePart, args, env, line);
        }
        const mDot = calleePart.match(/^(.+)\.([A-Za-z_]\w*)$/);
        if (mDot) {
          return evalMethodCall(mDot[1]!.trim(), mDot[2]!, args, env, line);
        }
      }
    }

    // Index / slice `target[idx]` or `target[start:end]`
    if (expr.endsWith(']')) {
      let depth = 0;
      let openBracket = -1;
      for (let i = expr.length - 1; i >= 0; i -= 1) {
        if (expr[i] === ']') depth += 1;
        else if (expr[i] === '[') {
          depth -= 1;
          if (depth === 0) {
            openBracket = i;
            break;
          }
        }
      }
      if (openBracket > 0) {
        const base = evalExpr(expr.slice(0, openBracket), env, line);
        const keyRaw = expr.slice(openBracket + 1, -1).trim();
        if (Array.isArray(base) || typeof base === 'string') {
          const sliceParts = splitTopLevel(keyRaw, ':');
          if (sliceParts.length === 2) {
            const rawStart = sliceParts[0]!.trim();
            const rawEnd = sliceParts[1]!.trim();
            const s = rawStart ? Number(evalExpr(rawStart, env, line)) : 0;
            const e = rawEnd ? Number(evalExpr(rawEnd, env, line)) : base.length;
            return base.slice(s, e);
          }
          const idxVal = evalExpr(keyRaw, env, line);
          if (typeof idxVal !== 'number') throw new PyRuntimeError('TypeError', line, 'indeks butun son boʻlishi kerak');
          const normIdx = idxVal < 0 ? base.length + idxVal : idxVal;
          if (normIdx < 0 || normIdx >= base.length) {
            throw new PyRuntimeError('IndexError', line, `indeks ${idxVal}`);
          }
          return base[normIdx]!;
        }
        if (base && typeof base === 'object') {
          const key = String(evalExpr(keyRaw, env, line));
          if (!(key in base)) throw new PyRuntimeError('KeyError', line, key);
          return base[key]!;
        }
        throw new PyRuntimeError('TypeError', line, 'indekslab boʻlmaydigan tur');
      }
    }

    // Identifier
    if (/^[A-Za-z_]\w*$/.test(expr)) {
      return lookup(env, expr, line);
    }

    throw new PyRuntimeError('SyntaxError', line, `tushunarsiz ifoda: ${expr}`);
  };

  const execBlock = (stmts: StmtNode[], env: Env): void => {
    for (const stmt of stmts) {
      stepGuard(stmt.line);
      switch (stmt.kind) {
        case 'pass':
          break;
        case 'break':
          throw new BreakSignal();
        case 'continue':
          throw new ContinueSignal();
        case 'return':
          throw new ReturnSignal(stmt.expr ? evalExpr(stmt.expr, env, stmt.line) : null);
        case 'assert': {
          const ok = isTruthy(evalExpr(stmt.expr, env, stmt.line));
          if (!ok) {
            const msg = stmt.msg ? formatPyValue(evalExpr(stmt.msg, env, stmt.line), true) : stmt.expr;
            throw new PyRuntimeError('AssertionError', stmt.line, msg);
          }
          break;
        }
        case 'def':
          funcs.set(stmt.name, { params: stmt.params, body: stmt.body, closure: new Map(env.vars) });
          break;
        case 'assign': {
          const assignSingle = (target: string, val: PyValue) => {
            if (target.endsWith(']') && target.includes('[')) {
              const bIdx = target.indexOf('[');
              const container = evalExpr(target.slice(0, bIdx), env, stmt.line);
              const keyVal = evalExpr(target.slice(bIdx + 1, -1), env, stmt.line);
              if (Array.isArray(container)) {
                const i = Number(keyVal);
                if (i < 0 || i >= container.length) throw new PyRuntimeError('IndexError', stmt.line, String(i));
                container[i] = val;
              } else if (container && typeof container === 'object') {
                container[String(keyVal)] = val;
              }
            } else if (/^[A-Za-z_]\w*$/.test(target)) {
              assignVar(env, target, val);
            } else {
              throw new PyRuntimeError('SyntaxError', stmt.line, `oʻzgaruvchi nomi notoʻgʻri: ${target}`);
            }
          };

          const targetParts = splitTopLevel(stmt.target, ',').map((p) => p.trim()).filter(Boolean);
          if (stmt.op === '=' && targetParts.length > 1) {
            const rhsParts = splitTopLevel(stmt.expr, ',');
            const values: PyValue[] =
              rhsParts.length === targetParts.length
                ? rhsParts.map((e) => evalExpr(e, env, stmt.line))
                : (() => {
                    const v = evalExpr(stmt.expr, env, stmt.line);
                    return Array.isArray(v) ? v : [v];
                  })();
            if (values.length !== targetParts.length) {
              throw new PyRuntimeError('ValueError', stmt.line, 'Unpack qilishda qiymatlar soni mos emas');
            }
            targetParts.forEach((tp, idx) => assignSingle(tp, values[idx]!));
            break;
          }

          const rhs = evalExpr(stmt.expr, env, stmt.line);
          if (stmt.op === '=') {
            assignSingle(stmt.target, rhs);
          } else if (/^[A-Za-z_]\w*$/.test(stmt.target)) {
            const prev = lookup(env, stmt.target, stmt.line);
            const binOp = stmt.op.slice(0, -1);
            assignVar(env, stmt.target, applyBinary(binOp, prev, rhs, stmt.line));
          } else {
            throw new PyRuntimeError('SyntaxError', stmt.line, `oʻzgaruvchi nomi notoʻgʻri: ${stmt.target}`);
          }
          break;
        }
        case 'expr':
          evalExpr(stmt.expr, env, stmt.line);
          break;
        case 'if': {
          for (const br of stmt.branches) {
            if (br.cond === null || isTruthy(evalExpr(br.cond, env, br.line))) {
              execBlock(br.body, env);
              break;
            }
          }
          break;
        }
        case 'for': {
          const iter = evalExpr(stmt.iterExpr, env, stmt.line);
          const items: PyValue[] = Array.isArray(iter)
            ? iter
            : typeof iter === 'string'
              ? iter.split('')
              : iter && typeof iter === 'object'
                ? Object.keys(iter)
                : (() => {
                    throw new PyRuntimeError('TypeError', stmt.line, 'for sikli roʻyxat yoki matn kutadi');
                  })();
          for (const item of items) {
            stepGuard(stmt.line);
            assignVar(env, stmt.varName, item);
            try {
              execBlock(stmt.body, env);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
        case 'while': {
          while (isTruthy(evalExpr(stmt.cond, env, stmt.line))) {
            stepGuard(stmt.line);
            try {
              execBlock(stmt.body, env);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
        case 'try': {
          try {
            execBlock(stmt.tryBody, env);
          } catch (err) {
            if (err instanceof ReturnSignal || err instanceof BreakSignal || err instanceof ContinueSignal) {
              throw err;
            }
            execBlock(stmt.exceptBody, env);
          }
          break;
        }
      }
    }
  };

  try {
    const lines = parseLines(source);
    const { stmts } = parseBlock(lines, 0, 0);
    execBlock(stmts, globalEnv);
    const varsOut: Record<string, string> = {};
    for (const [k, v] of globalEnv.vars.entries()) {
      varsOut[k] = formatPyValue(v, false);
    }
    return { ok: true, output, stepsExecuted, variables: varsOut };
  } catch (err) {
    if (err instanceof PyRuntimeError) {
      return {
        ok: false,
        output,
        stepsExecuted,
        variables: {},
        error: translatePythonErrorUz(err.kind, err.line, err.detail),
      };
    }
    return {
      ok: false,
      output,
      stepsExecuted,
      variables: {},
      error: translatePythonErrorUz('SyntaxError', 1, err instanceof Error ? err.message : 'Xatolik'),
    };
  }
}
