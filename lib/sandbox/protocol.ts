// The messages between the page and the sandbox workers.

import type { CodeLanguage, CompileResult } from "@/lib/sandbox/compile";
import type { CheckOutcome } from "@/lib/sandbox/outcome";
import type { CodeRequest } from "@/lib/sandbox/run-code";
import type { SqlRequest } from "@/lib/sandbox/run-sql";

export type CompileRequest = {
  id: number;
  source: string;
  language: CodeLanguage;
};

export type CompileResponse = {
  id: number;
  result: CompileResult;
  // Set when esbuild itself could not be loaded: the worker is of no further use.
  broken?: boolean;
};

export type RunRequest =
  { kind: "code"; request: CodeRequest } | { kind: "sql"; request: SqlRequest; source: string };

export type RunResponse =
  // Everything is loaded: the learner's code starts now, and so does its time limit.
  { type: "started" } | { type: "done"; outcome: CheckOutcome };
