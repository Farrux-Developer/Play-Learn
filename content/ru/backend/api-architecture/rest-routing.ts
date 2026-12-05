import type { Lesson } from "@/content/schema";

const matchRouteCode = `function matchRoute(pattern, path) {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = path.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith(":")) params[expected.slice(1)] = decodeURIComponent(actual);
    else if (expected !== actual) return null;
  }

  return params;
}
`;

const routerCode = `function createRouter() {
  const routes = [];

  return {
    add(method, pattern, handler) {
      routes.push({ method, pattern, handler });
    },
    handle(method, path, body) {
      let pathMatched = false;
      for (const route of routes) {
        const params = matchRoute(route.pattern, path);
        if (params === null) continue;
        pathMatched = true;
        if (route.method === method) return route.handler({ params, body });
      }

      return pathMatched
        ? { status: 405, body: { error: "Method Not Allowed" } }
        : { status: 404, body: { error: "Not Found" } };
    },
  };
}
`;

export const restRouting: Lesson = {
  id: "backend-rest-routing",
  slug: "rest-routing",
  title: "REST API и маршрутизация",
  summary:
    "Как проектировать адреса и методы API и как сервер выбирает, какой код выполнить для запроса.",
  minutes: 55,
  tasks: [
    {
      id: "backend-rest-routing-1",
      type: "code",
      language: "javascript",
      title: "Сопоставление адреса с шаблоном",
      prompt: `Серверы описывают адреса шаблонами: \`/users/:id/posts/:postId\`. Части с двоеточием — **параметры**. Напишите
\`matchRoute(pattern, path)\`: если адрес \`path\` подходит под шаблон, верните объект параметров (значения — строки), иначе \`null\`.
Например, \`matchRoute("/users/:id", "/users/42")\` даёт \`{ id: "42" }\`. Значения параметров нужно раскодировать
функцией \`decodeURIComponent\`. Число частей в адресе и шаблоне должно совпадать; лишние «/» по краям игнорируйте.`,
      hints: [
        'Разбейте оба адреса на части: `pattern.split("/").filter(Boolean)`.',
        "Если число частей разное — сразу `null`. Затем сравнивайте попарно: часть шаблона с `:` — параметр, иначе части должны совпасть.",
        "Имя параметра — часть без двоеточия: `expected.slice(1)`.",
      ],
      starter: "function matchRoute(pattern, path) {\n  // Верните объект параметров или null\n}\n",
      solution: matchRouteCode,
      tests: [
        {
          name: "Один параметр",
          code: 'expect(matchRoute("/users/:id", "/users/42")).toEqual({ id: "42" });',
        },
        {
          name: "Несколько параметров",
          code: 'expect(matchRoute("/users/:id/posts/:postId", "/users/7/posts/15")).toEqual({ id: "7", postId: "15" });',
        },
        {
          name: "Не подходит: другая часть или другая длина",
          code: 'expect(matchRoute("/users/:id", "/posts/42")).toBeNull(); expect(matchRoute("/users/:id", "/users/42/posts")).toBeNull(); expect(matchRoute("/users/:id", "/users")).toBeNull();',
        },
        {
          name: "Корень и адреса без параметров",
          code: 'expect(matchRoute("/", "/")).toEqual({}); expect(matchRoute("/health", "/health/")).toEqual({});',
        },
        {
          name: "Русский параметр раскодируется",
          code: 'expect(matchRoute("/users/:name", "/users/%D0%90%D0%BD%D1%8F")).toEqual({ name: "Аня" });',
        },
      ],
    },
    {
      id: "backend-rest-routing-2",
      type: "code",
      language: "javascript",
      title: "Маршрутизатор",
      prompt: `Функция \`matchRoute\` уже есть. Напишите \`createRouter()\`: она возвращает объект с двумя методами:
- \`add(method, pattern, handler)\` — зарегистрировать маршрут;
- \`handle(method, path, body)\` — найти маршрут и вызвать его \`handler({ params, body })\`; вернуть то, что вернул обработчик.

Если подходящего адреса нет вообще, верните \`{ status: 404, body: { error: "Not Found" } }\`. Если адрес подходит, но
у него нет такого метода, верните \`{ status: 405, body: { error: "Method Not Allowed" } }\`.`,
      hints: [
        "Хранить маршруты можно в массиве объектов `{ method, pattern, handler }`.",
        "Пройдите по маршрутам: для каждого вызовите `matchRoute(route.pattern, path)`. Запомните, что адрес совпал (`pathMatched = true`), даже если метод другой.",
        "Если совпали и адрес, и метод — `return route.handler({ params, body })`.",
      ],
      starter: `${matchRouteCode}
function createRouter() {
  // Верните { add, handle }
}
`,
      solution: `${matchRouteCode}
${routerCode}`,
      tests: [
        {
          name: "Вызывает подходящий обработчик с параметрами",
          code: 'const router = createRouter(); router.add("GET", "/hello/:name", ({ params }) => ({ status: 200, body: "Привет, " + params.name })); expect(router.handle("GET", "/hello/Аня")).toEqual({ status: 200, body: "Привет, Аня" });',
        },
        {
          name: "Передаёт тело запроса",
          code: 'const router = createRouter(); router.add("POST", "/echo", ({ body }) => ({ status: 201, body })); expect(router.handle("POST", "/echo", { a: 1 })).toEqual({ status: 201, body: { a: 1 } });',
        },
        {
          name: "Неизвестный адрес — 404",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200 })); expect(router.handle("GET", "/b")).toEqual({ status: 404, body: { error: "Not Found" } });',
        },
        {
          name: "Адрес известен, метод неверный — 405",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200 })); expect(router.handle("DELETE", "/a")).toEqual({ status: 405, body: { error: "Method Not Allowed" } });',
        },
        {
          name: "Один адрес — разные методы",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200, body: "читаем" })); router.add("POST", "/a", () => ({ status: 201, body: "создаём" })); expect(router.handle("POST", "/a").body).toBe("создаём"); expect(router.handle("GET", "/a").body).toBe("читаем");',
        },
      ],
    },
    {
      id: "backend-rest-routing-3",
      type: "code",
      language: "javascript",
      title: "REST API пользователей",
      prompt: `Соберите настоящий мини-API. \`createRouter\` и \`matchRoute\` уже написаны. Напишите \`createUsersApi()\`: она возвращает функцию
\`(method, path, body) => ответ\`, которая хранит пользователей в памяти (идентификаторы 1, 2, 3, …) и поддерживает:
- \`GET /users\` → \`200\`, тело — массив всех пользователей \`{ id, name }\`;
- \`POST /users\` с телом \`{ name }\` → \`201\`, тело — созданный пользователь; если \`name\` не строка или пустая — \`400\` и \`{ error: "name is required" }\`;
- \`GET /users/:id\` → \`200\` и пользователь, а если такого нет — \`404\` и \`{ error: "User not found" }\`;
- \`DELETE /users/:id\` → \`204\` без тела (\`body\` не задан), а если такого нет — \`404\` и то же сообщение.

Всё остальное (другие адреса и методы) пусть обработает маршрутизатор.`,
      hints: [
        "Заведите `const users = [];` и `let nextId = 1;`, затем зарегистрируйте четыре маршрута в `router.add(...)`.",
        "Параметр адреса приходит строкой: сравнивайте с `Number(params.id)`.",
        "Верните функцию, которая просто передаёт запрос маршрутизатору: `(method, path, body) => router.handle(method, path, body)`.",
      ],
      starter: `${matchRouteCode}
${routerCode}
function createUsersApi() {
  // Верните функцию (method, path, body) => ответ
}
`,
      solution: `${matchRouteCode}
${routerCode}
function createUsersApi() {
  const router = createRouter();
  const users = [];
  let nextId = 1;

  router.add("GET", "/users", () => ({ status: 200, body: [...users] }));

  router.add("POST", "/users", ({ body }) => {
    const name = body?.name;
    if (typeof name !== "string" || name.trim() === "") {
      return { status: 400, body: { error: "name is required" } };
    }
    const user = { id: nextId++, name: name.trim() };
    users.push(user);

    return { status: 201, body: user };
  });

  router.add("GET", "/users/:id", ({ params }) => {
    const user = users.find((item) => item.id === Number(params.id));

    return user ? { status: 200, body: user } : { status: 404, body: { error: "User not found" } };
  });

  router.add("DELETE", "/users/:id", ({ params }) => {
    const index = users.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return { status: 404, body: { error: "User not found" } };
    users.splice(index, 1);

    return { status: 204 };
  });

  return (method, path, body) => router.handle(method, path, body);
}
`,
      tests: [
        {
          name: "Создание и чтение пользователей",
          code: 'const api = createUsersApi(); expect(api("GET", "/users")).toEqual({ status: 200, body: [] }); expect(api("POST", "/users", { name: "Аня" })).toEqual({ status: 201, body: { id: 1, name: "Аня" } }); expect(api("POST", "/users", { name: "Боря" }).body.id).toBe(2); expect(api("GET", "/users").body).toEqual([{ id: 1, name: "Аня" }, { id: 2, name: "Боря" }]);',
        },
        {
          name: "Чтение одного пользователя и ошибка 404",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Аня" }); expect(api("GET", "/users/1")).toEqual({ status: 200, body: { id: 1, name: "Аня" } }); expect(api("GET", "/users/99")).toEqual({ status: 404, body: { error: "User not found" } });',
        },
        {
          name: "Проверка имени при создании",
          code: 'const api = createUsersApi(); expect(api("POST", "/users", {})).toEqual({ status: 400, body: { error: "name is required" } }); expect(api("POST", "/users", { name: "   " }).status).toBe(400); expect(api("GET", "/users").body).toEqual([]);',
        },
        {
          name: "Удаление",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Аня" }); api("POST", "/users", { name: "Боря" }); const removed = api("DELETE", "/users/1"); expect(removed.status).toBe(204); expect(removed.body).toBeUndefined(); expect(api("GET", "/users").body).toEqual([{ id: 2, name: "Боря" }]); expect(api("DELETE", "/users/1").status).toBe(404);',
        },
        {
          name: "Идентификаторы не переиспользуются после удаления",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Аня" }); api("DELETE", "/users/1"); expect(api("POST", "/users", { name: "Боря" }).body.id).toBe(2);',
        },
        {
          name: "Лишние методы отвергаются маршрутизатором",
          code: 'const api = createUsersApi(); expect(api("PUT", "/users").status).toBe(405); expect(api("GET", "/groups").status).toBe(404);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что означает принцип REST «ресурсы — это существительные»?",
      options: [
        "В адресе называют объект (`/users/42`), а действие выражается методом HTTP",
        "В адресе пишут глагол: `/getUser`",
        "Адреса должны содержать только цифры",
        "Методы HTTP не используются",
      ],
      correct: 0,
      explanation:
        "Вместо `/getUser?id=42` и `/deleteUser?id=42` в REST пишут `GET /users/42` и `DELETE /users/42`: объект в адресе, действие — в методе.",
    },
    {
      prompt: "Какой запрос создаёт нового пользователя в REST API?",
      options: ["`POST /users`", "`GET /users/new`", "`PUT /users/create`", "`DELETE /users`"],
      correct: 0,
      explanation:
        "Создание — `POST` на коллекцию (`/users`). Сервер сам назначает идентификатор и возвращает `201 Created` с новой записью.",
    },
    {
      prompt:
        "Какой код ответа подходит после успешного удаления ресурса, если тело ответа не нужно?",
      options: ["204 No Content", "201 Created", "404 Not Found", "301 Moved Permanently"],
      correct: 0,
      explanation:
        "«Успешно, но возвращать нечего» — это 204. А 404 нужен, если удалять было нечего.",
    },
    {
      prompt: "Что означает код 405 Method Not Allowed?",
      options: [
        "Такой адрес есть, но с этим методом к нему обращаться нельзя",
        "Адреса не существует",
        "Сервер упал",
        "Нужно войти в систему",
      ],
      correct: 0,
      explanation:
        "Если по адресу `/users/1` разрешены `GET` и `DELETE`, то `POST` получит 405. Отличие от 404: адрес известен.",
    },
    {
      prompt:
        "Как лучше передавать в API фильтры и номер страницы, например «только активные, страница 2»?",
      options: [
        "В параметрах запроса: `GET /users?active=true&page=2`",
        "В теле запроса `GET`",
        "В названии метода",
        "В отдельном заголовке на каждый фильтр",
      ],
      correct: 0,
      explanation:
        "Параметры запроса (query) — стандартное место для фильтров, сортировки и постраничного вывода: адрес остаётся понятным, а ссылку можно сохранить.",
    },
  ],
};
