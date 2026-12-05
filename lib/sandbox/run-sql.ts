// Checks an SQL task: the learner's statements and the reference solution each run on a fresh
// copy of the task's database, and their results are compared.

import type { SqlJsStatic, SqlValue } from "sql.js";
import type { SqlTask } from "@/content/schema";
import {
  type CheckOutcome,
  type ResultTable,
  failedOutcome,
  outcomeOf,
} from "@/lib/sandbox/outcome";

const SHOWN_ROWS = 50;
const CHECK_NAME = "Результат совпадает с ожидаемым";

type Table = {
  columns: string[];
  rows: SqlValue[][];
};

export type SqlRequest = Pick<SqlTask, "setup" | "solution" | "check" | "ordered">;

// Runs the statements and returns what the check reads, or the result of the last query.
function execute(
  SQL: SqlJsStatic,
  { setup, check }: SqlRequest,
  statements: string,
): Table | undefined {
  const database = new SQL.Database();
  try {
    database.run("PRAGMA foreign_keys = ON;");
    database.run(setup);
    let last: Table | undefined;
    for (const statement of database.iterateStatements(statements)) {
      const columns = statement.getColumnNames();
      const rows: SqlValue[][] = [];
      while (statement.step()) rows.push(statement.get());
      if (columns.length > 0) last = { columns, rows };
    }
    if (check === undefined) return last;
    // A query that finds no rows gives no result at all.
    const result = database.exec(check).at(0);

    return { columns: result?.columns ?? [], rows: result?.values ?? [] };
  } finally {
    database.close();
  }
}

function sameCell(first: SqlValue, second: SqlValue | undefined): boolean {
  if (typeof first === "number" && typeof second === "number") {
    return Math.abs(first - second) < 1e-9;
  }

  return first === second;
}

function sameRow(first: SqlValue[], second: SqlValue[] | undefined): boolean {
  return first.every((cell, index) => sameCell(cell, second?.[index]));
}

// Puts rows in a fixed order, so that two results can be compared as collections.
function sorted(rows: SqlValue[][]): SqlValue[][] {
  const key = (row: SqlValue[]) =>
    JSON.stringify(row.map((cell) => (typeof cell === "number" ? Number(cell.toFixed(6)) : cell)));

  return [...rows].sort((a, b) => key(a).localeCompare(key(b)));
}

function difference(
  actual: Table | undefined,
  expected: Table,
  ordered: boolean,
): string | undefined {
  if (!actual) return "Ваш запрос не вернул таблицу. Здесь нужен запрос SELECT.";
  const names = expected.columns.join(", ");
  if (actual.columns.length !== expected.columns.length) {
    return (
      `Ожидалось столбцов: ${expected.columns.length} (${names}), ` +
      `а получено: ${actual.columns.length}.`
    );
  }
  const lower = (table: Table) => table.columns.map((column) => column.toLowerCase()).join(", ");
  if (lower(actual) !== lower(expected)) {
    return `Названия столбцов должны быть такими: ${names}.`;
  }
  if (actual.rows.length !== expected.rows.length) {
    return `Ожидалось строк: ${expected.rows.length}, а получено: ${actual.rows.length}.`;
  }
  const matches = (a: SqlValue[][], b: SqlValue[][]) => a.every((row, i) => sameRow(row, b[i]));
  const sameContent = matches(sorted(actual.rows), sorted(expected.rows));
  if (ordered ? matches(actual.rows, expected.rows) : sameContent) return undefined;

  return sameContent
    ? "Строки верные, но порядок строк не тот. Проверьте ORDER BY."
    : "Строки не совпадают с ожидаемыми.";
}

function show(table: Table): ResultTable {
  return {
    columns: table.columns,
    rows: table.rows
      .slice(0, SHOWN_ROWS)
      .map((row) =>
        row.map((cell) =>
          cell === null ? null : cell instanceof Uint8Array ? "[двоичные данные]" : String(cell),
        ),
      ),
    total: table.rows.length,
  };
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function runSqlTask(SQL: SqlJsStatic, request: SqlRequest, source: string): CheckOutcome {
  // An error here is a mistake in the course material, not the learner's.
  const expected = execute(SQL, request, request.solution);
  if (!expected) return failedOutcome("В этом задании не задан ожидаемый результат.");

  let actual: Table | undefined;
  try {
    actual = execute(SQL, request, source);
  } catch (error) {
    return failedOutcome(`Ошибка SQL: ${message(error)}`);
  }

  const problem = difference(actual, expected, request.ordered ?? false);
  const explanation =
    problem !== undefined && request.check !== undefined
      ? `После ваших команд данные отличаются от ожидаемых. ${problem}`
      : problem;

  return {
    ...outcomeOf([{ name: CHECK_NAME, passed: problem === undefined, message: explanation }]),
    actual: actual ? show(actual) : undefined,
    expected: show(expected),
  };
}
