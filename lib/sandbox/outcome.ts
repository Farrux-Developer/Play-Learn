// What checking a task reports back to the page.

export type CheckResult = {
  name: string;
  passed: boolean;
  // Why it failed.
  message?: string;
  // What the learner's code printed during this check.
  logs?: string[];
};

export type ResultTable = {
  columns: string[];
  // Cells already turned into text; null stays null.
  rows: (string | null)[][];
  // How many rows there were before the table was cut for display.
  total: number;
};

export type CheckOutcome = {
  passed: boolean;
  results: CheckResult[];
  // What the learner's code printed on its own.
  logs: string[];
  // Set when nothing could be checked: a syntax error, a crash, a timeout.
  error?: string;
  // SQL tasks: the learner's result next to the wanted one.
  actual?: ResultTable;
  expected?: ResultTable;
};

export function failedOutcome(error: string, logs: string[] = []): CheckOutcome {
  return { passed: false, results: [], logs, error };
}

export function outcomeOf(results: CheckResult[], logs: string[] = []): CheckOutcome {
  return {
    passed: results.length > 0 && results.every((result) => result.passed),
    results,
    logs,
  };
}
