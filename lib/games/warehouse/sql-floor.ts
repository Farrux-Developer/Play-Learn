// A rack mission of Warehouse-Server (missions 5 to 8): the learner's SQL is checked as a lesson's
// SQL task is (runSqlTask), and SQLite's own plan of the query (`EXPLAIN QUERY PLAN`) becomes the
// robot's walk: a SCAN walks every aisle of a rack, a SEARCH with an index goes straight to the
// shelf. Pure apart from the sql.js it is handed, so the worker runs it and Node tests it.

import type { Database, SqlJsStatic, Statement } from "sql.js";
import type { SqlMission } from "@/content/warehouse-schema";
import type { SandboxMessages } from "@/lib/sandbox/messages";
import type { CheckOutcome } from "@/lib/sandbox/outcome";
import { runSqlTask } from "@/lib/sandbox/run-sql";

// One step of the plan: which rack the robot walks, and how.
export type PlanStep = {
  // The table's name, through the query's aliases where they could be read.
  table: string;
  how: "scan" | "search";
  // The index the search goes through; null for a scan, or a search by the row's own key.
  index: string | null;
  // The rows the robot touches, roughly: a scan touches the whole table, a search the rows the
  // query finds.
  rows: number;
  // SQLite's own words, for the curious.
  detail: string;
};

export type RackResult = {
  // The check of the result, as a lesson's SQL task has it: the learner's table beside the wanted.
  outcome: CheckOutcome;
  // Per rule of the mission, in order.
  checks: boolean[];
  plan: PlanStep[];
  // Whose plan it is: the mission's fixed probe, the learner's last query, or none (no query, or
  // SQL that does not run).
  planOf: "probe" | "query" | null;
};

type FullStatement = Statement & { getSQL: () => string };

const isFull = (statement: Statement): statement is FullStatement =>
  typeof Reflect.get(statement, "getSQL") === "function";

// "SCAN orders", "SEARCH o USING INDEX by_customer (customer_id=?)",
// "SEARCH orders USING INTEGER PRIMARY KEY (rowid=?)", and the older "SCAN TABLE orders AS o".
const PLAN_LINE =
  /^(SCAN|SEARCH)(?: TABLE)? ("[^"]+"|\S+)(?: AS (\S+))?(?: USING (?:COVERING |AUTOMATIC (?:PARTIAL )?COVERING )?INDEX (\S+))?/;

const unquote = (name: string) => name.replace(/^"(.*)"$/, "$1").replaceAll('""', '"');

// The aliases a query gives its tables: "FROM orders o JOIN customers AS c".
export function aliasesOf(sql: string): Map<string, string> {
  const aliases = new Map<string, string>();
  const pattern =
    /\b(?:FROM|JOIN)\s+("[^"]+"|\w+)(?:\s+(?:AS\s+)?(?!ON\b|WHERE\b|JOIN\b|USING\b|LEFT\b|INNER\b|CROSS\b|NATURAL\b|ORDER\b|GROUP\b|LIMIT\b|HAVING\b|UNION\b)(\w+))?/gi;
  for (const match of sql.matchAll(pattern)) {
    const table = unquote(match.at(1) ?? "");
    const alias = match.at(2);
    aliases.set(table.toLowerCase(), table);
    if (alias !== undefined) aliases.set(alias.toLowerCase(), table);
  }

  return aliases;
}

function count(database: Database, sql: string): number {
  try {
    const value = database.exec(sql).at(0)?.values.at(0)?.at(0);

    return typeof value === "number" ? value : 0;
  } catch {
    return 0;
  }
}

const quoted = (name: string) => `"${name.replaceAll('"', '""')}"`;

// The robot's walk for a query, on the database as the learner's statements left it.
export function planOf(database: Database, query: string): PlanStep[] {
  const sql = query.trim().replace(/;$/, "");
  const lines = database.exec(`EXPLAIN QUERY PLAN ${sql}`).at(0)?.values ?? [];
  const aliases = aliasesOf(sql);
  const found = count(database, `SELECT COUNT(*) FROM (${sql})`);

  return lines.flatMap((line): PlanStep[] => {
    const detail = String(line.at(-1) ?? "");
    const match = PLAN_LINE.exec(detail);
    if (!match) return [];
    const named = unquote(match.at(3) ?? match.at(2) ?? "");
    const table = aliases.get(named.toLowerCase()) ?? named;
    const how = match[1] === "SCAN" ? "scan" : "search";
    const size = count(database, `SELECT COUNT(*) FROM ${quoted(table)}`);

    return [
      {
        table,
        how,
        index: match.at(4) ?? null,
        rows: how === "scan" ? size : Math.min(size, found),
        detail,
      },
    ];
  });
}

// Runs the statements as runSqlTask does, and keeps the last query's text.
function lastQuery(database: Database, source: string): string | null {
  let last: string | null = null;
  for (const statement of database.iterateStatements(source)) {
    const isQuery = statement.getColumnNames().length > 0;
    if (isQuery && isFull(statement)) last = statement.getSQL();
    while (statement.step()) {
      // The rows were read by runSqlTask already.
    }
  }

  return last;
}

export function runRackMission(
  SQL: SqlJsStatic,
  mission: SqlMission,
  source: string,
  messages: SandboxMessages,
): RackResult {
  const outcome = runSqlTask(
    SQL,
    {
      setup: mission.setup,
      solution: mission.solution,
      check: mission.check,
      ordered: mission.ordered,
    },
    source,
    messages,
  );
  let plan: PlanStep[] = [];
  let whose: RackResult["planOf"] = null;
  const database = new SQL.Database();
  try {
    database.run("PRAGMA foreign_keys = ON;");
    database.run(mission.setup);
    const query = lastQuery(database, source);
    const probe = mission.probe ?? query;
    if (probe !== null) {
      plan = planOf(database, probe);
      whose = mission.probe === undefined ? "query" : "probe";
    }
  } catch {
    // The SQL does not run: the outcome already says why.
  } finally {
    database.close();
  }
  const checks = mission.rules.map((rule) => {
    if (rule.kind === "result") return outcome.passed;

    return (
      whose !== null &&
      plan.some(
        (step) =>
          step.table.toLowerCase() === rule.table.toLowerCase() &&
          step.how === "search" &&
          step.index !== null,
      )
    );
  });

  return { outcome, checks, plan, planOf: whose };
}
