import type { Lesson } from "@/content/schema";

// A small library, used by every task of the lesson.
const library = `
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER NOT NULL,
  pages INTEGER NOT NULL
);
INSERT INTO books (id, title, author, year, pages) VALUES
  (1, 'Gardening Basics', 'Irina Lipina', 2019, 220),
  (2, 'Stars Overhead', 'Pavel Orlov', 2021, 340),
  (3, 'Bread by Hand', 'Nina Grossu', 2016, 180),
  (4, 'Mountains and People', 'Timur Aliev', 2023, 410),
  (5, 'The Language of Birds', 'Irina Lipina', 2022, 150);
`;

export const tablesSelect: Lesson = {
  id: "backend-tables-select",
  slug: "tables-select",
  title: "Tables and the SELECT query",
  summary: "How a database keeps information, and how to ask it for what you need.",
  minutes: 40,
  tasks: [
    {
      id: "backend-tables-select-1",
      type: "sql",
      title: "The whole library",
      prompt: "Show all the columns and all the rows of the table `books`.",
      hints: ["An asterisk after `SELECT` means “all the columns”.", "`SELECT * FROM table_name;`"],
      setup: library,
      starter: "-- Write the query\n",
      solution: "SELECT * FROM books;",
    },
    {
      id: "backend-tables-select-2",
      type: "sql",
      title: "Only the columns you need",
      prompt: "Show two columns: the title `title` and the author `author`, in exactly that order.",
      hints: ["List the names of the columns, separated by commas, in place of the asterisk."],
      setup: library,
      starter: "SELECT\n",
      solution: "SELECT title, author FROM books;",
    },
    {
      id: "backend-tables-select-3",
      type: "sql",
      title: "Books from 2021 on",
      prompt:
        "Show the title and the year of the books published in 2021 or later. The columns: `title`, `year`.",
      hints: [
        "The condition for picking rows is written after `WHERE`.",
        "“Not less than” is written `>=`.",
      ],
      setup: library,
      starter: "SELECT title, year\nFROM books\n",
      solution: "SELECT title, year FROM books WHERE year >= 2021;",
    },
    {
      id: "backend-tables-select-4",
      type: "sql",
      title: "A new name for a column",
      prompt: `Show the titles of the books and the number of sheets in each. One sheet has two
pages. Name the columns of the result \`title\` and \`sheets\`.`,
      hints: [
        "You can calculate in the list of columns: `pages / 2`.",
        "The name of a column of the result is given with the word `AS`: `pages / 2 AS sheets`.",
      ],
      setup: library,
      starter: "SELECT title,\nFROM books\n",
      solution: "SELECT title, pages / 2 AS sheets FROM books;",
    },
  ],
  quiz: [
    {
      prompt: "What is a row of a table in a database?",
      options: [
        "The description of one object, for example one book",
        "The name of the table",
        "One kind of information, for example all the years of publication",
        "A command in the SQL language",
      ],
      correct: 0,
      explanation:
        "A row (a record) describes one object. A column is one kind of information about all the objects.",
    },
    {
      prompt: "What does the query `SELECT title FROM books;` return?",
      options: [
        "The first book alone, in full",
        "The column `title` for all the rows of the table",
        "All the columns of the table",
        "The number of books",
      ],
      correct: 1,
      explanation: "The columns listed after `SELECT` are shown for every row that fits.",
    },
    {
      prompt: "What is `PRIMARY KEY` for?",
      options: [
        "To encrypt the table",
        "To sort the rows alphabetically",
        "So that every row has a unique identifier",
        "To forbid reading the table",
      ],
      correct: 2,
      explanation:
        "A primary key never repeats and is never empty, so a row is found by it without any doubt.",
    },
    {
      prompt: "Which query picks the books longer than 300 pages?",
      options: [
        "`SELECT * FROM books WHERE pages > 300;`",
        "`SELECT * WHERE pages > 300 FROM books;`",
        "`SELECT pages > 300 FROM books;`",
        "`GET books IF pages > 300;`",
      ],
      correct: 0,
      explanation: "The order of the parts of a query: `SELECT` … `FROM` … `WHERE` ….",
    },
    {
      prompt: "How is a text value written in SQL?",
      options: [
        "With no quotes",
        "In single quotes: `'The Language of Birds'`",
        "In curly brackets",
        "With the sign `#`",
      ],
      correct: 1,
      explanation:
        "Strings in SQL are put in single quotes. Double quotes are meant for the names of columns and tables.",
    },
  ],
};
