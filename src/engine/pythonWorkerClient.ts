import {
  runPythonCode,
  translatePythonErrorUz,
  type PythonRunOptions,
  type PythonRunResult,
} from './pythonInterpreter';

let activeWorker: Worker | null = null;
let reqId = 0;

/**
 * Runs Python code in a lazy Web Worker with a hard timeout (terminates infinite loops).
 * Falls back cleanly to direct execution if Worker API is unavailable (e.g. SSR/tests).
 */
export function runPythonInWorker(
  code: string,
  options?: Omit<PythonRunOptions, 'envFunctions'> & { timeoutMs?: number }
): Promise<PythonRunResult> {
  const timeoutMs = options?.timeoutMs ?? 1500;
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return Promise.resolve(runPythonCode(code, options));
  }

  return new Promise((resolve) => {
    reqId += 1;
    const currentId = reqId;

    if (!activeWorker) {
      activeWorker = new Worker(new URL('./pythonWorker.ts', import.meta.url), { type: 'module' });
    }

    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      activeWorker?.terminate();
      activeWorker = null;
      resolve({
        ok: false,
        output: [],
        stepsExecuted: options?.maxSteps ?? 5000,
        variables: {},
        error: translatePythonErrorUz('TimeoutError', 1, 'Time limit exceeded'),
      });
    }, timeoutMs);

    const onMsg = (ev: MessageEvent<{ id: number; result: PythonRunResult }>) => {
      if (ev.data.id !== currentId || settled) return;
      settled = true;
      window.clearTimeout(timer);
      activeWorker?.removeEventListener('message', onMsg);
      resolve(ev.data.result);
    };

    activeWorker.addEventListener('message', onMsg);
    activeWorker.postMessage({
      id: currentId,
      code,
      options: { inputs: options?.inputs, maxSteps: options?.maxSteps, maxDepth: options?.maxDepth },
    });
  });
}
