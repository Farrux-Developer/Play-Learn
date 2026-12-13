// A rack mission with the real sql.js: the result is checked as a lesson's SQL task is, and the
// query's plan becomes the robot's walk, a scan of every aisle or a search by an index.

import initSqlJs, { type SqlJsStatic } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";
import type { SqlMission } from "@/content/warehouse-schema";
import { aliasesOf, planOf, runRackMission } from "@/lib/games/warehouse/sql-floor";
import { fill } from "@/lib/sandbox/messages";
import { sandboxMessages } from "@/tests/helpers/messages";

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

const messages = sandboxMessages.en;

const setup = `
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
INSERT INTO customers VALUES (1, 'Ali'), (2, 'Vali'), (3, 'Gulnora');
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, total INTEGER NOT NULL);
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 60)
INSERT INTO orders SELECT i, 1 + i % 3, 10 * i FROM n;
`;

const select: SqlMission = {
  id: "warehouse-select",
  world: "racks",
  kind: "sql",
  keyLines: ["ORDER BY total DESC"],
  setup,
  starter: "SELECT * FROM orders;",
  solution: "SELECT id, total FROM orders WHERE customer_id = 2 ORDER BY total DESC;",
  ordered: true,
  rules: [{ kind: "result" }],
};

const index: SqlMission = {
  id: "warehouse-index",
  world: "rush",
  kind: "sql",
  keyLines: ["CREATE INDEX"],
  setup,
  starter: "SELECT id FROM orders WHERE customer_id = 2;",
  solution:
    "CREATE INDEX orders_by_customer ON orders (customer_id);\nSELECT id FROM orders WHERE customer_id = 2;",
  probe: "SELECT id FROM orders WHERE customer_id = 2",
  rules: [{ kind: "plan", table: "orders" }, { kind: "result" }],
};

describe("runRackMission", () => {
  it("passes the solution, and walks every aisle of the rack without an index", () => {
    const result = runRackMission(SQL, select, select.solution, messages);
    expect(result.outcome.passed).toBe(true);
    expect(result.checks).toEqual([true]);
    expect(result.planOf).toBe("query");
    // The sort's own line of the plan is no walk.
    expect(result.plan).toEqual([
      { table: "orders", how: "scan", index: null, rows: 60, detail: "SCAN orders" },
    ]);
  });

  it("fails the starter with the sandbox's words and the two tables", () => {
    const result = runRackMission(SQL, select, select.starter, messages);
    expect(result.checks).toEqual([false]);
    expect(result.outcome.results.at(0)?.message).toBe(
      fill(messages.sqlColumnCount, { expected: 2, names: "id, total", actual: 3 }),
    );
    expect(result.outcome.expected?.total).toBe(20);
  });

  it("reads the probe's plan after the learner's statements: a search by the new index", () => {
    const starter = runRackMission(SQL, index, index.starter, messages);
    expect(starter.planOf).toBe("probe");
    expect(starter.checks).toEqual([false, true]);
    expect(starter.plan).toMatchObject([{ table: "orders", how: "scan", rows: 60 }]);
    const solved = runRackMission(SQL, index, index.solution, messages);
    expect(solved.checks).toEqual([true, true]);
    expect(solved.plan).toEqual([
      {
        table: "orders",
        how: "search",
        index: "orders_by_customer",
        rows: 20,
        detail: expect.stringContaining("USING COVERING INDEX orders_by_customer") as unknown,
      },
    ]);
  });

  it("does not count an index on the wrong column", () => {
    const wrong = `CREATE INDEX orders_by_total ON orders (total);\n${index.starter}`;
    const result = runRackMission(SQL, index, wrong, messages);
    expect(result.checks).toEqual([false, true]);
  });

  it("reports SQL that does not run, with no plan", () => {
    const result = runRackMission(SQL, select, "SELEC id FROM orders;", messages);
    expect(result.outcome.passed).toBe(false);
    expect(result.outcome.error).toContain("SELEC");
    expect(result.plan).toEqual([]);
    expect(result.planOf).toBeNull();
  });
});

describe("the robot's walk", () => {
  it("names the tables behind the aliases, and walks two racks for a join", () => {
    expect(aliasesOf("SELECT * FROM orders o JOIN customers AS c ON c.id = o.customer_id")).toEqual(
      new Map([
        ["orders", "orders"],
        ["o", "orders"],
        ["customers", "customers"],
        ["c", "customers"],
      ]),
    );
    const database = new SQL.Database();
    database.run(setup);
    const plan = planOf(
      database,
      "SELECT c.name, o.total FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.total > 500;",
    );
    database.close();
    expect(plan.map((step) => [step.table, step.how])).toEqual([
      ["orders", "scan"],
      ["customers", "search"],
    ]);
    // The search finds the rows the query returns, never more than the table holds.
    expect(plan[1]?.rows).toBe(3);
    expect(plan[1]?.index).toBeNull();
  });
});
