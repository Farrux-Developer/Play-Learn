import { traceAlgo } from '@/engine/algo';
import { runPythonCode, type PythonRunResult } from '@/engine/pythonInterpreter';
import { runPythonInWorker } from '@/engine/pythonWorkerClient';
import { runSqlQuery, type SqlRow } from '@/engine/sqlEngine';
import type { CodeCheckSpec, CodeExecutionMode } from './types';

export interface CodeEvalOutput {
  passed: boolean;
  outputLines: string[];
  feedbackUz: string;
  errorLine?: number;
  errorTitle?: string;
  errorFix?: string;
  sqlColumns?: string[];
  sqlRows?: SqlRow[];
}

function normalizeStr(s: string): string {
  return s.trim().replace(/\s+/g, ' ');
}

function evaluatePythonResult(res: PythonRunResult, checks: CodeCheckSpec): CodeEvalOutput {
  if (!res.ok) {
    return {
      passed: false,
      outputLines: res.output,
      feedbackUz: res.error?.uzMessage ?? 'Python kodida xatolik yuz berdi.',
      errorLine: res.error?.line,
      errorTitle: res.error?.uzTitle,
      errorFix: res.error?.fixExample,
    };
  }

  if (checks.expectedOutputLines) {
    const actual = res.output.map((l) => l.trim());
    const expected = checks.expectedOutputLines.map((l) => l.trim());
    const ok =
      actual.length === expected.length &&
      expected.every((line, i) => actual[i] === line);
    if (!ok) {
      return {
        passed: false,
        outputLines: res.output,
        feedbackUz: `Kutilgan chiqish: [${expected.join(' | ')}]. Sizda: [${actual.join(' | ') || 'boʻsh'}].`,
      };
    }
  }

  if (checks.expectedOutputContains) {
    const joined = res.output.join('\n').toLowerCase();
    for (const needle of checks.expectedOutputContains) {
      if (!joined.includes(needle.toLowerCase())) {
        return {
          passed: false,
          outputLines: res.output,
          feedbackUz: `Chiqishda "${needle}" natijasi koʻrinmadi.`,
        };
      }
    }
  }

  if (checks.requiredVars) {
    for (const [k, v] of Object.entries(checks.requiredVars)) {
      if (res.variables[k] !== v) {
        return {
          passed: false,
          outputLines: res.output,
          feedbackUz: `"${k}" oʻzgaruvchisi ${v} boʻlishi kerak edi (hozirda: ${res.variables[k] ?? 'eʼlon qilinmagan'}).`,
        };
      }
    }
  }

  return {
    passed: true,
    outputLines: res.output,
    feedbackUz: 'Barcha avtomatik tekshiruvlar muvaffaqiyatli oʻtdi!',
  };
}

