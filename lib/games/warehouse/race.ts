// The race of Warehouse-Server's mission 13 (warehouse-transaction): every robot runs the learner's
// SQL on one shared database, and their steps take turns in every possible order. A step is one
// statement, or a whole `BEGIN … COMMIT` block, which moves as one. After each order the mission's
// invariants are asked; after the robots ran one after the other, its sequential rules too. Pure
// apart from the sql.js it is handed, so the worker runs it in the browser and Node in the tests.

import type { Database, SqlJsStatic, SqlValue, Statement } from "sql.js";
import type { RaceMission } from "@/content/warehouse-schema";

// At most this many steps a robot (Appendix B, risk 3): two robots of three steps have 20 orders.
export const MAX_UNITS = 3;

// What sql.js's statements can do beyond the parts the sandbox declares (types/sql-js.d.ts).
type FullStatement = Statement & {
  bind: (values: Readonly<Record<string, SqlValue>>) => boolean;
  getSQL: () => string;
};

const isFull = (statement: Statement): statement is FullStatement =>
  typeof Reflect.get(statement, "bind") === "function" &&
  typeof Reflect.get(statement, "getSQL") === "function";

export type RaceError =
  // The SQL does not run: a syntax error, a table that does not exist. Found on the first robot.
  | { kind: "sql"; message: string }
  // There is nothing to run.
  | { kind: "empty" }
  // A `BEGIN` without its `COMMIT`.
  | { kind: "unclosed" }
  | { kind: "tooManySteps"; steps: number; limit: number };

// A step a robot took, and the error it met (the database then rolls its block back).
export type RaceStep = { robot: number; statements: readonly string[]; error?: string };

export type RaceTable = { name: string; columns: string[]; rows: SqlValue[][] };

// An order of the robots' steps played out: the steps, the racks' tables after each step, and
// whether each rule held at the end (null for a rule this order does not judge).
export type RacePlay = {
  order: number[];
  steps: RaceStep[];
  tables: RaceTable[][];
  held: (boolean | null)[];
};

export type RaceResult = {
  error: RaceError | null;
  // How many steps each robot takes.
  units: number;
  // How many orders there are, and how many were tried before one broke an invariant.
  orders: number;
  tried: number;
  // Per rule of the mission, in order: whether it held.
  checks: boolean[];
  // The robots one after the other.
  sequential: RacePlay | null;
  // The order to show: the first that broke an invariant, or else the one in which the robots
  // take turns most.
  shown: RacePlay | null;
};

