import initSqlJs, { type SqlJsStatic } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";
import { type SqlRequest, runSqlTask as runSql } from "@/lib/sandbox/run-sql";
import { sandboxRu } from "@/tests/helpers/messages";

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

const runSqlTask = (sql: SqlJsStatic, request: SqlRequest, source: string) =>
  runSql(sql, request, source, sandboxRu);

const setup = `
CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, price INTEGER);
INSERT INTO books VALUES (1, 'Азбука', 300), (2, 'Буквы', 200), (3, 'Цифры', NULL);
`;

const select = { setup, solution: "SELECT title FROM books WHERE price > 100 ORDER BY price;" };

describe("runSqlTask", () => {
  it("passes a query with the same result, however it is written", () => {
    const outcome = runSqlTask(
      SQL,
      { ...select, ordered: true },
      "select title from books where price is not null order by price asc",
    );

    expect(outcome.passed).toBe(true);
    expect(outcome.results).toEqual([{ name: "Результат совпадает с ожидаемым", passed: true }]);
    expect(outcome.actual).toEqual({
      columns: ["title"],
      rows: [["Буквы"], ["Азбука"]],
      total: 2,
    });
  });

  it("ignores row order when the task does not ask for one", () => {
    const outcome = runSqlTask(SQL, select, "SELECT title FROM books WHERE price > 100");

    expect(outcome.passed).toBe(true);
  });

  it("insists on the order when the task asks for one", () => {
    const outcome = runSqlTask(
      SQL,
      { ...select, ordered: true },
      "SELECT title FROM books WHERE price > 100 ORDER BY title",
    );

    expect(outcome.passed).toBe(false);
    expect(outcome.results[0]?.message).toMatch(/порядок/);
  });

  it.each([
    ["SELECT title, price FROM books WHERE price > 100", /Ожидалось столбцов: 1/],
    ["SELECT title AS name FROM books WHERE price > 100", /Названия столбцов/],
    ["SELECT title FROM books", /Ожидалось строк: 2, а получено: 3/],
    ["SELECT title FROM books WHERE price < 250 OR price IS NULL", /Строки не совпадают/],
    ["UPDATE books SET price = 1", /не вернул таблицу/],
  ])("explains what differs for %s", (query, message) => {
    const outcome = runSqlTask(SQL, select, query);

    expect(outcome.passed).toBe(false);
    expect(outcome.results[0]?.message).toMatch(message);
    expect(outcome.expected?.total).toBe(2);
  });

  it("tells numbers from text, and null from an empty string", () => {
    const task = { setup, solution: "SELECT price FROM books WHERE id = 3" };

    expect(runSqlTask(SQL, task, "SELECT '' AS price").passed).toBe(false);
    expect(runSqlTask(SQL, task, "SELECT NULL AS price").passed).toBe(true);
    expect(runSqlTask(SQL, { setup, solution: "SELECT 2 AS n" }, "SELECT '2' AS n").passed).toBe(
      false,
    );
    expect(
      runSqlTask(SQL, { setup, solution: "SELECT 0.3 AS n" }, "SELECT 0.1 + 0.2 AS n").passed,
    ).toBe(true);
  });

  it("compares the state of the database for statements that change it", () => {
    const task = {
      setup,
      solution: "UPDATE books SET price = 100 WHERE price IS NULL;",
      check: "SELECT id, price FROM books ORDER BY id",
    };

    expect(runSqlTask(SQL, task, "UPDATE books SET price = 100 WHERE id = 3").passed).toBe(true);
    const wrong = runSqlTask(SQL, task, "UPDATE books SET price = 100");
    expect(wrong.passed).toBe(false);
    expect(wrong.results[0]?.message).toMatch(/После ваших команд/);
  });

  it("reports an SQL error, including a broken constraint", () => {
    expect(runSqlTask(SQL, select, "SELEC title FROM books").error).toMatch(/Ошибка SQL.*SELEC/);
    expect(runSqlTask(SQL, select, "INSERT INTO books (id) VALUES (9)").error).toMatch(/NOT NULL/);
  });

  it("enforces foreign keys", () => {
    const task = {
      setup:
        "CREATE TABLE a (id INTEGER PRIMARY KEY); CREATE TABLE b (a_id INTEGER REFERENCES a(id));",
      solution: "SELECT 1 AS x",
    };

    expect(runSqlTask(SQL, task, "INSERT INTO b VALUES (5); SELECT 1 AS x").error).toMatch(
      /FOREIGN KEY/,
    );
  });

  it("asks for a query when nothing was written", () => {
    expect(runSqlTask(SQL, select, "  -- пока пусто\n").results[0]?.message).toMatch(
      /не вернул таблицу/,
    );
  });

  it("cuts long results for display but counts all rows", () => {
    const query =
      "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 80) SELECT x FROM n";
    const outcome = runSqlTask(SQL, { setup, solution: query }, query);

    expect(outcome.actual?.rows).toHaveLength(50);
    expect(outcome.actual?.total).toBe(80);
  });
});
