import type { Lesson } from "@/content/schema";

const users = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL
);
INSERT INTO users (id, email, name) VALUES
  (1, 'anna@example.test', 'Anna'),
  (2, 'boris@example.test', 'Boris'),
  (3, 'vera@example.test', 'Vera');
`;

const accounts = `
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL,
  balance INTEGER NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (id, owner, balance) VALUES
  (1, 'Anna', 1000),
  (2, 'Boris', 500);
`;

export const indexesTransactions: Lesson = {
  id: "backend-indexes-transactions",
  slug: "indexes-transactions",
  title: "Indexes and transactions",
  summary:
    "How a database finds rows quickly, and how it guarantees that linked changes happen in full or do not happen at all.",
  minutes: 55,
  tasks: [
    {
      id: "backend-indexes-transactions-1",
      type: "sql",
      title: "An index on the email",
      prompt: `Users often sign in by email, so the query \`SELECT name FROM users WHERE email = …\` runs all the time.
Speed it up: create an index named \`idx_users_email\` on the column \`email\` of the table \`users\`.

The check will run \`EXPLAIN QUERY PLAN\`, the plan the database has made for such a query, and compare it with the expected one:
instead of looking through the whole table, the database has to search by your index.`,
      hints: [
        "The form of the command: `CREATE INDEX name ON table (column);`.",
        "The name of the index has to be exactly `idx_users_email`, or the plan will not match.",
      ],
      setup: users,
      starter: "-- Create an index\n",
      solution: "CREATE INDEX idx_users_email ON users (email);",
      check: "EXPLAIN QUERY PLAN SELECT name FROM users WHERE email = 'vera@example.test'",
    },
    {
      id: "backend-indexes-transactions-2",
      type: "sql",
      title: "A transfer in one transaction",
      prompt: `Transfer **300** from account 1 to account 2: take it from the first and add it to the second. The two \`UPDATE\` commands have to run
as one whole, so put them in a transaction: \`BEGIN;\` at the start and \`COMMIT;\` at the end.`,
      hints: [
        "A transaction looks like this: `BEGIN; …commands…; COMMIT;`.",
        "Taking the money: `UPDATE accounts SET balance = balance - 300 WHERE id = 1;`. Adding it to the second: the same with the sign `+` and `id = 2`.",
      ],
      setup: accounts,
      starter: "-- Make the transfer in a transaction\n",
      solution: `BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
COMMIT;`,
      check: "SELECT id, balance FROM accounts ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-indexes-transactions-3",
      type: "sql",
      title: "A rollback",
      prompt: `Sometimes in the middle of an operation it turns out that something has gone wrong, and the changes have to be **rolled back**. Open a transaction,
make the same transfer of 300 from account 1 to account 2, then show the state of the accounts (\`SELECT id, balance FROM accounts ORDER BY id;\`)
to see the result in between, and cancel everything with the command \`ROLLBACK;\`. Nothing should change in the table,
but the query inside the transaction will show “the state before the cancellation”.`,
      hints: [
        "The order of the commands: `BEGIN;`, two `UPDATE` commands, then `SELECT`, and last of all `ROLLBACK;`.",
        "After `ROLLBACK` the database goes back to its state before `BEGIN`, as if nothing had happened.",
      ],
      setup: accounts,
      starter: "-- A transfer with a rollback\n",
      solution: `BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
SELECT id, balance FROM accounts ORDER BY id;
ROLLBACK;`,
      ordered: true,
    },
    {
      id: "backend-indexes-transactions-4",
      type: "choice",
      title: "When an index will not help",
      prompt: "Choose the situations in which an index gives no gain or even gets in the way.",
      options: [
        "Looking for one row by the column the index is built on",
        "A query that needs almost all the rows of the table",
        "A table into which data is inserted all the time and which is hardly ever read",
        "Sorting the result by an indexed column",
      ],
      correct: [1, 2],
      explanation:
        "An index speeds up finding a small part of the rows, and sorting. But if almost all the rows are needed, it is simpler to read the table straight through. And at every insert and change the database has to update the index too, so in tables that are mostly written to, needless indexes slow the work down.",
    },
  ],
  quiz: [
    {
      prompt: "What does an index do in a database?",
      options: [
        "It lets rows be found by the value of a column without looking through the whole table",
        "It encrypts the data",
        "It copies the table into another file",
        "It removes repeated rows",
      ],
      correct: 0,
      explanation:
        "An index is like the subject index at the back of a book: instead of reading every page, you open the right one at once. It is usually built as a balanced tree.",
    },
    {
      prompt: "What does “SCAN users” mean in a query plan?",
      options: [
        "The database looks through the whole table row by row",
        "The database uses an index",
        "The table is damaged",
        "The database checks access rights",
      ],
      correct: 0,
      explanation:
        "SCAN is a full pass over the table (slow on large data), and SEARCH … USING INDEX is a fast search by an index. The query plan helps you understand why a query is slow.",
    },
    {
      prompt: "What is the price of an index?",
      options: [
        "Extra space on the disk, and slower inserts and changes",
        "It makes reading slower",
        "It blocks all queries",
        "There is no price at all",
      ],
      correct: 0,
      explanation:
        "An index has to be updated at every change of the table, and kept somewhere. So indexes are created deliberately: for the columns that are often searched by.",
    },
    {
      prompt: "What does a transaction guarantee (the property of atomicity)?",
      options: [
        "All its commands run in full, and on a failure none of them runs",
        "The commands run very fast",
        "The data never disappears for good",
        "Other users cannot read the table",
      ],
      correct: 0,
      explanation:
        "Picture a transfer of money: the money was taken from one account and never reached the other. A transaction rules out such “half-done” operations.",
    },
    {
      prompt: "What do the commands COMMIT and ROLLBACK do?",
      options: [
        "COMMIT makes the changes of the transaction permanent, and ROLLBACK cancels them",
        "COMMIT cancels the changes, and ROLLBACK makes them permanent",
        "Both delete the table",
        "Both save a backup",
      ],
      correct: 0,
      explanation:
        "Before `COMMIT` the changes are visible only inside your transaction. `COMMIT` makes them permanent, and `ROLLBACK` takes the database back to its state before `BEGIN`.",
    },
  ],
};
