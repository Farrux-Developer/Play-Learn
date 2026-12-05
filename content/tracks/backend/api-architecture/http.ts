import type { Lesson } from "@/content/schema";

const statusCode = `const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

const families = {
  1: "Informational",
  2: "Success",
  3: "Redirection",
  4: "Client Error",
  5: "Server Error",
};

function describeStatus(code) {
  const text = reasons[code] ?? families[Math.floor(code / 100)] ?? "Unknown";

  return \`\${code} \${text}\`;
}
`;

export const http: Lesson = {
  id: "backend-http",
  slug: "http",
  title: "HTTP: как общаются клиент и сервер",
  summary: "Из чего состоят запрос и ответ, что значат методы и коды состояния.",
  minutes: 50,
  tasks: [
    {
      id: "backend-http-1",
      type: "code",
      language: "javascript",
      title: "Разбор строки запроса",
      prompt: `Первая строка любого HTTP-запроса выглядит так: \`GET /users/42?active=true&page=2 HTTP/1.1\`. В ней метод, адрес
(с параметрами после «?») и версия протокола. Напишите \`parseRequestLine(line)\`, которая возвращает объект
\`{ method, path, query, version }\`: \`path\` — адрес без параметров, \`query\` — объект параметров (значения — строки),
\`version\` — например \`"HTTP/1.1"\`. Без параметров \`query\` — пустой объект.`,
      hints: [
        'Разбейте строку по пробелам: `const [method, target, version] = line.split(" ");`.',
        'Разобрать адрес с параметрами умеет `new URL(target, "http://localhost")`: у него есть `pathname` и `searchParams`.',
        "Параметры в объект превращает `Object.fromEntries(url.searchParams)`.",
      ],
      starter:
        "function parseRequestLine(line) {\n  // Верните { method, path, query, version }\n}\n",
      solution: `function parseRequestLine(line) {
  const [method, target, version] = line.split(" ");
  const url = new URL(target, "http://localhost");

  return { method, path: url.pathname, query: Object.fromEntries(url.searchParams), version };
}
`,
      tests: [
        {
          name: "Запрос с параметрами",
          code: 'expect(parseRequestLine("GET /users/42?active=true&page=2 HTTP/1.1")).toEqual({ method: "GET", path: "/users/42", query: { active: "true", page: "2" }, version: "HTTP/1.1" });',
        },
        {
          name: "Запрос без параметров",
          code: 'expect(parseRequestLine("POST /users HTTP/1.1")).toEqual({ method: "POST", path: "/users", query: {}, version: "HTTP/1.1" });',
        },
        {
          name: "Русские слова в параметрах декодируются",
          code: 'expect(parseRequestLine("GET /search?q=%D1%87%D0%B0%D0%B9 HTTP/1.1").query).toEqual({ q: "чай" });',
        },
      ],
    },
    {
      id: "backend-http-2",
      type: "code",
      language: "javascript",
      title: "Расшифровка кода состояния",
      prompt: `Каждый ответ сервера начинается с трёхзначного **кода состояния**. Первая цифра задаёт семейство: 1xx — информационные,
2xx — успех, 3xx — перенаправление, 4xx — ошибка клиента, 5xx — ошибка сервера. Напишите \`describeStatus(code)\`, которая
возвращает строку вида «404 Not Found»:
- для известных кодов из таблицы \`reasons\` (она уже есть) — их официальное название;
- для остальных — название семейства из таблицы \`families\` (например, \`"418 Client Error"\`);
- если и семейства нет — слово \`Unknown\`.`,
      hints: [
        "Название по коду: `reasons[code]`. Если его нет, вернётся `undefined`, и сработает оператор `??`.",
        "Семейство: `families[Math.floor(code / 100)]` — например, для 418 это `families[4]`.",
      ],
      starter: `const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

const families = {
  1: "Informational",
  2: "Success",
  3: "Redirection",
  4: "Client Error",
  5: "Server Error",
};

function describeStatus(code) {
  // Верните строку вроде "404 Not Found"
}
`,
      solution: statusCode,
      tests: [
        {
          name: "Известные коды",
          code: 'expect(describeStatus(200)).toBe("200 OK"); expect(describeStatus(404)).toBe("404 Not Found"); expect(describeStatus(500)).toBe("500 Internal Server Error");',
        },
        {
          name: "Неизвестный код получает название семейства",
          code: 'expect(describeStatus(418)).toBe("418 Client Error"); expect(describeStatus(302)).toBe("302 Redirection"); expect(describeStatus(599)).toBe("599 Server Error");',
        },
        {
          name: "Совсем неизвестный код",
          code: 'expect(describeStatus(999)).toBe("999 Unknown");',
        },
      ],
    },
    {
      id: "backend-http-3",
      type: "code",
      language: "javascript",
      title: "Собираем HTTP-ответ",
      prompt: `Функция \`describeStatus\` уже написана. Напишите \`buildResponse(status, body)\`: она собирает текст HTTP-ответа.
Строки разделяются символами «\\r\\n»:
1. \`HTTP/1.1 \` и результат \`describeStatus(status)\`;
2. если есть тело: \`Content-Type: application/json; charset=utf-8\`;
3. \`Content-Length: N\` — длина тела **в байтах** (по-русски одна буква занимает два байта; число байтов даёт
\`new TextEncoder().encode(текст).length\`);
4. пустая строка;
5. тело — \`JSON.stringify(body)\`.

Если \`body\` не передали (\`undefined\`), заголовка \`Content-Type\` нет, \`Content-Length\` равен 0, а тело пусто.`,
      hints: [
        'Соберите строки в массив и соедините: `lines.join("\\r\\n")`.',
        'Тело: `const text = body === undefined ? "" : JSON.stringify(body);`.',
        'Пустая строка между заголовками и телом — это просто пустой элемент массива `""`.',
      ],
      starter: `${statusCode.split("\nfunction buildResponse")[0]}
function buildResponse(status, body) {
  // Верните текст ответа
}
`,
      solution: `${statusCode}
function buildResponse(status, body) {
  const text = body === undefined ? "" : JSON.stringify(body);
  const lines = [\`HTTP/1.1 \${describeStatus(status)}\`];
  if (body !== undefined) lines.push("Content-Type: application/json; charset=utf-8");
  lines.push(\`Content-Length: \${new TextEncoder().encode(text).length}\`, "", text);

  return lines.join("\\r\\n");
}
`,
      tests: [
        {
          name: "Ответ с JSON-телом",
          code: 'expect(buildResponse(200, { ok: true })).toBe("HTTP/1.1 200 OK\\r\\nContent-Type: application/json; charset=utf-8\\r\\nContent-Length: 11\\r\\n\\r\\n{\\"ok\\":true}");',
        },
        {
          name: "Длина считается в байтах, а не в буквах",
          code: 'expect(buildResponse(201, { a: "я" })).toContain("Content-Length: 10\\r\\n");',
        },
        {
          name: "Ответ без тела",
          code: 'expect(buildResponse(204)).toBe("HTTP/1.1 204 No Content\\r\\nContent-Length: 0\\r\\n\\r\\n");',
        },
      ],
    },
    {
      id: "backend-http-4",
      type: "choice",
      title: "Безопасные повторы",
      prompt:
        "Метод называется **идемпотентным**, если его повтор (например, после обрыва связи) даёт тот же результат, что и одно выполнение. Выберите все идемпотентные методы.",
      options: [
        "GET — прочитать",
        "POST — создать новую запись",
        "PUT — заменить запись целиком",
        "DELETE — удалить запись",
      ],
      correct: [0, 2, 3],
      explanation:
        "Прочитать или заменить запись можно сколько угодно раз — результат один. Удалить уже удалённое — тоже ничего нового. А повторный POST создаст вторую запись: поэтому оплату, например, защищают отдельными ключами идемпотентности.",
    },
  ],
  quiz: [
    {
      prompt: "Из чего состоит HTTP-запрос?",
      options: [
        "Из метода и адреса, заголовков и (необязательно) тела",
        "Только из адреса",
        "Из картинки и текста",
        "Из логина и пароля",
      ],
      correct: 0,
      explanation:
        "Метод говорит, что сделать, адрес — с чем, заголовки передают служебные сведения (тип данных, авторизацию), а тело несёт данные, например форму или JSON.",
    },
    {
      prompt: "Какой метод по смыслу подходит для создания новой записи?",
      options: ["GET", "POST", "DELETE", "HEAD"],
      correct: 1,
      explanation:
        "`POST` отправляет данные, из которых сервер создаёт новый ресурс. `GET` только читает и не должен ничего менять.",
    },
    {
      prompt: "Что означает код состояния 404?",
      options: [
        "Запрошенный ресурс не найден",
        "Запрос выполнен успешно",
        "На сервере произошла внутренняя ошибка",
        "Нужно войти в систему",
      ],
      correct: 0,
      explanation:
        "4xx — ошибки клиента: он обратился не туда или неправильно. 404 — «по этому адресу ничего нет».",
    },
    {
      prompt: "Чем отличаются коды 401 и 403?",
      options: [
        "401 — клиент не представился (не вошёл), 403 — клиент известен, но прав у него нет",
        "Это одно и то же",
        "401 — ошибка сервера, 403 — ошибка клиента",
        "403 — клиент не вошёл, 401 — прав нет",
      ],
      correct: 0,
      explanation:
        "Название «Unauthorized» (401) историческое: по сути означает «не аутентифицирован». А «Forbidden» (403) — «вы известны, но вам нельзя».",
    },
    {
      prompt: "Чем HTTPS отличается от HTTP?",
      options: [
        "Данные между клиентом и сервером шифруются, а сервер подтверждает свою подлинность сертификатом",
        "HTTPS работает быстрее",
        "HTTPS не использует заголовки",
        "HTTPS можно использовать только для картинок",
      ],
      correct: 0,
      explanation:
        "Буква S — secure. Без шифрования пароли и данные могут перехватить в сети, поэтому современные сайты работают только по HTTPS.",
    },
  ],
};
