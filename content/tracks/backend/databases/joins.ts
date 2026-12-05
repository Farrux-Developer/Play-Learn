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
  (1, 'Анна', 'Казань'),
  (2, 'Борис', 'Омск'),
  (3, 'Вера', 'Казань'),
  (4, 'Глеб', 'Пермь');
INSERT INTO orders (id, customer_id, item, amount) VALUES
  (1, 1, 'Чайник', 1500),
  (2, 1, 'Кружка', 300),
  (3, 2, 'Чайник', 1500),
  (4, 3, 'Чай', 250),
  (5, 3, 'Чай', 250),
  (6, 3, 'Мёд', 400);
`;

export const joins: Lesson = {
  id: "backend-joins",
  slug: "joins",
  title: "Связи между таблицами и JOIN",
  summary: "Почему данные разносят по таблицам и как соединять их обратно запросом.",
  minutes: 55,
  tasks: [
    {
      id: "backend-joins-1",
      type: "sql",
      title: "Кто что заказал",
      prompt: `Есть две таблицы: \`customers\` (покупатели) и \`orders\` (заказы; в \`customer_id\` записан номер покупателя).
Выведите для каждого заказа **имя** покупателя и **название товара**: столбцы \`name\` и \`item\`. Порядок — по номеру заказа.`,
      hints: [
        "Таблицы соединяют по общему значению: `JOIN customers ON customers.id = orders.customer_id`.",
        "Чтобы не писать длинные названия, дайте таблицам короткие имена: `FROM orders o JOIN customers c ON c.id = o.customer_id`.",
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
      title: "Покупатели без заказов",
      prompt: `Найдите покупателей, которые **ничего не заказывали**. Выведите только их имена: столбец \`name\`.
Подсказка: внутреннее соединение (\`JOIN\`) таких покупателей отбросит. Нужно «левое» — \`LEFT JOIN\`: оно оставляет
всех покупателей, а недостающие данные заказа заполняет \`NULL\`.`,
      hints: [
        "`FROM customers c LEFT JOIN orders o ON o.customer_id = c.id` — у покупателя без заказов столбцы `o.…` будут пустыми.",
        "Оставьте только тех, у кого заказа нет: `WHERE o.id IS NULL`.",
      ],
      setup: shop,
      starter: "SELECT c.name\nFROM customers c\n",
      solution:
        "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;",
    },
    {
      id: "backend-joins-3",
      type: "sql",
      title: "Сколько потратил каждый",
      prompt: `Для **каждого** покупателя, даже без заказов, посчитайте общую сумму его заказов. Столбцы: \`name\` и \`total\`.
У того, кто ничего не заказывал, \`total\` равен 0. Порядок: сначала самые большие суммы; при равенстве — по имени.`,
      hints: [
        "Соедините `customers` с `orders` через `LEFT JOIN` и сгруппируйте по покупателю: `GROUP BY c.id`.",
        "Для покупателя без заказов `SUM` вернёт `NULL`. Замените его нулём функцией `COALESCE(SUM(o.amount), 0)`.",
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
      title: "Заказы из Казани",
      prompt: `Посчитайте, сколько заказов сделали покупатели из города «Казань». Выведите одну строку из двух столбцов:
\`city\` и \`orders_count\` (число заказов).`,
      hints: [
        "Соедините таблицы, отберите город условием `WHERE c.city = 'Казань'` и посчитайте заказы функцией `COUNT(o.id)`.",
        "Чтобы в результате был столбец `city`, сгруппируйте по нему: `GROUP BY c.city`.",
      ],
      setup: shop,
      starter: "SELECT c.city,\nFROM customers c\n",
      solution:
        "SELECT c.city, COUNT(o.id) AS orders_count FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.city = 'Казань' GROUP BY c.city;",
    },
  ],
  quiz: [
    {
      prompt: "Зачем данные разносят по разным таблицам?",
      options: [
        "Чтобы каждый факт хранился один раз: имя покупателя не повторяется в каждом его заказе",
        "Чтобы запросы выполнялись медленнее",
        "Чтобы нельзя было прочитать данные",
        "Это требование языка SQL",
      ],
      correct: 0,
      explanation:
        "Если имя и город хранить в каждой строке заказа, при смене города их придётся править в сотнях мест, и данные разойдутся. Разнеся данные по таблицам, мы меняем всё в одном месте.",
    },
    {
      prompt: "Что такое внешний ключ?",
      options: [
        "Столбец, в котором хранится значение первичного ключа другой таблицы — ссылка на её строку",
        "Пароль к базе данных",
        "Ключ шифрования таблицы",
        "Самый длинный столбец таблицы",
      ],
      correct: 0,
      explanation:
        "В `orders.customer_id` лежит `id` покупателя из `customers`. База следит, чтобы нельзя было сослаться на несуществующего покупателя.",
    },
    {
      prompt: "Чем `LEFT JOIN` отличается от обычного `JOIN`?",
      options: [
        "Он оставляет все строки левой таблицы, даже если пары в правой нет (тогда там NULL)",
        "Он работает быстрее",
        "Он соединяет таблицы по левому краю экрана",
        "Он удаляет строки без пары из обеих таблиц",
      ],
      correct: 0,
      explanation:
        "Обычный `JOIN` (внутреннее соединение) оставляет только строки, у которых нашлась пара. `LEFT JOIN` добавляет к ним и строки левой таблицы без пары.",
    },
    {
      prompt:
        "Как связывают таблицы, если у одного студента много курсов, а у курса много студентов?",
      options: [
        "Через третью таблицу-связку, где каждая строка — пара «студент — курс»",
        "Записывают все курсы в одну ячейку через запятую",
        "Создают отдельную таблицу на каждого студента",
        "Так связать невозможно",
      ],
      correct: 0,
      explanation:
        "Связь «многие ко многим» всегда раскладывается на две связи «один ко многим» через промежуточную таблицу с двумя внешними ключами.",
    },
    {
      prompt: "Какую функцию используют, чтобы заменить NULL нулём?",
      options: [
        "`COALESCE(значение, 0)`",
        "`NULLIF(значение, 0)`",
        "`REPLACE(значение, 0)`",
        "`ZERO(значение)`",
      ],
      correct: 0,
      explanation:
        "`COALESCE` возвращает первое значение из списка, которое не NULL. Для суммы по пустой группе она превращает отсутствие данных в понятный ноль.",
    },
  ],
};
