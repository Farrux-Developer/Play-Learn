import { runPythonCode, type PythonRunOptions } from './pythonInterpreter';

export interface WorkerRunRequest {
  id: number;
  code: string;
  options?: Omit<PythonRunOptions, 'envFunctions'>;
}

self.onmessage = (e: MessageEvent<WorkerRunRequest>) => {
  const { id, code, options } = e.data;
  const result = runPythonCode(code, options);
  self.postMessage({ id, result });
};