export async function evaluateLessonCode(
  mode: CodeExecutionMode,
  code: string,
  checks: CodeCheckSpec,
  sqlTables?: Record<string, SqlRow[]>,
  useWorker = true
): Promise<CodeEvalOutput> {
  if (mode === 'python') {
    const fullSource = checks.assertCode ? `${code}\n\n${checks.assertCode}` : code;
    const res = useWorker
      ? await runPythonInWorker(fullSource, { inputs: checks.inputs, maxSteps: 5000 })
      : runPythonCode(fullSource, { inputs: checks.inputs, maxSteps: 5000 });
    return evaluatePythonResult(res, checks);
  }

  if (mode === 'algo') {
    const trace = traceAlgo(code, { initialVars: checks.initialVars });
    if (!trace.ok) {
      return {
        passed: false,
        outputLines: trace.output,
        feedbackUz: trace.error ?? 'Algo kodida xatolik topildi.',
      };
    }

    if (checks.expectedOutputLines) {
      const actual = trace.output.map((l) => l.trim());
      const expected = checks.expectedOutputLines.map((l) => l.trim());
      if (actual.length !== expected.length || expected.some((v, i) => actual[i] !== v)) {
        return {
          passed: false,
          outputLines: trace.output,
          feedbackUz: `Kutilgan natija: [${expected.join(', ')}]. Sizda: [${actual.join(', ') || 'boʻsh'}].`,
        };
      }
    }

    if (checks.expectedOutputContains) {
      const joined = trace.output.join('\n').toLowerCase();
      for (const needle of checks.expectedOutputContains) {
        if (!joined.includes(needle.toLowerCase())) {
          return {
            passed: false,
            outputLines: trace.output,
            feedbackUz: `Chiqishda "${needle}" qatori boʻlishi kerak.`,
          };
        }
      }
    }

    if (checks.requiredFinalVars) {
      for (const [k, v] of Object.entries(checks.requiredFinalVars)) {
        if (trace.finalVars[k] !== v) {
          return {
            passed: false,
            outputLines: trace.output,
            feedbackUz: `"${k}" qiymati ${String(v)} boʻlishi kerak edi (hozirda: ${String(trace.finalVars[k] ?? 'yoʻq')}).`,
          };
        }
      }
    }

    if (checks.minActions) {
      for (const req of checks.minActions) {
        const count = trace.actions.filter((a) => a.name === req.name).length;
        if (count < req.minCount) {
          return {
            passed: false,
            outputLines: trace.output,
            feedbackUz: `"${req.name}()" buyrugʻi kamida ${req.minCount} marta bajarilishi kerak (hozirda: ${count}).`,
          };
        }
      }
    }

    if (checks.maxActions) {
      for (const lim of checks.maxActions) {
        const count = trace.actions.filter((a) => a.name === lim.name).length;
        if (count > lim.maxCount) {
          return {
            passed: false,
            outputLines: trace.output,
            feedbackUz: `"${lim.name}()" buyrugʻi koʻpi bilan ${lim.maxCount} marta bajarilishi kerak (hozirda: ${count}).`,
          };
        }
      }
    }

    return {
      passed: true,
      outputLines: trace.output,
      feedbackUz: 'Algo dasturingiz toʻgʻri va izchil bajarildi!',
    };
  }

  if (mode === 'sql') {
    const res = runSqlQuery(code, sqlTables ?? {});
    if (!res.ok) {
      return {
        passed: false,
        outputLines: [],
        feedbackUz: res.errorUz ?? 'SQL soʻrovda xatolik bor.',
      };
    }

    if (checks.expectedColumns) {
      const okCols =
        res.columns.length === checks.expectedColumns.length &&
        checks.expectedColumns.every((c, i) => res.columns[i] === c);
      if (!okCols) {
        return {
          passed: false,
          outputLines: [],
          sqlColumns: res.columns,
          sqlRows: res.rows,
          feedbackUz: `Kutilgan ustunlar: ${checks.expectedColumns.join(', ')}. Sizda: ${res.columns.join(', ')}.`,
        };
      }
    }

    if (checks.expectedRowCount !== undefined && res.rows.length !== checks.expectedRowCount) {
      return {
        passed: false,
        outputLines: [],
        sqlColumns: res.columns,
        sqlRows: res.rows,
        feedbackUz: `${checks.expectedRowCount} ta qator chiqishi kerak edi (hozirda: ${res.rows.length} ta).`,
      };
    }

    if (checks.expectedFirstRowMatch && res.rows[0]) {
      for (const [k, v] of Object.entries(checks.expectedFirstRowMatch)) {
        if (res.rows[0][k] !== v) {
          return {
            passed: false,
            outputLines: [],
            sqlColumns: res.columns,
            sqlRows: res.rows,
            feedbackUz: `Birinchi qatordagi "${k}" qiymati "${String(v)}" boʻlishi kerak.`,
          };
        }
      }
    }

    if (checks.mustContainRows) {
      for (const targetRow of checks.mustContainRows) {
        const found = res.rows.some((r) =>
          Object.entries(targetRow).every(([k, v]) => r[k] === v)
        );
        if (!found) {
          return {
            passed: false,
            outputLines: [],
            sqlColumns: res.columns,
            sqlRows: res.rows,
            feedbackUz: 'Kutilgan maʼlumot qatori natijadan topilmadi.',
          };
        }
      }
    }

    return {
      passed: true,
      outputLines: [`${res.rows.length} qator qaytarildi`],
      sqlColumns: res.columns,
      sqlRows: res.rows,
      feedbackUz: 'SQL soʻrov aniq natija qaytardi!',
    };
  }

  if (mode === 'html') {
    const clean = code.toLowerCase();
    for (const tag of checks.requiredTags ?? []) {
      const re = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*<\\/${tag}>`, 'i');
      if (!re.test(code)) {
        return {
          passed: false,
          outputLines: [],
          feedbackUz: `<${tag}>...</${tag}> tegi toʻliq yopilgan holda boʻlishi kerak.`,
        };
      }
    }
    for (const sub of checks.requiredSubstrings ?? []) {
      if (!clean.includes(sub.toLowerCase())) {
        return {
          passed: false,
          outputLines: [],
          feedbackUz: `Kod tarkibida "${sub}" boʻlishi kerak.`,
        };
      }
    }
    for (const bad of checks.forbiddenSubstrings ?? []) {
      if (clean.includes(bad.toLowerCase())) {
        return {
          passed: false,
          outputLines: [],
          feedbackUz: `Xavfsiz yoki toʻgʻri yechimda "${bad}" ishlatilmasligi kerak.`,
        };
      }
    }
    return {
      passed: true,
      outputLines: ['HTML/CSS tekshiruvi muvaffaqiyatli oʻtdi'],
      feedbackUz: 'HTML va CSS tuzilmasi toʻgʻri yigʻildi!',
    };
  }

  // terminal / command checklist mode
  const lines = code
    .split('\n')
    .map((l) => normalizeStr(l))
    .filter(Boolean);
  const joined = lines.join('\n').toLowerCase();

  for (const cmd of checks.expectedCommands ?? []) {
    if (!lines.some((l) => l.toLowerCase() === cmd.toLowerCase() || l.toLowerCase().startsWith(cmd.toLowerCase()))) {
      return {
        passed: false,
        outputLines: lines,
        feedbackUz: `"${cmd}" buyrugʻi qatorlarda topilmadi.`,
      };
    }
  }
  for (const sub of checks.requiredSubstrings ?? []) {
    if (!joined.includes(sub.toLowerCase())) {
      return {
        passed: false,
        outputLines: lines,
        feedbackUz: `Yechimda "${sub}" qismi boʻlishi kerak.`,
      };
    }
  }
  for (const bad of checks.forbiddenSubstrings ?? []) {
    if (joined.includes(bad.toLowerCase())) {
      return {
        passed: false,
        outputLines: lines,
        feedbackUz: `Yechimda "${bad}" qolmasligi kerak.`,
      };
    }
  }

  return {
    passed: true,
    outputLines: lines,
    feedbackUz: 'Buyruqlar ketma-ketligi toʻgʻri bajarildi!',
  };
}