// The statements' text without the comments in front of them, to tell `BEGIN` and `COMMIT`.
const bare = (sql: string) =>
  sql
    .replace(/^(?:\s+|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*/, "")
    .trim()
    .toUpperCase();
const opens = (sql: string) => /^BEGIN\b/.test(bare(sql));
const closes = (sql: string) => /^(?:COMMIT|END|ROLLBACK)\b/.test(bare(sql));

// The values of a robot's named parameters, under every prefix SQLite knows.
function parameters(
  robot: Readonly<Record<string, string | number>>,
): Readonly<Record<string, SqlValue>> {
  const values: Record<string, SqlValue> = {};
  for (const [name, value] of Object.entries(robot)) {
    const plain = name.replace(/^[:$@]/, "");
    for (const prefix of [":", "$", "@"]) values[`${prefix}${plain}`] = value;
  }

  return values;
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

// Runs SQL with the robot's parameters, statement by statement: sql.js binds parameters to the
// first statement only when it is given several at once.
function execute(
  database: Database,
  sql: string,
  values: Readonly<Record<string, SqlValue>>,
): string[] {
  const texts: string[] = [];
  for (const statement of database.iterateStatements(sql)) {
    if (isFull(statement)) {
      texts.push(statement.getSQL().trim());
      statement.bind(values);
    }
    while (statement.step()) {
      // The rows of a query are not needed: only what the statements change.
    }
  }

  return texts;
}

// Splits the SQL into the statements SQLite reads, by running it once on the setup.
function statementsOf(
  SQL: SqlJsStatic,
  setup: string,
  source: string,
  values: Readonly<Record<string, SqlValue>>,
) {
  const database = new SQL.Database();
  try {
    database.run(setup);

    return execute(database, source, values);
  } finally {
    database.close();
  }
}

// Groups the statements into steps: a `BEGIN … COMMIT` block is one.
function unitsOf(statements: readonly string[]): string[][] | null {
  const units: string[][] = [];
  let block: string[] | null = null;
  for (const statement of statements) {
    if (block) {
      block.push(statement);
      if (closes(statement)) {
        units.push(block);
        block = null;
      }
    } else if (opens(statement)) {
      block = [statement];
    } else {
      units.push([statement]);
    }
  }

  return block ? null : units;
}

// Every order of the robots' steps: robot r appears `units` times, in order. The first is the
// robots one after the other.
function* ordersOf(robots: number, units: number): Generator<number[]> {
  const left = Array.from({ length: robots }, () => units);
  const order: number[] = [];
  function* next(): Generator<number[]> {
    if (order.length === robots * units) {
      yield [...order];

      return;
    }
    for (let robot = 0; robot < robots; robot++) {
      if ((left[robot] ?? 0) === 0) continue;
      left[robot] = (left[robot] ?? 0) - 1;
      order.push(robot);
      yield* next();
      order.pop();
      left[robot] = (left[robot] ?? 0) + 1;
    }
  }
  yield* next();
}

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

// How many orders there are: the multinomial (robots × units)! / (units!)^robots.
export const orderCount = (robots: number, units: number) =>
  Math.round(factorial(robots * units) / factorial(units) ** robots);

// The order in which the robots take turns most: 0, 1, 0, 1, …
const alternating = (robots: number, units: number) =>
  Array.from({ length: robots * units }, (_, index) => index % robots);

function tablesOf(database: Database): RaceTable[] {
  const names = database
    .exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    )
    .at(0);

  return (names?.values ?? []).map(([name]) => {
    const table = String(name);
    const result = database.exec(`SELECT * FROM "${table.replaceAll('"', '""')}"`).at(0);

    return { name: table, columns: result?.columns ?? [], rows: result?.values ?? [] };
  });
}

// Whether a rule's query answers 1.
function holds(database: Database, query: string): boolean {
  try {
    return database.exec(query).at(0)?.values.at(0)?.at(0) === 1;
  } catch {
    return false;
  }
}

type Plan = { units: string[][]; values: Readonly<Record<string, SqlValue>>[] };

// Plays one order on a fresh database, and asks the rules of the kinds given.
function play(
  SQL: SqlJsStatic,
  mission: RaceMission,
  plan: Plan,
  order: readonly number[],
  judged: ReadonlySet<string>,
  snapshots: boolean,
): RacePlay {
  const database = new SQL.Database();
  try {
    database.run(mission.setup);
    const done = plan.values.map(() => 0);
    const steps: RaceStep[] = [];
    const tables: RaceTable[][] = [];
    for (const robot of order) {
      const unit = plan.units[done[robot] ?? 0] ?? [];
      done[robot] = (done[robot] ?? 0) + 1;
      const values = plan.values[robot] ?? {};
      const step: RaceStep = { robot, statements: unit };
      let inBlock = false;
      for (const statement of unit) {
        try {
          execute(database, statement, values);
          if (opens(statement)) inBlock = true;
          if (closes(statement)) inBlock = false;
        } catch (error) {
          step.error = message(error);
          break;
        }
      }
      // A block that failed is rolled back, as a database does with a transaction that fails.
      if (step.error !== undefined && inBlock) {
        try {
          database.run("ROLLBACK");
        } catch {
          // Already rolled back by SQLite itself.
        }
      }
      steps.push(step);
      if (snapshots) tables.push(tablesOf(database));
    }
    const held = mission.rules.map((rule) =>
      judged.has(rule.kind) ? holds(database, rule.query) : null,
    );

    return { order: [...order], steps, tables, held };
  } finally {
    database.close();
  }
}

const broken = (result: RacePlay) => result.held.some((held) => held === false);

export function runRace(SQL: SqlJsStatic, mission: RaceMission, source: string): RaceResult {
  const robots = mission.robots.length;
  const failed = (error: RaceError): RaceResult => ({
    error,
    units: 0,
    orders: 0,
    tried: 0,
    checks: mission.rules.map(() => false),
    sequential: null,
    shown: null,
  });
  const values = mission.robots.map(parameters);
  let statements: string[];
  try {
    statements = statementsOf(SQL, mission.setup, source, values[0] ?? {});
  } catch (error) {
    return failed({ kind: "sql", message: message(error) });
  }
  if (statements.length === 0) return failed({ kind: "empty" });
  const units = unitsOf(statements);
  if (!units) return failed({ kind: "unclosed" });
  if (units.length > MAX_UNITS) {
    return failed({ kind: "tooManySteps", steps: units.length, limit: MAX_UNITS });
  }
  const plan: Plan = { units, values };
  const count = units.length;
  const both = new Set(["invariant", "sequential"]);
  const invariants = new Set(["invariant"]);

  const sequential = play(
    SQL,
    mission,
    plan,
    Array.from({ length: robots * count }, (_, index) => Math.floor(index / count)),
    both,
    true,
  );
  // The rules that some order broke. The search stops at the first such order (risk 3).
  const failing = new Set<number>();
  const note = (result: RacePlay) => {
    result.held.forEach((held, index) => {
      if (held === false) failing.add(index);
    });
  };
  note(sequential);
  let tried = 1;
  let breaking: number[] | null = broken(sequential) ? sequential.order : null;
  if (!breaking) {
    let first = true;
    for (const order of ordersOf(robots, count)) {
      // The first order is the sequential one, already played.
      if (first) {
        first = false;
        continue;
      }
      tried += 1;
      const result = play(SQL, mission, plan, order, invariants, false);
      note(result);
      if (broken(result)) {
        breaking = order;
        break;
      }
    }
  }
  const shown = play(SQL, mission, plan, breaking ?? alternating(robots, count), invariants, true);
  const checks = mission.rules.map((_, index) => !failing.has(index));

  return {
    error: null,
    units: count,
    orders: orderCount(robots, count),
    tried,
    checks,
    sequential,
    shown,
  };
}
