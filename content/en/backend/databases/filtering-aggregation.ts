import type { Lesson } from "@/content/schema";

// A small tea and coffee shop. Every task of the lesson works with it.
const shop = `
CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  product TEXT NOT NULL,
  category TEXT NOT NULL,
  city TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  sold_on TEXT NOT NULL
);
INSERT INTO sales (id, product, category, city, price, quantity, sold_on) VALUES
  (1, 'Green tea', 'tea', 'Leeds', 250, 4, '2026-03-02'),
  (2, 'Black tea', 'tea', 'York', 180, 10, '2026-03-02'),
  (3, 'Espresso blend', 'coffee', 'Leeds', 620, 2, '2026-03-03'),
  (4, 'Coffee beans', 'coffee', 'Bath', 540, 3, '2026-03-04'),
  (5, 'Oolong', 'tea', 'Bath', 390, 2, '2026-03-04'),
  (6, 'Cocoa', 'cocoa', 'York', 210, 6, '2026-03-05'),
  (7, 'Ground coffee', 'coffee', 'York', 480, 5, '2026-03-05'),
  (8, 'Green tea', 'tea', 'York', 250, 3, '2026-03-06'),
  (9, 'Cocoa', 'cocoa', 'Leeds', 210, 1, '2026-03-06'),
  (10, 'Black tea', 'tea', 'Bath', 180, 7, '2026-03-07');
`;

export const filteringAggregation: Lesson = {
  id: "backend-filtering-aggregation",
  slug: "filtering-aggregation",
  title: "Filtering, sorting and aggregates",
  summary: "How to pick the rows you need, put them in order and work out totals by group.",
  minutes: 50,
  tasks: [
    {
      id: "backend-filtering-aggregation-1",
      type: "sql",
      title: "Expensive tea",
      prompt: `The table \`sales\` holds the sales of a small shop (the description of the table is under the task). Show the name \`product\` and the price \`price\`
of the sales in the category “tea” where the price is **above 200**. The most expensive first; when prices are equal, by name in alphabetical order.`,
      hints: [
        "Conditions are joined with the word `AND`: `WHERE category = 'tea' AND price > 200`.",
        "Sorting by several columns: `ORDER BY price DESC, product`.",
      ],
      setup: shop,
      starter: "SELECT product, price\nFROM sales\n",
      solution:
        "SELECT product, price FROM sales WHERE category = 'tea' AND price > 200 ORDER BY price DESC, product;",
      ordered: true,
    },
    {
      id: "backend-filtering-aggregation-2",
      type: "sql",
      title: "Totals for the shop",
      prompt: `With one query work out the totals for the **whole** table: how many items were sold in all (the sum of \`quantity\`), in the column \`total_qty\`,
and what the total revenue is, in the column \`revenue\` (the sum of \`price * quantity\` over all the sales). The result is one row.`,
      hints: [
        "`SUM(column)` adds up the values of all the rows. A calculation can go inside it: `SUM(price * quantity)`.",
        "Give the columns of the result their names with `AS`.",
      ],
      setup: shop,
      starter: "SELECT\nFROM sales\n",
      solution: "SELECT SUM(quantity) AS total_qty, SUM(price * quantity) AS revenue FROM sales;",
    },
    {
      id: "backend-filtering-aggregation-3",
      type: "sql",
      title: "Revenue by city",
      prompt: `Work out the revenue (\`price * quantity\`) for every city separately. The columns: \`city\` and \`revenue\`.
The cities with the largest revenue come first.`,
      hints: [
        "Grouping: with `GROUP BY city` there is one row for every city, and `SUM(…)` works out the total inside the group.",
        "You can sort by the alias: `ORDER BY revenue DESC`.",
      ],
      setup: shop,
      starter: "SELECT city, \nFROM sales\n",
      solution:
        "SELECT city, SUM(price * quantity) AS revenue FROM sales GROUP BY city ORDER BY revenue DESC;",
      ordered: true,
    },
    {
      id: "backend-filtering-aggregation-4",
      type: "sql",
      title: "Categories that sell well",
      prompt: `Find the categories in which **no fewer than 10 items** were sold. The columns: \`category\` and \`total_qty\` (items in all).
The categories with the largest number come first. A condition on the total of a group is written not in \`WHERE\` but in \`HAVING\`.`,
      hints: [
        "`WHERE` picks rows **before** grouping, and `HAVING` picks groups **after** the totals are counted: `HAVING SUM(quantity) >= 10`.",
        "The order of the parts: `SELECT … FROM … GROUP BY … HAVING … ORDER BY …`.",
      ],
      setup: shop,
      starter: "SELECT category, SUM(quantity) AS total_qty\nFROM sales\nGROUP BY category\n",
      solution:
        "SELECT category, SUM(quantity) AS total_qty FROM sales GROUP BY category HAVING SUM(quantity) >= 10 ORDER BY total_qty DESC;",
      ordered: true,
    },
  ],
  quiz: [
    {
      prompt: "What does the condition `WHERE price BETWEEN 100 AND 200` do?",
      options: [
        "It picks the rows where the price is from 100 to 200 inclusive",
        "It picks the rows where the price is strictly between 100 and 200",
        "It adds 100 and 200",
        "It sorts the prices from 100 to 200",
      ],
      correct: 0,
      explanation: "`BETWEEN` includes both bounds: the prices 100 and 200 fit too.",
    },
    {
      prompt:
        "Which condition finds the products whose price is not filled in (the value is NULL)?",
      options: [
        "`WHERE price IS NULL`",
        "`WHERE price = NULL`",
        "`WHERE price = 0`",
        "`WHERE price == ''`",
      ],
      correct: 0,
      explanation:
        "NULL means “the value is unknown”. Any comparison with it (`= NULL`) gives “unknown”, not “yes”. There are special words for the check: `IS NULL` and `IS NOT NULL`.",
    },
    {
      prompt: "How does `HAVING` differ from `WHERE`?",
      options: [
        "`WHERE` filters rows before grouping, and `HAVING` filters groups after the totals are counted",
        "It does not: they are synonyms",
        "`HAVING` works only with text",
        "`WHERE` works only with numbers",
      ],
      correct: 0,
      explanation:
        "The total of a group (`SUM(quantity)`, for example) appears only after grouping, so a condition on it cannot go into `WHERE`; that is what `HAVING` is for.",
    },
    {
      prompt: "What does `SELECT COUNT(*) FROM sales` return?",
      options: [
        "The number of rows in the table",
        "The sum of all the columns",
        "The number of columns",
        "All the rows of the table",
      ],
      correct: 0,
      explanation:
        "`COUNT(*)` counts rows, and a query with an aggregate and no `GROUP BY` returns one row with the total.",
    },
    {
      prompt:
        "What will this query show?\n```\nSELECT city, COUNT(*) AS n FROM sales GROUP BY city;\n```",
      options: [
        "For every city, the number of sales in it",
        "The total number of sales in all the cities, as one row",
        "The cities in alphabetical order, without a number",
        "Only the cities with more than one sale",
      ],
      correct: 0,
      explanation:
        "`GROUP BY city` gathers the rows of one city into a group, and `COUNT(*)` counts the rows inside every group.",
    },
  ],
};
