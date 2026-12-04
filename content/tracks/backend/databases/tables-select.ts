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
  (1, 'Основы садоводства', 'Ирина Липина', 2019, 220),
  (2, 'Звёзды над головой', 'Павел Орлов', 2021, 340),
  (3, 'Хлеб своими руками', 'Нина Гроссу', 2016, 180),
  (4, 'Горы и люди', 'Тимур Алиев', 2023, 410),
  (5, 'Язык птиц', 'Ирина Липина', 2022, 150);
`;

export const tablesSelect: Lesson = {
  id: "backend-tables-select",
  slug: "tables-select",
  title: "Таблицы и запрос SELECT",
  summary: "Как база данных хранит информацию и как попросить у неё нужное.",
  minutes: 40,
  tasks: [
    {
      id: "backend-tables-select-1",
      type: "sql",
      title: "Вся библиотека",
      prompt: "Выведите все столбцы и все строки таблицы `books`.",
      hints: ["Звёздочка после `SELECT` означает «все столбцы».", "`SELECT * FROM имя_таблицы;`"],
      setup: library,
      starter: "-- Напишите запрос\n",
      solution: "SELECT * FROM books;",
    },
    {
      id: "backend-tables-select-2",
      type: "sql",
      title: "Только нужные столбцы",
      prompt: "Выведите два столбца: название `title` и автора `author` — именно в этом порядке.",
      hints: ["Перечислите названия столбцов через запятую вместо звёздочки."],
      setup: library,
      starter: "SELECT\n",
      solution: "SELECT title, author FROM books;",
    },
    {
      id: "backend-tables-select-3",
      type: "sql",
      title: "Книги с 2021 года",
      prompt:
        "Выведите название и год книг, изданных в 2021 году или позже. Столбцы: `title`, `year`.",
      hints: ["Условие отбора пишут после `WHERE`.", "«Не меньше» записывается как `>=`."],
      setup: library,
      starter: "SELECT title, year\nFROM books\n",
      solution: "SELECT title, year FROM books WHERE year >= 2021;",
    },
    {
      id: "backend-tables-select-4",
      type: "sql",
      title: "Новое имя столбца",
      prompt: `Выведите названия книг и количество листов в каждой. На одном листе две
страницы. Столбцы результата назовите \`title\` и \`sheets\`.`,
      hints: [
        "В списке столбцов можно считать: `pages / 2`.",
        "Имя столбца результата задаётся словом `AS`: `pages / 2 AS sheets`.",
      ],
      setup: library,
      starter: "SELECT title,\nFROM books\n",
      solution: "SELECT title, pages / 2 AS sheets FROM books;",
    },
  ],
  quiz: [
    {
      prompt: "Что такое строка таблицы в базе данных?",
      options: [
        "Описание одного объекта, например одной книги",
        "Название таблицы",
        "Один вид сведений, например все годы издания",
        "Команда на языке SQL",
      ],
      correct: 0,
      explanation:
        "Строка (запись) описывает один объект. Столбец — один вид сведений о всех объектах.",
    },
    {
      prompt: "Что вернёт запрос `SELECT title FROM books;`?",
      options: [
        "Одну первую книгу целиком",
        "Столбец `title` для всех строк таблицы",
        "Все столбцы таблицы",
        "Количество книг",
      ],
      correct: 1,
      explanation: "Перечисленные после `SELECT` столбцы выводятся для каждой подходящей строки.",
    },
    {
      prompt: "Зачем нужен `PRIMARY KEY`?",
      options: [
        "Чтобы зашифровать таблицу",
        "Чтобы отсортировать строки по алфавиту",
        "Чтобы у каждой строки был уникальный идентификатор",
        "Чтобы запретить чтение таблицы",
      ],
      correct: 2,
      explanation:
        "Первичный ключ не повторяется и не бывает пустым — по нему строку находят однозначно.",
    },
    {
      prompt: "Какой запрос выберет книги длиннее 300 страниц?",
      options: [
        "`SELECT * FROM books WHERE pages > 300;`",
        "`SELECT * WHERE pages > 300 FROM books;`",
        "`SELECT pages > 300 FROM books;`",
        "`GET books IF pages > 300;`",
      ],
      correct: 0,
      explanation: "Порядок частей запроса: `SELECT` … `FROM` … `WHERE` ….",
    },
    {
      prompt: "Как в SQL записывают текстовое значение?",
      options: [
        "Без кавычек",
        "В одинарных кавычках: `'Язык птиц'`",
        "В фигурных скобках",
        "Через знак `#`",
      ],
      correct: 1,
      explanation:
        "Строки в SQL берут в одинарные кавычки. Двойные кавычки предназначены для имён столбцов и таблиц.",
    },
  ],
};
