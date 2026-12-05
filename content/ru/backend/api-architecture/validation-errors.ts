import type { Lesson } from "@/content/schema";

const validationError = `class ValidationError extends Error {
  constructor(errors) {
    super("Validation failed");
    this.errors = errors;
  }
}
`;

export const validationErrors: Lesson = {
  id: "backend-validation-errors",
  slug: "validation-errors",
  title: "Проверка данных, ошибки и middleware",
  summary:
    "Почему серверу нельзя верить входным данным, как их проверять и как строить обработку запроса из цепочки звеньев.",
  minutes: 55,
  tasks: [
    {
      id: "backend-validation-errors-1",
      type: "code",
      language: "javascript",
      title: "Проверка регистрации",
      prompt: `Напишите \`validateUser(data)\`: она проверяет данные регистрации и возвращает **массив ошибок**. Ошибка — объект
\`{ field, message }\`, где \`field\` — название поля, а \`message\` — понятное человеку объяснение (текст придумайте сами).
Для верных данных вернуть нужно пустой массив. Правила:
- \`name\` — строка, в которой после удаления пробелов по краям **не меньше двух символов**;
- \`email\` — строка вида «что-то@что-то.что-то» без пробелов (подойдёт регулярное выражение \`/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/\`);
- \`age\` — необязательное поле: если оно **есть** (не \`undefined\`), оно должно быть целым числом от 0 до 120.

Ошибки идут в порядке полей: \`name\`, \`email\`, \`age\`.`,
      hints: [
        'Начните с `const errors = [];` и для каждого поля добавляйте объект: `errors.push({ field: "name", message: "…" })`.',
        'Тип проверяют оператором `typeof`: `typeof data.name === "string"`. Для целых — `Number.isInteger(data.age)`.',
        "Не забудьте, что `data` может прийти пустым объектом `{}`: тогда `name` и `email` — `undefined`.",
      ],
      starter: "function validateUser(data) {\n  // Верните массив ошибок { field, message }\n}\n",
      solution: `function validateUser(data) {
  const errors = [];

  if (typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push({ field: "name", message: "Имя должно содержать минимум 2 символа" });
  }
  if (typeof data.email !== "string" || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(data.email)) {
    errors.push({ field: "email", message: "Некорректный адрес почты" });
  }
  if (data.age !== undefined && !(Number.isInteger(data.age) && data.age >= 0 && data.age <= 120)) {
    errors.push({ field: "age", message: "Возраст — целое число от 0 до 120" });
  }

  return errors;
}
`,
      tests: [
        {
          name: "Верные данные — ошибок нет",
          code: 'expect(validateUser({ name: "Аня", email: "anna@example.com", age: 30 })).toEqual([]);',
        },
        {
          name: "Возраст необязателен",
          code: 'expect(validateUser({ name: "Аня", email: "anna@example.com" })).toEqual([]);',
        },
        {
          name: "Пустой объект: ошибки имени и почты",
          code: "expect(validateUser({}).map((error) => error.field)).toEqual(['name', 'email']);",
        },
        {
          name: "Слишком короткое имя из пробелов",
          code: 'expect(validateUser({ name: "  а ", email: "a@b.cc" }).map((e) => e.field)).toEqual(["name"]);',
        },
        {
          name: "Плохая почта",
          code: 'expect(validateUser({ name: "Аня", email: "anna@example" }).map((e) => e.field)).toEqual(["email"]); expect(validateUser({ name: "Аня", email: "a b@c.dd" }).map((e) => e.field)).toEqual(["email"]);',
        },
        {
          name: "Плохой возраст: дробный, отрицательный, строка, слишком большой",
          code: 'for (const age of [3.5, -1, "30", 121, null]) { expect(validateUser({ name: "Аня", email: "a@b.cc", age }).map((e) => e.field), String(age)).toEqual(["age"]); }',
        },
        {
          name: "У каждой ошибки есть понятное сообщение",
          code: 'for (const error of validateUser({})) { expect(typeof error.message).toBe("string"); expect(error.message.length).toBeGreaterThan(5); }',
        },
      ],
    },
    {
      id: "backend-validation-errors-2",
      type: "code",
      language: "javascript",
      title: "Цепочка middleware",
      prompt: `Обработку запроса на сервере собирают из звеньев — **middleware** (промежуточных обработчиков). Каждое звено — функция
\`(ctx, next)\`: она что-то делает с контекстом запроса \`ctx\`, а затем вызывает \`next()\`, чтобы передать управление следующему звену.
После возврата из \`next()\` можно выполнить действия «на обратном пути».

Напишите \`runMiddleware(middlewares, ctx)\`: она запускает звенья по очереди, передавая каждому \`ctx\` и свою \`next\`,
и возвращает промис (\`async\`-функцию). Звенья могут быть асинхронными: \`await next()\` должен дожидаться всей остальной цепочки.
Если звено не вызвало \`next\`, дальше цепочка не идёт.`,
      hints: [
        "Заведите внутреннюю функцию `dispatch(index)`: если звеньев больше нет — выйти, иначе вызвать `middlewares[index](ctx, () => dispatch(index + 1))`.",
        "Результат вызова звена нужно дождаться: `await middlewares[index](ctx, …)`.",
        "Запускайте цепочку командой `return dispatch(0);`.",
      ],
      starter: "async function runMiddleware(middlewares, ctx) {\n  // Ваш код\n}\n",
      solution: `async function runMiddleware(middlewares, ctx) {
  async function dispatch(index) {
    if (index >= middlewares.length) return;
    await middlewares[index](ctx, () => dispatch(index + 1));
  }

  return dispatch(0);
}
`,
      tests: [
        {
          name: "Звенья идут «луковицей»: вход, вход, выход, выход",
          code: 'const log = []; await runMiddleware([async (ctx, next) => { log.push("1 до"); await next(); log.push("1 после"); }, async (ctx, next) => { log.push("2 до"); await next(); log.push("2 после"); }, async () => { log.push("обработчик"); }], {}); expect(log).toEqual(["1 до", "2 до", "обработчик", "2 после", "1 после"]);',
        },
        {
          name: "Звенья делятся данными через контекст",
          code: 'const ctx = {}; await runMiddleware([(ctx, next) => { ctx.user = "Аня"; return next(); }, (ctx) => { ctx.greeting = "Привет, " + ctx.user; }], ctx); expect(ctx.greeting).toBe("Привет, Аня");',
        },
        {
          name: "Звено может остановить цепочку, не вызвав next",
          code: 'const log = []; await runMiddleware([() => { log.push("проверка не пройдена"); }, () => { log.push("до сюда не дойдёт"); }], {}); expect(log).toEqual(["проверка не пройдена"]);',
        },
        {
          name: "Асинхронные звенья дожидаются друг друга",
          code: 'const log = []; await runMiddleware([async (ctx, next) => { await wait(5); log.push("медленное"); await next(); }, async () => { log.push("быстрое"); }], {}); expect(log).toEqual(["медленное", "быстрое"]);',
        },
        { name: "Пустая цепочка не падает", code: "await runMiddleware([], {});" },
      ],
    },
    {
      id: "backend-validation-errors-3",
      type: "code",
      language: "javascript",
      title: "Ошибки наружу — без лишних секретов",
      prompt: `Класс \`ValidationError\` (хранит массив \`errors\`) уже есть. Напишите \`safeHandler(handler)\`: она оборачивает
обработчик запроса и возвращает новую \`async\`-функцию \`(request) => ответ\`:
- если обработчик вернул ответ — вернуть его как есть;
- если он выбросил \`ValidationError\` — вернуть \`{ status: 400, body: { errors: error.errors } }\`;
- если выбросил **любую другую** ошибку — вернуть \`{ status: 500, body: { error: "Internal Server Error" } }\`.
Подробности внутренней ошибки (текст, пароли, пути) клиенту показывать нельзя: пусть они остаются в журнале сервера.`,
      hints: [
        "Оберните вызов в `try … catch`: `return await handler(request);` внутри `try`.",
        "Тип ошибки проверяют через `error instanceof ValidationError`.",
        "Для остальных ошибок можно вызвать `console.error(error)` — это «запись в журнал» для разработчика.",
      ],
      starter: `${validationError}
function safeHandler(handler) {
  // Верните async-функцию (request) => ответ
}
`,
      solution: `${validationError}
function safeHandler(handler) {
  return async (request) => {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof ValidationError) {
        return { status: 400, body: { errors: error.errors } };
      }
      console.error(error);

      return { status: 500, body: { error: "Internal Server Error" } };
    }
  };
}
`,
      tests: [
        {
          name: "Нормальный ответ проходит как есть",
          code: "const handler = safeHandler(async () => ({ status: 200, body: { ok: true } })); expect(await handler({})).toEqual({ status: 200, body: { ok: true } });",
        },
        {
          name: "Ошибка проверки превращается в 400 со списком",
          code: 'const errors = [{ field: "email", message: "Некорректный адрес" }]; const handler = safeHandler(async () => { throw new ValidationError(errors); }); expect(await handler({})).toEqual({ status: 400, body: { errors } });',
        },
        {
          name: "Внутренняя ошибка — 500 без подробностей",
          code: 'const handler = safeHandler(async () => { throw new Error("пароль базы: qwerty123"); }); const response = await handler({}); expect(response.status).toBe(500); expect(JSON.stringify(response.body)).not.toContain("qwerty123"); expect(response.body).toEqual({ error: "Internal Server Error" });',
        },
        {
          name: "Работает и с обычными (не async) обработчиками",
          code: "const handler = safeHandler(() => ({ status: 204 })); expect(await handler({})).toEqual({ status: 204 });",
        },
        {
          name: "Запрос передаётся обработчику",
          code: "const handler = safeHandler(async (request) => ({ status: 200, body: request.id })); expect((await handler({ id: 7 })).body).toBe(7);",
        },
      ],
    },
    {
      id: "backend-validation-errors-4",
      type: "choice",
      title: "Какой код вернуть",
      prompt:
        "Пользователь вошёл в систему, но пытается удалить чужую запись, на которую у него нет прав. Какой код состояния ответа подходит?",
      options: ["200 OK", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
      correct: [2],
      explanation:
        "Сервер знает, кто вы (значит, не 401), и ресурс существует, но действие вам запрещено — это 403. Иногда, чтобы не раскрывать существование чужих записей, сервер сознательно отвечает 404, но «по учебнику» подходит 403.",
    },
  ],
  quiz: [
    {
      prompt:
        "Почему данные нужно проверять на сервере, даже если форма на сайте уже проверила их?",
      options: [
        "Проверку в браузере можно обойти: злоумышленник отправит запрос напрямую, минуя вашу форму",
        "Серверы не доверяют браузерам из-за их скорости",
        "Браузеры не умеют проверять данные",
        "Это формальное требование без причины",
      ],
      correct: 0,
      explanation:
        "Проверка в браузере нужна ради удобства человека. Защитой она не является: запрос можно собрать любой программой. Настоящую проверку делает сервер.",
    },
    {
      prompt: "Что означает код 400 Bad Request?",
      options: [
        "Запрос составлен неверно: например, данные не прошли проверку",
        "Сервер сломался",
        "Нужно войти в систему",
        "Ресурс перемещён",
      ],
      correct: 0,
      explanation:
        "Это ошибка клиента: повторять тот же запрос бессмысленно, нужно исправить данные. В ответ полезно добавить, что именно не так.",
    },
    {
      prompt:
        'Что опасно в этом коде?\n```\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'")\n```',
      options: [
        "Строка почты вставляется в запрос напрямую: это SQL-инъекция",
        "Запрос слишком длинный",
        "Столбец `email` не существует",
        "Ничего опасного нет",
      ],
      correct: 0,
      explanation:
        "Если email окажется `x' OR '1'='1`, условие станет всегда истинным. Значения нужно передавать **параметрами запроса** (`WHERE email = ?`), чтобы база никогда не принимала их за команды.",
    },
    {
      prompt: "Что делает middleware в цепочке обработки запроса?",
      options: [
        "Выполняет общее действие (журнал, проверка входа, разбор тела) и передаёт управление дальше вызовом `next()`",
        "Хранит данные пользователей",
        "Рисует интерфейс",
        "Заменяет базу данных",
      ],
      correct: 0,
      explanation:
        "Общие шаги (журналирование, авторизация, замер времени) выносят в отдельные звенья, и каждый обработчик не повторяет их.",
    },
    {
      prompt: "Что нужно отдать клиенту при непредвиденной внутренней ошибке сервера?",
      options: [
        "Код 500 и общее сообщение, а подробности записать в журнал сервера",
        "Полный текст ошибки и путь к файлу",
        "Пароль от базы, чтобы клиент разобрался",
        "Ничего: сервер должен перезагрузиться",
      ],
      correct: 0,
      explanation:
        "Внутренние детали (текст ошибки, структуры таблиц, пути) подсказывают злоумышленнику, как устроена система. Клиенту — коротко, разработчику — подробно, в журнал.",
    },
  ],
};
