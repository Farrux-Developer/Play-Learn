import type { Lesson } from "@/content/schema";

const library = `
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER,
  copies INTEGER NOT NULL DEFAULT 1
);
INSERT INTO books (id, title, author, year, copies) VALUES
  (1, 'Gardening Basics', 'Irina Lipina', 2018, 2),
  (2, 'Stars Overhead', 'Pavel Orlov', 2021, 4),
  (3, 'Bread by Hand', 'Nina Grossu', 2016, 0);
`;

export const writingData: Lesson = {
  id: "backend-writing-data",
  slug: "writing-data",
  title: "Changing data, and constraints",
  summary:
    "How to add, change and delete rows, and how the rules of a table protect data from mistakes.",
  minutes: 55,
  tasks: [
    {
      id: "backend-writing-data-1",
      type: "sql",
      title: "New books",
      prompt: `Two books have arrived at the library. Add them to the table \`books\` with two \`INSERT\` commands:
- id 4, “Star Map”, by “Pavel Orlov”, the year 2024, 3 copies;
- id 5, “A Garden on the Roof”, by “Irina Lipina”, the year 2020. **Do not give** the number of copies: it will be 1 by default.

The check will look at the table after your commands (under the task you can unfold how it was created).`,
      hints: [
        "The form of the command: `INSERT INTO books (id, title, author, year, copies) VALUES (4, 'Star Map', 'Pavel Orlov', 2024, 3);`.",
        "For the second book simply do not list the column `copies`, neither among the columns nor among the values: `DEFAULT 1` will apply.",
      ],
      setup: library,
      starter: "-- Add two books\n",
      solution: `INSERT INTO books (id, title, author, year, copies) VALUES (4, 'Star Map', 'Pavel Orlov', 2024, 3);
INSERT INTO books (id, title, author, year) VALUES (5, 'A Garden on the Roof', 'Irina Lipina', 2020);`,
      check: "SELECT id, title, copies FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-2",
      type: "sql",
      title: "More copies of old books",
      prompt: `The library has bought 2 more copies of **every book published before 2020** (that is, \`year < 2020\`). Increase
\`copies\` by 2 for those books with one \`UPDATE\` command. Leave the other books alone.`,
      hints: [
        "The form: `UPDATE table SET column = expression WHERE condition;`.",
        "The new value can be worked out from the old one: `SET copies = copies + 2`.",
        "Without `WHERE`, **all** the rows of the table will change: do not forget the condition!",
      ],
      setup: library,
      starter: "-- Increase copies by 2 for the books from before 2020\n",
      solution: "UPDATE books SET copies = copies + 2 WHERE year < 2020;",
      check: "SELECT id, copies FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-3",
      type: "sql",
      title: "Writing off",
      prompt: `The books with no copies left have been written off. With one \`DELETE\` command, delete all the rows where \`copies\` is 0.`,
      hints: [
        "The form: `DELETE FROM table WHERE condition;`.",
        "A command without `WHERE` will empty the whole table. Always check the condition first with a `SELECT … WHERE …` query.",
      ],
      setup: library,
      starter: "-- Delete the books with no copies\n",
      solution: "DELETE FROM books WHERE copies = 0;",
      check: "SELECT id FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-4",
      type: "sql",
      title: "A table of loans",
      prompt: `Start keeping track of the books that are lent out. Create the table \`loans\`:
- \`id\`: a whole number, the primary key;
- \`book_id\`: a whole number, required, a foreign key to \`books (id)\`;
- \`reader\`: text, required;
- \`borrowed_on\`: text (a date), required.

Then add two loans: book 1 to the reader “Leo” on 2026-03-01, and book 2 to the reader “Mira” on 2026-03-02. The column \`id\` may be left out.`,
      hints: [
        "A foreign key is declared like this: `book_id INTEGER NOT NULL REFERENCES books (id)`.",
        "Several rows can be added with one command: `INSERT INTO loans (book_id, reader, borrowed_on) VALUES (…), (…);`.",
        "In an `INTEGER PRIMARY KEY` column the numbers are set automatically: there is no need to give `id`.",
      ],
      setup: library,
      starter: "-- Create the table loans and add two loans\n",
      solution: `CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books (id),
  reader TEXT NOT NULL,
  borrowed_on TEXT NOT NULL
);
INSERT INTO loans (book_id, reader, borrowed_on) VALUES
  (1, 'Leo', '2026-03-01'),
  (2, 'Mira', '2026-03-02');`,
      check: "SELECT book_id, reader, borrowed_on FROM loans ORDER BY book_id",
      ordered: true,
    },
  ],
  quiz: [
    {
      prompt: "What happens if `UPDATE books SET copies = 0;` is run without `WHERE`?",
      options: [
        "The number of copies of every book in the table becomes 0",
        "Nothing: a command without a condition does not work",
        "Only the first row changes",
        "The table is deleted",
      ],
      correct: 0,
      explanation:
        "Without `WHERE` a command applies to all the rows. It is one of the most common and most costly mistakes: before `UPDATE` and `DELETE`, check the condition with a `SELECT` query.",
    },
    {
      prompt: "What does the constraint `NOT NULL` on a column do?",
      options: [
        "It forbids leaving the value empty",
        "It forbids using numbers",
        "It makes the column the primary key",
        "It hides the column from queries",
      ],
      correct: 0,
      explanation:
        "The database itself refuses to write a row in which a required value is missing. In this way the rules protect the data even from mistakes in a program.",
    },
    {
      prompt:
        "What happens on an attempt to insert a row with an `id` that the table already has (the primary key)?",
      options: [
        "The database gives an error, and the row is not added",
        "The old row is quietly replaced by the new one",
        "A second row with the same id is added",
        "The id is increased automatically",
      ],
      correct: 0,
      explanation:
        "A primary key is unique by definition: there cannot be two equal values. Breaking the rule stops the operation.",
    },
    {
      prompt: "What does the foreign key `REFERENCES books (id)` ensure in the table of loans?",
      options: [
        "A loan of a book that does not exist cannot be written",
        "The loans are sorted automatically",
        "The books cannot be changed",
        "The tables are joined into one",
      ],
      correct: 0,
      explanation:
        "The database checks that `book_id` points at a real row in `books`. This is called referential integrity.",
    },
    {
      prompt: "Which of these principles of normalisation is right?",
      options: [
        "Every fact is kept in one place, and other tables refer to it",
        "The more repeats in a table, the better",
        "All the data has to be kept in one huge table",
        "Keys are needed only for sorting",
      ],
      correct: 0,
      explanation:
        "Normalisation is spreading the data so that nothing is duplicated. Then a change has to be made in one place, and no contradictions arise.",
    },
  ],
};
