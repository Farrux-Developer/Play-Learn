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
  (1, 'Зелёный чай', 'чай', 'Казань', 250, 4, '2026-03-02'),
  (2, 'Чёрный чай', 'чай', 'Омск', 180, 10, '2026-03-02'),
  (3, 'Эспрессо-смесь', 'кофе', 'Казань', 620, 2, '2026-03-03'),
  (4, 'Кофе в зёрнах', 'кофе', 'Пермь', 540, 3, '2026-03-04'),
  (5, 'Улун', 'чай', 'Пермь', 390, 2, '2026-03-04'),
  (6, 'Какао', 'какао', 'Омск', 210, 6, '2026-03-05'),
  (7, 'Кофе молотый', 'кофе', 'Омск', 480, 5, '2026-03-05'),
  (8, 'Зелёный чай', 'чай', 'Омск', 250, 3, '2026-03-06'),
  (9, 'Какао', 'какао', 'Казань', 210, 1, '2026-03-06'),
  (10, 'Чёрный чай', 'чай', 'Пермь', 180, 7, '2026-03-07');
`;

export const filteringAggregation: Lesson = {
  id: "backend-filtering-aggregation",
  slug: "filtering-aggregation",
  title: "Фильтрация, сортировка и агрегаты",
  summary: "Как отобрать нужные строки, упорядочить их и посчитать итоги по группам.",
  minutes: 50,
  tasks: [
    {
      id: "backend-filtering-aggregation-1",
      type: "sql",
      title: "Дорогой чай",
      prompt: `В таблице \`sales\` — продажи небольшого магазина (описание таблицы — под заданием). Выведите название \`product\` и цену \`price\`
продаж категории «чай», где цена **выше 200**. Сначала самые дорогие; при равных ценах — по названию в алфавитном порядке.`,
      hints: [
        "Условия объединяют словом `AND`: `WHERE category = 'чай' AND price > 200`.",
        "Сортировка по нескольким столбцам: `ORDER BY price DESC, product`.",
      ],
      setup: shop,
      starter: "SELECT product, price\nFROM sales\n",
      solution:
        "SELECT product, price FROM sales WHERE category = 'чай' AND price > 200 ORDER BY price DESC, product;",
      ordered: true,
    },
    {
      id: "backend-filtering-aggregation-2",
      type: "sql",
      title: "Итоги по магазину",
      prompt: `Одним запросом посчитайте итоги по **всей** таблице: сколько всего штук продано (сумма \`quantity\`) — столбец \`total_qty\`,
и какова общая выручка — столбец \`revenue\` (сумма \`price * quantity\` по всем продажам). Результат — одна строка.`,
      hints: [
        "`SUM(столбец)` складывает значения по всем строкам. Внутрь можно поставить вычисление: `SUM(price * quantity)`.",
        "Имена столбцов результата задайте через `AS`.",
      ],
      setup: shop,
      starter: "SELECT\nFROM sales\n",
      solution: "SELECT SUM(quantity) AS total_qty, SUM(price * quantity) AS revenue FROM sales;",
    },
    {
      id: "backend-filtering-aggregation-3",
      type: "sql",
      title: "Выручка по городам",
      prompt: `Посчитайте выручку (\`price * quantity\`) отдельно по каждому городу. Столбцы: \`city\` и \`revenue\`.
Города с самой большой выручкой — первыми.`,
      hints: [
        "Группировка: `GROUP BY city` — для каждого города получится одна строка, а `SUM(…)` посчитает итог внутри группы.",
        "Сортировать можно по псевдониму: `ORDER BY revenue DESC`.",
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
      title: "Ходовые категории",
      prompt: `Найдите категории, по которым продано **не меньше 10 штук**. Столбцы: \`category\` и \`total_qty\` (всего штук).
Сначала категории с наибольшим количеством. Условие на итог группы пишут не в \`WHERE\`, а в \`HAVING\`.`,
      hints: [
        "`WHERE` отбирает строки **до** группировки, а `HAVING` — группы **после** подсчёта: `HAVING SUM(quantity) >= 10`.",
        "Порядок частей: `SELECT … FROM … GROUP BY … HAVING … ORDER BY …`.",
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
      prompt: "Что делает условие `WHERE price BETWEEN 100 AND 200`?",
      options: [
        "Отбирает строки, где цена от 100 до 200 включительно",
        "Отбирает строки, где цена строго между 100 и 200",
        "Складывает 100 и 200",
        "Сортирует цены от 100 до 200",
      ],
      correct: 0,
      explanation: "`BETWEEN` включает обе границы: цены 100 и 200 тоже подходят.",
    },
    {
      prompt: "Какое условие найдёт товары, у которых цена не заполнена (значение NULL)?",
      options: [
        "`WHERE price IS NULL`",
        "`WHERE price = NULL`",
        "`WHERE price = 0`",
        "`WHERE price == ''`",
      ],
      correct: 0,
      explanation:
        "NULL — «значение неизвестно». Любое сравнение с ним (`= NULL`) даёт «неизвестно», а не «да». Для проверки есть особые слова `IS NULL` и `IS NOT NULL`.",
    },
    {
      prompt: "Чем `HAVING` отличается от `WHERE`?",
      options: [
        "`WHERE` фильтрует строки до группировки, `HAVING` — группы после подсчёта итогов",
        "Ничем: это синонимы",
        "`HAVING` работает только с текстом",
        "`WHERE` работает только с числами",
      ],
      correct: 0,
      explanation:
        "Итог группы (например, `SUM(quantity)`) появляется только после группировки, поэтому условие на него нельзя поставить в `WHERE` — для этого есть `HAVING`.",
    },
    {
      prompt: "Что вернёт `SELECT COUNT(*) FROM sales`?",
      options: [
        "Количество строк в таблице",
        "Сумму всех столбцов",
        "Количество столбцов",
        "Все строки таблицы",
      ],
      correct: 0,
      explanation:
        "`COUNT(*)` считает строки, а запрос с агрегатом без `GROUP BY` возвращает одну строку с итогом.",
    },
    {
      prompt:
        "Что покажет такой запрос?\n```\nSELECT city, COUNT(*) AS n FROM sales GROUP BY city;\n```",
      options: [
        "Для каждого города — число продаж в нём",
        "Общее количество продаж по всем городам одной строкой",
        "Города в алфавитном порядке без количества",
        "Только города, где больше одной продажи",
      ],
      correct: 0,
      explanation:
        "`GROUP BY city` собирает строки одного города в группу, а `COUNT(*)` считает строки внутри каждой группы.",
    },
  ],
};
