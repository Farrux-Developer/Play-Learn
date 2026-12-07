import type { Island } from "@/content/island-schema";

export const backendIsland: Island = {
  track: "backend",
  name: "Остров Бэкенда",
  boss: {
    name: "Баг Потерянного Запроса",
    phases: [
      {
        kind: "debug",
        id: "island-backend-boss-1",
        title: "Запрос с ошибкой",
        prompt: "База данных отвечает ошибкой. Найдите строку с ошибкой и выберите исправление.",
        code: ["SELECT name", "FROM users", "WHERE age > 18", "ORDER name;"],
        bug: 3,
        fixes: ["ORDER BY name;", "SORT BY name;", "ORDER name BY;"],
        fix: 0,
        explanation:
          "Сортировку в SQL пишут двумя словами: ORDER BY, а после них — столбец, по которому сортировать.",
      },
      {
        kind: "scheme",
        id: "island-backend-boss-2",
        title: "Кеш сервера",
        prompt: "Расставьте шаги: как сервер отвечает на запрос, когда у него есть кеш.",
        slots: [
          { label: "Шаг 1", part: "Приходит запрос" },
          { label: "Шаг 2", part: "Ищем ответ в кеше" },
          { label: "Шаг 3", part: "Нет в кеше — идём в базу" },
          { label: "Шаг 4", part: "Кладём ответ в кеш" },
        ],
        extras: ["Очищаем базу"],
        explanation:
          "Кеш хранит готовые ответы рядом с сервером. Если ответа там нет, сервер берёт его из базы и сохраняет, чтобы в следующий раз ответить быстрее.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-backend-1-1",
        title: "Путь запроса",
        prompt: "Расставьте по порядку, что происходит с запросом к API.",
        slots: [
          { label: "Шаг 1", part: "Клиент отправляет запрос" },
          { label: "Шаг 2", part: "Сервер находит маршрут" },
          { label: "Шаг 3", part: "Обработчик берёт данные из базы" },
          { label: "Шаг 4", part: "Сервер отвечает JSON" },
        ],
        extras: ["Клиент меняет базу сам"],
        explanation:
          "Клиент никогда не трогает базу напрямую: он просит сервер, сервер по адресу находит обработчик, а тот читает базу и возвращает ответ.",
      },
      {
        kind: "order",
        id: "island-backend-1-2",
        title: "Дешёвые товары",
        prompt: "Соберите запрос: названия и цены товаров дешевле 100, от дешёвых к дорогим.",
        lines: ["SELECT name, price", "FROM products", "WHERE price < 100", "ORDER BY price;"],
        explanation:
          "Части запроса SELECT идут в строгом порядке: какие столбцы, из какой таблицы, какие строки и как их отсортировать.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-backend-2-1",
        title: "Пустой пользователь",
        prompt:
          "Маршрут /users/7 всегда находит пустоту. Найдите строку с ошибкой и выберите исправление.",
        code: [
          'app.get("/users/:id", (req, res) => {',
          "  const id = req.params.name;",
          "  res.json(findUser(id));",
          "});",
        ],
        bug: 1,
        fixes: [
          "  const id = req.params.id;",
          "  const id = req.body.id;",
          "  const id = res.params.id;",
        ],
        fix: 0,
        explanation:
          "Часть адреса :id попадает в req.params под тем же именем — id. Параметра name в этом маршруте нет, поэтому там пусто.",
      },
      {
        kind: "scheme",
        id: "island-backend-2-2",
        title: "Коды ответа",
        prompt: "Подберите к каждому смыслу его код ответа HTTP.",
        slots: [
          { label: "Всё хорошо", part: "200" },
          { label: "Создано", part: "201" },
          { label: "Не найдено", part: "404" },
          { label: "Ошибка сервера", part: "500" },
        ],
        extras: ["301"],
        explanation:
          "Коды на 2 значат успех, на 4 — ошибку клиента, на 5 — ошибку сервера. 301 говорит, что страница переехала.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-backend-3-1",
        title: "Заказы с именами",
        prompt: "Соберите запрос: имена покупателей и суммы их заказов дороже 500.",
        lines: [
          "SELECT users.name, orders.total",
          "FROM users",
          "JOIN orders ON orders.user_id = users.id",
          "WHERE orders.total > 500;",
        ],
        explanation:
          "JOIN соединяет таблицы после FROM: строки заказа присоединяются к строке пользователя, у которого тот же id. Фильтр WHERE идёт уже после соединения.",
      },
    ],
  ],
};
