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
  (1, 'Основы садоводства', 'Ирина Липина', 2018, 2),
  (2, 'Звёзды над головой', 'Павел Орлов', 2021, 4),
  (3, 'Хлеб своими руками', 'Нина Гроссу', 2016, 0);
`;

export const writingData: Lesson = {
  id: "backend-writing-data",
  slug: "writing-data",
  title: "Изменение данных и ограничения",
  summary:
    "Как добавлять, менять и удалять строки и как правила таблицы защищают данные от ошибок.",
  minutes: 55,
  tasks: [
    {
      id: "backend-writing-data-1",
      type: "sql",
      title: "Новые книги",
      prompt: `В библиотеку поступили две книги. Добавьте их в таблицу \`books\` двумя командами \`INSERT\`:
- id 4, «Карта звёзд», автор «Павел Орлов», 2024 год, экземпляров 3;
- id 5, «Сад на крыше», автор «Ирина Липина», 2020 год. Количество экземпляров **не указывайте**: по умолчанию станет 1.

Проверка посмотрит на таблицу после ваших команд (под заданием можно развернуть, как она создана).`,
      hints: [
        "Форма команды: `INSERT INTO books (id, title, author, year, copies) VALUES (4, 'Карта звёзд', 'Павел Орлов', 2024, 3);`.",
        "Для второй книги просто не перечисляйте столбец `copies` ни в списке столбцов, ни в значениях: сработает `DEFAULT 1`.",
      ],
      setup: library,
      starter: "-- Добавьте две книги\n",
      solution: `INSERT INTO books (id, title, author, year, copies) VALUES (4, 'Карта звёзд', 'Павел Орлов', 2024, 3);
INSERT INTO books (id, title, author, year) VALUES (5, 'Сад на крыше', 'Ирина Липина', 2020);`,
      check: "SELECT id, title, copies FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-2",
      type: "sql",
      title: "Докупили старые книги",
      prompt: `Библиотека докупила по 2 экземпляра **каждой книги, изданной до 2020 года** (то есть \`year < 2020\`). Увеличьте
\`copies\` на 2 у этих книг одной командой \`UPDATE\`. Остальные книги не трогайте.`,
      hints: [
        "Форма: `UPDATE таблица SET столбец = выражение WHERE условие;`.",
        "Новое значение можно вычислить из старого: `SET copies = copies + 2`.",
        "Без `WHERE` изменятся **все** строки таблицы: не забудьте условие!",
      ],
      setup: library,
      starter: "-- Увеличьте copies на 2 у книг до 2020 года\n",
      solution: "UPDATE books SET copies = copies + 2 WHERE year < 2020;",
      check: "SELECT id, copies FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-3",
      type: "sql",
      title: "Списание",
      prompt: `Списали книги, экземпляров которых не осталось. Удалите одной командой \`DELETE\` все строки, где \`copies\` равно 0.`,
      hints: [
        "Форма: `DELETE FROM таблица WHERE условие;`.",
        "Команда без `WHERE` очистит всю таблицу целиком. Всегда сначала проверяйте условие запросом `SELECT … WHERE …`.",
      ],
      setup: library,
      starter: "-- Удалите книги без экземпляров\n",
      solution: "DELETE FROM books WHERE copies = 0;",
      check: "SELECT id FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-4",
      type: "sql",
      title: "Таблица выдач",
      prompt: `Заведите учёт выдачи книг. Создайте таблицу \`loans\`:
- \`id\` — целое число, первичный ключ;
- \`book_id\` — целое число, обязательное, внешний ключ на \`books (id)\`;
- \`reader\` — текст, обязательный;
- \`borrowed_on\` — текст (дата), обязательный.

Затем добавьте две выдачи: книга 1 читателю «Лев» 2026-03-01 и книга 2 читателю «Мира» 2026-03-02. Столбец \`id\` можно не указывать.`,
      hints: [
        "Внешний ключ объявляют так: `book_id INTEGER NOT NULL REFERENCES books (id)`.",
        "Несколько строк можно добавить одной командой: `INSERT INTO loans (book_id, reader, borrowed_on) VALUES (…), (…);`.",
        "У столбца `INTEGER PRIMARY KEY` номера выставляются автоматически: указывать `id` не нужно.",
      ],
      setup: library,
      starter: "-- Создайте таблицу loans и добавьте две выдачи\n",
      solution: `CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books (id),
  reader TEXT NOT NULL,
  borrowed_on TEXT NOT NULL
);
INSERT INTO loans (book_id, reader, borrowed_on) VALUES
  (1, 'Лев', '2026-03-01'),
  (2, 'Мира', '2026-03-02');`,
      check: "SELECT book_id, reader, borrowed_on FROM loans ORDER BY book_id",
      ordered: true,
    },
  ],
  quiz: [
    {
      prompt: "Что произойдёт, если выполнить `UPDATE books SET copies = 0;` без `WHERE`?",
      options: [
        "У всех книг в таблице количество экземпляров станет равным 0",
        "Ничего: команда без условия не работает",
        "Изменится только первая строка",
        "Таблица будет удалена",
      ],
      correct: 0,
      explanation:
        "Без `WHERE` команда применяется ко всем строкам. Это одна из самых частых и самых дорогих ошибок: перед `UPDATE` и `DELETE` проверяйте условие запросом `SELECT`.",
    },
    {
      prompt: "Что делает ограничение `NOT NULL` у столбца?",
      options: [
        "Запрещает оставлять значение пустым",
        "Запрещает использовать числа",
        "Делает столбец первичным ключом",
        "Скрывает столбец от запросов",
      ],
      correct: 0,
      explanation:
        "База сама откажется записать строку, где обязательное значение отсутствует. Так правила защищают данные даже от ошибок в программе.",
    },
    {
      prompt:
        "Что случится при попытке вставить строку с `id`, который уже есть в таблице (первичный ключ)?",
      options: [
        "База выдаст ошибку, и строка не добавится",
        "Старая строка тихо заменится новой",
        "Добавится вторая строка с таким же id",
        "id автоматически увеличится",
      ],
      correct: 0,
      explanation:
        "Первичный ключ уникален по определению: два одинаковых значения быть не может. Нарушение останавливает операцию.",
    },
    {
      prompt: "Что обеспечивает внешний ключ `REFERENCES books (id)` в таблице выдач?",
      options: [
        "Нельзя записать выдачу несуществующей книги",
        "Выдачи автоматически сортируются",
        "Книги нельзя изменять",
        "Таблицы объединяются в одну",
      ],
      correct: 0,
      explanation:
        "База проверяет, что `book_id` указывает на настоящую строку в `books`. Это называется ссылочной целостностью.",
    },
    {
      prompt: "Какой из принципов нормализации верен?",
      options: [
        "Каждый факт хранят в одном месте, а в других таблицах ссылаются на него",
        "Чем больше повторов в таблице, тем лучше",
        "Все данные нужно хранить в одной огромной таблице",
        "Ключи нужны только для сортировки",
      ],
      correct: 0,
      explanation:
        "Нормализация — разнесение данных так, чтобы они не дублировались. Тогда изменение нужно сделать в одном месте, и противоречий не возникает.",
    },
  ],
};
