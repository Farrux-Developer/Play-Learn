import type { Lesson } from "@/content/schema";

const users = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL
);
INSERT INTO users (id, email, name) VALUES
  (1, 'anna@example.test', 'Анна'),
  (2, 'boris@example.test', 'Борис'),
  (3, 'vera@example.test', 'Вера');
`;

const accounts = `
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL,
  balance INTEGER NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (id, owner, balance) VALUES
  (1, 'Анна', 1000),
  (2, 'Борис', 500);
`;

export const indexesTransactions: Lesson = {
  id: "backend-indexes-transactions",
  slug: "indexes-transactions",
  title: "Индексы и транзакции",
  summary:
    "Как база находит строки быстро и как гарантирует, что связанные изменения произойдут целиком или не произойдут вовсе.",
  minutes: 55,
  tasks: [
    {
      id: "backend-indexes-transactions-1",
      type: "sql",
      title: "Индекс по почте",
      prompt: `Пользователи часто входят по почте, поэтому запрос \`SELECT name FROM users WHERE email = …\` выполняется постоянно.
Ускорьте его: создайте индекс с именем \`idx_users_email\` по столбцу \`email\` таблицы \`users\`.

Проверка выполнит \`EXPLAIN QUERY PLAN\` — план, который база составила для такого запроса, — и сравнит его с ожидаемым:
вместо просмотра всей таблицы база должна искать по вашему индексу.`,
      hints: [
        "Форма команды: `CREATE INDEX имя ON таблица (столбец);`.",
        "Имя индекса должно быть именно `idx_users_email`, иначе план не совпадёт.",
      ],
      setup: users,
      starter: "-- Создайте индекс\n",
      solution: "CREATE INDEX idx_users_email ON users (email);",
      check: "EXPLAIN QUERY PLAN SELECT name FROM users WHERE email = 'vera@example.test'",
    },
    {
      id: "backend-indexes-transactions-2",
      type: "sql",
      title: "Перевод одной транзакцией",
      prompt: `Переведите **300** со счёта 1 на счёт 2: с первого снимите, второму добавьте. Две команды \`UPDATE\` должны выполниться
как одно целое, поэтому заключите их в транзакцию: \`BEGIN;\` в начале и \`COMMIT;\` в конце.`,
      hints: [
        "Транзакция выглядит так: `BEGIN; …команды…; COMMIT;`.",
        "Снять деньги: `UPDATE accounts SET balance = balance - 300 WHERE id = 1;`. Добавить второму: то же со знаком `+` и `id = 2`.",
      ],
      setup: accounts,
      starter: "-- Выполните перевод в транзакции\n",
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
      title: "Откат",
      prompt: `Иногда в середине операции выясняется, что что-то пошло не так, и нужно **откатить** изменения. Откройте транзакцию,
выполните тот же перевод 300 со счёта 1 на счёт 2, затем выведите состояние счетов (\`SELECT id, balance FROM accounts ORDER BY id;\`),
чтобы увидеть промежуточный результат, и отмените всё командой \`ROLLBACK;\`. В таблице ничего не должно измениться,
но запрос внутри транзакции покажет «состояние до отмены».`,
      hints: [
        "Порядок команд: `BEGIN;`, два `UPDATE`, затем `SELECT`, и последней — `ROLLBACK;`.",
        "После `ROLLBACK` база возвращается к состоянию до `BEGIN`, как будто ничего не было.",
      ],
      setup: accounts,
      starter: "-- Перевод с откатом\n",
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
      title: "Когда индекс не поможет",
      prompt: "Выберите ситуации, в которых индекс не даёт выигрыша или даже мешает.",
      options: [
        "Поиск одной строки по столбцу, по которому построен индекс",
        "Запрос, которому нужны почти все строки таблицы",
        "Таблица, в которую постоянно вставляют данные и почти никогда их не читают",
        "Сортировка результата по индексированному столбцу",
      ],
      correct: [1, 2],
      explanation:
        "Индекс ускоряет поиск небольшой части строк и сортировку. Но если нужны почти все строки, проще прочитать таблицу подряд. А при каждой вставке и изменении базе приходится обновлять и индекс, поэтому в таблицах, куда в основном пишут, лишние индексы замедляют работу.",
    },
  ],
  quiz: [
    {
      prompt: "Что делает индекс в базе данных?",
      options: [
        "Позволяет находить строки по значению столбца, не просматривая всю таблицу",
        "Шифрует данные",
        "Копирует таблицу в другой файл",
        "Удаляет повторяющиеся строки",
      ],
      correct: 0,
      explanation:
        "Индекс — как предметный указатель в конце книги: вместо чтения всех страниц вы сразу открываете нужную. Обычно он устроен как сбалансированное дерево.",
    },
    {
      prompt: "Что означает «SCAN users» в плане запроса?",
      options: [
        "База просматривает всю таблицу строка за строкой",
        "База использует индекс",
        "Таблица повреждена",
        "База проверяет права доступа",
      ],
      correct: 0,
      explanation:
        "SCAN — полный просмотр таблицы (медленно на больших данных), а SEARCH … USING INDEX — быстрый поиск по индексу. План запроса помогает понять, почему запрос медленный.",
    },
    {
      prompt: "Какова цена индекса?",
      options: [
        "Дополнительное место на диске и более медленные вставки и изменения",
        "Он делает чтение медленнее",
        "Он блокирует все запросы",
        "Никакой платы нет",
      ],
      correct: 0,
      explanation:
        "Индекс нужно обновлять при каждом изменении таблицы и где-то хранить. Поэтому создают их осознанно: для столбцов, по которым часто ищут.",
    },
    {
      prompt: "Что гарантирует транзакция (свойство атомарности)?",
      options: [
        "Все её команды выполнятся полностью, а при сбое — не выполнится ни одна",
        "Команды выполнятся очень быстро",
        "Данные никогда не пропадут навсегда",
        "Другие пользователи не смогут читать таблицу",
      ],
      correct: 0,
      explanation:
        "Представьте перевод денег: деньги списались с одного счёта, а на другой не дошли. Транзакция исключает такие «наполовину сделанные» операции.",
    },
    {
      prompt: "Что делают команды COMMIT и ROLLBACK?",
      options: [
        "COMMIT закрепляет изменения транзакции, ROLLBACK отменяет их",
        "COMMIT отменяет изменения, ROLLBACK закрепляет",
        "Обе удаляют таблицу",
        "Обе сохраняют резервную копию",
      ],
      correct: 0,
      explanation:
        "До `COMMIT` изменения видны только внутри вашей транзакции. `COMMIT` делает их постоянными, `ROLLBACK` возвращает базу к состоянию до `BEGIN`.",
    },
  ],
};
