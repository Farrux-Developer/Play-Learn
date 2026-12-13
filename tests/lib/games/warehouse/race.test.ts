// The race of mission 13 with the real sql.js: two robots grab the last lamp. The naive pair of
// statements oversells in some order of their steps; the atomic update and the transaction never
// do, and still sell the lamp once when the robots come one after the other.

import initSqlJs, { type SqlJsStatic } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";
import type { RaceMission } from "@/content/warehouse-schema";
import { MAX_UNITS, orderCount, runRace } from "@/lib/games/warehouse/race";

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

const setup = `
CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER NOT NULL);
INSERT INTO stock VALUES ('lamp', 1);
CREATE TABLE notes (robot INTEGER PRIMARY KEY, seen INTEGER);
CREATE TABLE sales (item TEXT);
CREATE TRIGGER sold AFTER UPDATE OF qty ON stock WHEN NEW.qty < OLD.qty
BEGIN
  INSERT INTO sales VALUES (NEW.item);
END;
`;

// The robot notes what it saw, then takes the lamp if it saw one.
const naive = `INSERT INTO notes (robot, seen) SELECT :robot, qty FROM stock WHERE item = 'lamp';
UPDATE stock SET qty = qty - 1
WHERE item = 'lamp' AND (SELECT seen FROM notes WHERE robot = :robot) > 0;`;
const atomic = "UPDATE stock SET qty = qty - 1 WHERE item = 'lamp' AND qty > 0;";
const transaction = `BEGIN;
${naive}
COMMIT;`;

const mission: RaceMission = {
  id: "warehouse-transaction",
  world: "reliability",
  kind: "race",
  keyLines: ["qty > 0"],
  setup,
  starter: naive,
  solution: atomic,
  robots: [{ robot: 1 }, { robot: 2 }],
  rules: [
    {
      kind: "sequential",
      query:
        "SELECT (SELECT qty FROM stock WHERE item = 'lamp') = 0 AND (SELECT COUNT(*) FROM sales) = 1",
    },
    {
      kind: "invariant",
      query:
        "SELECT (SELECT qty FROM stock WHERE item = 'lamp') >= 0 AND (SELECT COUNT(*) FROM sales) <= 1",
    },
  ],
};

const lampOf = (tables: { name: string; rows: unknown[][] }[] | undefined) =>
  tables
    ?.find((table) => table.name === "stock")
    ?.rows.at(0)
    ?.at(1);

describe("runRace", () => {
  it("counts the orders of the robots' steps", () => {
    expect(orderCount(2, 1)).toBe(2);
    expect(orderCount(2, 2)).toBe(6);
    expect(orderCount(2, 3)).toBe(20);
    expect(orderCount(3, 2)).toBe(90);
  });

  it("finds the order in which the naive robots both sell the last lamp", () => {
    const result = runRace(SQL, mission, naive);
    expect(result.error).toBeNull();
    expect(result.units).toBe(2);
    expect(result.orders).toBe(6);
    // One after the other the lamp is sold once.
    expect(result.checks).toEqual([true, false]);
    expect(result.sequential?.held).toEqual([true, true]);
    // The first order that breaks it: robot 1 looks, robot 2 looks, then both take.
    expect(result.shown?.order).toEqual([0, 1, 0, 1]);
    expect(result.shown?.held).toEqual([null, false]);
    expect(lampOf(result.shown?.tables.at(-1))).toBe(-1);
    expect(result.tried).toBeLessThanOrEqual(result.orders);
    expect(result.shown?.steps.map((step) => step.robot)).toEqual([0, 1, 0, 1]);
    expect(result.shown?.steps.every((step) => step.error === undefined)).toBe(true);
  });

  it("never oversells with the atomic update, in every order", () => {
    const result = runRace(SQL, mission, atomic);
    expect(result).toMatchObject({ error: null, units: 1, orders: 2, tried: 2 });
    expect(result.checks).toEqual([true, true]);
    expect(lampOf(result.shown?.tables.at(-1))).toBe(0);
  });

  it("moves a BEGIN … COMMIT block as one step, so the transaction never oversells", () => {
    const result = runRace(SQL, mission, transaction);
    expect(result.units).toBe(1);
    expect(result.shown?.steps.at(0)?.statements).toHaveLength(4);
    expect(result.checks).toEqual([true, true]);
  });

  it("fails a robot that sells nothing, though nothing is oversold", () => {
    const result = runRace(SQL, mission, "SELECT qty FROM stock;");
    expect(result.checks).toEqual([false, true]);
  });

  it("binds each robot's own parameters to every statement", () => {
    const result = runRace(SQL, mission, naive);
    const notes = result.sequential?.tables.at(-1)?.find((table) => table.name === "notes");
    expect(notes?.rows).toEqual([
      [1, 1],
      [2, 0],
    ]);
  });

  it("explains SQL that does not run, nothing to run, an open BEGIN and too many steps", () => {
    expect(runRace(SQL, mission, "UPDATE stok SET qty = 0;").error).toMatchObject({
      kind: "sql",
      message: expect.stringContaining("stok") as unknown,
    });
    expect(runRace(SQL, mission, "-- nothing yet").error).toEqual({ kind: "empty" });
    expect(runRace(SQL, mission, `BEGIN; ${atomic}`).error).toEqual({ kind: "unclosed" });
    const long = Array.from({ length: MAX_UNITS + 1 }, () => "SELECT 1;").join("\n");
    expect(runRace(SQL, mission, long).error).toEqual({
      kind: "tooManySteps",
      steps: MAX_UNITS + 1,
      limit: MAX_UNITS,
    });
    expect(runRace(SQL, mission, long).checks).toEqual([false, false]);
  });

  it("rolls back a block whose statement fails, and goes on", () => {
    const failing = `BEGIN;
UPDATE stock SET qty = qty - 1 WHERE item = 'lamp';
INSERT INTO notes (robot, seen) VALUES (1, 0);
COMMIT;`;
    const result = runRace(SQL, mission, failing);
    // The second robot's note clashes with the first's: its block is undone.
    expect(result.error).toBeNull();
    expect(result.sequential?.steps.at(1)?.error).toContain("UNIQUE");
    expect(result.checks).toEqual([true, true]);
  });

  it("runs the same way twice", () => {
    expect(runRace(SQL, mission, naive)).toEqual(runRace(SQL, mission, naive));
  });
});
