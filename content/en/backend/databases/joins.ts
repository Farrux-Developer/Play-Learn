import type { Lesson } from "@/content/schema";

const shop = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  item TEXT NOT NULL,
  amount INTEGER NOT NULL
);
INSERT INTO customers (id, name, city) VALUES
  (1, 'Anna', 'Leeds'),
  (2, 'Boris', 'York'),
  (3, 'Vera', 'Leeds'),
  (4, 'Greg', 'Bath');
INSERT INTO orders (id, customer_id, item, amount) VALUES
  (1, 1, 'Kettle', 1500),
  (2, 1, 'Mug', 300),
  (3, 2, 'Kettle', 1500),
  (4, 3, 'Tea', 250),
  (5, 3, 'Tea', 250),
  (6, 3, 'Honey', 400);
`;

export const joins: Lesson = {
  id: "backend-joins",
  slug: "joins",
  title: "Links between tables, and JOIN",
  summary: "Why data is spread over tables, and how a query joins it back together.",
  minutes: 55,
  tasks: [
    {
      id: "backend-joins-1",
      type: "sql",
      title: "Who ordered what",
      prompt: `There are two tables: \`customers\` and \`orders\` (\`customer_id\` holds the number of the customer).
For every order show the **name** of the customer and the **name of the item**: the columns \`name\` and \`item\`. Order them by the number of the order.`,
      hints: [
        "Tables are joined on a shared value: `JOIN customers ON customers.id = orders.customer_id`.",
        "So as not to write long names, give the tables short ones: `FROM orders o JOIN customers c ON c.id = o.customer_id`.",
      ],
      setup: shop,
      starter: "SELECT c.name, o.item\nFROM orders o\n",
      solution:
        "SELECT c.name, o.item FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.id;",
      ordered: true,
    },
    {
      id: "backend-joins-2",
      type: "sql",
      title: "Customers with no orders",
      prompt: `Find the customers who **have ordered nothing**. Show only their names: the column \`name\`.
A hint: an inner join (\`JOIN\`) drops such customers. You need a “left” one, \`LEFT JOIN\`: it keeps
all the customers and fills the missing data of the order with \`NULL\`.`,
      hints: [
        "`FROM customers c LEFT JOIN orders o ON o.customer_id = c.id`: for a customer with no orders the columns `o.…` will be empty.",
        "Keep only those who have no order: `WHERE o.id IS NULL`.",
      ],
      setup: shop,
      starter: "SELECT c.name\nFROM customers c\n",
      solution:
        "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;",
    },
    {
      id: "backend-joins-3",
      type: "sql",
      title: "How much each one spent",
      prompt: `For **every** customer, even one with no orders, work out the total amount of their orders. The columns: \`name\` and \`total\`.
For someone who has ordered nothing, \`total\` is 0. The order: the largest amounts first; when they are equal, by name.`,
      hints: [
        "Join `customers` to `orders` with `LEFT JOIN` and group by customer: `GROUP BY c.id`.",
        "For a customer with no orders `SUM` returns `NULL`. Replace it with zero using `COALESCE(SUM(o.amount), 0)`.",
      ],
      setup: shop,
      starter: "SELECT c.name,\nFROM customers c\n",
      solution:
        "SELECT c.name, COALESCE(SUM(o.amount), 0) AS total FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY total DESC, c.name;",
      ordered: true,
    },
    {
      id: "backend-joins-4",
      type: "sql",
      title: "Orders from Leeds",
      prompt: `Count how many orders the customers from the city “Leeds” have made. Show one row of two columns:
\`city\` and \`orders_count\` (the number of orders).`,
      hints: [
        "Join the tables, pick the city with the condition `WHERE c.city = 'Leeds'` and count the orders with `COUNT(o.id)`.",
        "So that the result has the column `city`, group by it: `GROUP BY c.city`.",
      ],
      setup: shop,
      starter: "SELECT c.city,\nFROM customers c\n",
      solution:
        "SELECT c.city, COUNT(o.id) AS orders_count FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.city = 'Leeds' GROUP BY c.city;",
    },
  ],
  quiz: [
    {
      prompt: "Why is data spread over different tables?",
      options: [
        "So that every fact is kept once: a customer's name is not repeated in each of their orders",
        "So that queries run more slowly",
        "So that the data cannot be read",
        "The SQL language requires it",
      ],
      correct: 0,
      explanation:
        "If the name and the city are kept in every row of an order, then when the city changes they have to be corrected in hundreds of places, and the data drifts apart. With the data spread over tables, we change everything in one place.",
    },
    {
      prompt: "What is a foreign key?",
      options: [
        "A column that holds the value of the primary key of another table: a reference to its row",
        "The password of the database",
        "The encryption key of a table",
        "The longest column of a table",
      ],
      correct: 0,
      explanation:
        "`orders.customer_id` holds the `id` of a customer from `customers`. The database sees to it that you cannot refer to a customer who does not exist.",
    },
    {
      prompt: "How does `LEFT JOIN` differ from a plain `JOIN`?",
      options: [
        "It keeps all the rows of the left table, even when there is no match in the right one (then NULL stands there)",
        "It works faster",
        "It joins tables along the left edge of the screen",
        "It removes the rows without a match from both tables",
      ],
      correct: 0,
      explanation:
        "A plain `JOIN` (an inner join) keeps only the rows that found a match. `LEFT JOIN` adds to them the rows of the left table that have none.",
    },
    {
      prompt:
        "How are tables linked if one student has many courses and a course has many students?",
      options: [
        "Through a third, linking table, in which every row is a pair “student and course”",
        "All the courses are written in one cell, separated by commas",
        "A separate table is made for every student",
        "They cannot be linked like that",
      ],
      correct: 0,
      explanation:
        "A “many to many” link is always broken down into two “one to many” links through a table in between with two foreign keys.",
    },
    {
      prompt: "Which function is used to replace NULL with zero?",
      options: [
        "`COALESCE(value, 0)`",
        "`NULLIF(value, 0)`",
        "`REPLACE(value, 0)`",
        "`ZERO(value)`",
      ],
      correct: 0,
      explanation:
        "`COALESCE` returns the first value in the list that is not NULL. For a sum over an empty group it turns the absence of data into a clear zero.",
    },
  ],
};
