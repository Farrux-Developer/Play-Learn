import type { Lesson } from "@/content/schema";

const fnv = `function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const symbol of text) {
    hash ^= symbol.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}
`;

const passwordCode = `function hashPassword(password, salt) {
  return fnv1a(salt + ":" + password);
}

function verifyPassword(password, salt, hash) {
  return hashPassword(password, salt) === hash;
}
`;

const tokenHelpers = `const encode = (value) => btoa(JSON.stringify(value));
const decode = (text) => JSON.parse(atob(text));
`;

export const auth: Lesson = {
  id: "backend-auth",
  slug: "auth",
  title: "Аутентификация и авторизация",
  summary: "Как сервер узнаёт, кто вы, как хранит пароли и что вам позволено делать.",
  minutes: 60,
  tasks: [
    {
      id: "backend-auth-1",
      type: "code",
      language: "javascript",
      title: "Хеш-функция",
      prompt: `**Хеш-функция** превращает любой текст в короткую «отпечаток»-строку: одинаковый текст всегда даёт одинаковый отпечаток,
а восстановить текст по отпечатку нельзя. Напишите учебную функцию \`fnv1a(text)\` (алгоритм FNV-1a, 32 бита):
1. \`hash = 0x811c9dc5\` (число-старт);
2. для каждого символа текста: \`hash ^= код символа\`, затем \`hash = Math.imul(hash, 0x01000193)\`;
3. верните \`(hash >>> 0).toString(16).padStart(8, "0")\` — восемь шестнадцатеричных цифр.

**Это учебный пример, а не защита!** В настоящих системах применяют специальные медленные алгоритмы (bcrypt, scrypt, Argon2).`,
      hints: [
        "Код символа даёт `symbol.codePointAt(0)`. Перебирайте символы циклом `for (const symbol of text)`.",
        "`^=` — побитовое «исключающее ИЛИ» с присваиванием, `Math.imul` — умножение 32-битных целых.",
        "`>>> 0` превращает результат в положительное 32-битное число, а `.toString(16)` — в запись по основанию 16.",
      ],
      starter: "function fnv1a(text) {\n  // Верните строку из восьми шестнадцатеричных цифр\n}\n",
      solution: fnv,
      tests: [
        {
          name: "Хеш пустой строки равен стартовому значению",
          code: 'expect(fnv1a("")).toBe("811c9dc5");',
        },
        { name: "Хеш буквы «a»", code: 'expect(fnv1a("a")).toBe("e40c292c");' },
        { name: "Хеш слова «foobar»", code: 'expect(fnv1a("foobar")).toBe("bf9cf968");' },
        {
          name: "Любое изменение текста меняет отпечаток",
          code: 'expect(fnv1a("пароль1")).not.toBe(fnv1a("пароль2")); expect(fnv1a("пароль1")).toBe(fnv1a("пароль1"));',
        },
      ],
    },
    {
      id: "backend-auth-2",
      type: "code",
      language: "javascript",
      title: "Пароль с солью",
      prompt: `Пароли хранят не как есть, а в виде хеша. Но если у двух людей одинаковый пароль, хеши совпадут, а злоумышленник
заранее посчитает хеши популярных паролей. Поэтому к паролю добавляют случайную строку — **соль**, у каждого пользователя свою.
Функция \`fnv1a\` уже есть. Напишите:
- \`hashPassword(password, salt)\` — хеш строки \`salt + ":" + password\`;
- \`verifyPassword(password, salt, hash)\` — \`true\`, если хеш введённого пароля с этой солью совпадает с сохранённым.`,
      hints: [
        '`hashPassword` — всего одна строка: `return fnv1a(salt + ":" + password);`.',
        "`verifyPassword` считает хеш введённого пароля и сравнивает его с сохранённым через `===`.",
      ],
      starter: `${fnv}
function hashPassword(password, salt) {
  // Верните хеш
}

function verifyPassword(password, salt, hash) {
  // Верните true или false
}
`,
      solution: `${fnv}
${passwordCode}`,
      tests: [
        {
          name: "Одинаковый пароль с одинаковой солью даёт одинаковый хеш",
          code: 'expect(hashPassword("secret", "s1")).toBe(hashPassword("secret", "s1"));',
        },
        {
          name: "Другая соль — другой хеш при том же пароле",
          code: 'expect(hashPassword("secret", "s1")).not.toBe(hashPassword("secret", "s2"));',
        },
        {
          name: "Хеш не содержит пароля",
          code: 'expect(hashPassword("secret", "s1")).not.toContain("secret");',
        },
        {
          name: "Верный пароль принимается, неверный — отвергается",
          code: 'const hash = hashPassword("Т0лькоЯ", "ab12"); expect(verifyPassword("Т0лькоЯ", "ab12", hash)).toBe(true); expect(verifyPassword("т0лькоя", "ab12", hash)).toBe(false);',
        },
      ],
    },
    {
      id: "backend-auth-3",
      type: "code",
      language: "javascript",
      title: "Подписанный токен",
      prompt: `После входа сервер выдаёт **токен**, предъявляя который клиент подтверждает, кто он. Токен состоит из двух частей через точку:
«данные.подпись». Данные — это \`payload\`, превращённый в текст функцией \`encode\`. Подпись — \`fnv1a(данные + secret)\`: знать секрет
может только сервер, поэтому подделать подпись нельзя. Функции \`fnv1a\`, \`encode\` и \`decode\` уже есть. Напишите:
- \`createToken(payload, secret)\` — вернуть строку «данные.подпись»;
- \`verifyToken(token, secret, now)\` — вернуть \`payload\`, если токен настоящий, и \`null\` в остальных случаях: подпись не совпала,
токен повреждён (разбор может выбросить ошибку) или он **просрочен** — у \`payload\` есть поле \`exp\` (секунды) и \`exp <= now\`.`,
      hints: [
        'Для разбора используйте `token.split(".")`: должно получиться ровно две части.',
        "Подпись пересчитайте от полученных данных с вашим секретом и сравните с присланной.",
        "`decode` может выбросить ошибку на мусоре: оберните её в `try … catch` и верните `null`.",
        "Срок: `if (payload.exp !== undefined && payload.exp <= now) return null;`.",
      ],
      starter: `${fnv}
${tokenHelpers}
function createToken(payload, secret) {
  // Верните "данные.подпись"
}

function verifyToken(token, secret, now) {
  // Верните payload или null
}
`,
      solution: `${fnv}
${tokenHelpers}
function createToken(payload, secret) {
  const data = encode(payload);

  return data + "." + fnv1a(data + secret);
}

function verifyToken(token, secret, now) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, signature] = parts;
  if (fnv1a(data + secret) !== signature) return null;

  let payload;
  try {
    payload = decode(data);
  } catch {
    return null;
  }
  if (payload.exp !== undefined && payload.exp <= now) return null;

  return payload;
}
`,
      tests: [
        {
          name: "Настоящий токен возвращает данные",
          code: 'const token = createToken({ userId: 7, role: "member" }, "секрет"); expect(verifyToken(token, "секрет", 1000)).toEqual({ userId: 7, role: "member" });',
        },
        {
          name: "Подделанные данные отвергаются",
          code: 'const token = createToken({ userId: 7, role: "member" }, "секрет"); const signature = token.split(".")[1]; const forged = encode({ userId: 7, role: "admin" }) + "." + signature; expect(verifyToken(forged, "секрет", 1000)).toBeNull();',
        },
        {
          name: "Чужой секрет не подходит",
          code: 'const token = createToken({ userId: 7 }, "секрет"); expect(verifyToken(token, "другой", 1000)).toBeNull();',
        },
        {
          name: "Просроченный токен отвергается, действующий принимается",
          code: 'const token = createToken({ userId: 7, exp: 2000 }, "k"); expect(verifyToken(token, "k", 1999)).toEqual({ userId: 7, exp: 2000 }); expect(verifyToken(token, "k", 2000)).toBeNull(); expect(verifyToken(token, "k", 5000)).toBeNull();',
        },
        {
          name: "Мусор вместо токена не вызывает ошибку",
          code: 'expect(verifyToken("мусор", "k", 1)).toBeNull(); expect(verifyToken("a.b.c", "k", 1)).toBeNull(); expect(verifyToken("%%%." + fnv1a("%%%k"), "k", 1)).toBeNull();',
        },
      ],
    },
    {
      id: "backend-auth-4",
      type: "code",
      language: "javascript",
      title: "Права доступа",
      prompt: `**Авторизация** решает, что **разрешено** уже известному человеку. Напишите \`canAccess(user, action, post)\`:
\`user\` — \`null\` (гость) или \`{ id, role }\`; \`action\` — \`"read"\`, \`"edit"\` или \`"delete"\`; \`post\` — \`{ authorId, published }\`.
Правила:
- **гость** может только читать **опубликованные** записи;
- **admin** может всё;
- **editor** может читать и править любые записи, но удалять — только свои;
- **member** может читать опубликованные записи и свои любые, а править и удалять — только свои.

Возвращайте \`true\` или \`false\`.`,
      hints: [
        "Сначала разберите гостя (`user === null`), затем `admin`.",
        "Удобно завести `const isOwner = post.authorId === user.id;` и `const canRead = post.published || isOwner;`.",
        'Для остальных ролей — `if (user.role === "editor") { … }`, а в конце — правила для `member`.',
      ],
      starter: "function canAccess(user, action, post) {\n  // Верните true или false\n}\n",
      solution: `function canAccess(user, action, post) {
  if (user === null) return action === "read" && post.published;
  if (user.role === "admin") return true;

  const isOwner = post.authorId === user.id;
  if (user.role === "editor") {
    return action === "read" || action === "edit" || isOwner;
  }

  // member
  if (action === "read") return post.published || isOwner;

  return isOwner;
}
`,
      tests: [
        {
          name: "Гость читает только опубликованное",
          code: 'expect(canAccess(null, "read", { authorId: 1, published: true })).toBe(true); expect(canAccess(null, "read", { authorId: 1, published: false })).toBe(false); expect(canAccess(null, "edit", { authorId: 1, published: true })).toBe(false);',
        },
        {
          name: "Участник управляет только своими записями",
          code: 'const me = { id: 2, role: "member" }; const mine = { authorId: 2, published: false }; const other = { authorId: 3, published: true }; expect(canAccess(me, "edit", mine)).toBe(true); expect(canAccess(me, "delete", mine)).toBe(true); expect(canAccess(me, "edit", other)).toBe(false); expect(canAccess(me, "delete", other)).toBe(false);',
        },
        {
          name: "Участник читает чужое только опубликованное, а своё — любое",
          code: 'const me = { id: 2, role: "member" }; expect(canAccess(me, "read", { authorId: 3, published: true })).toBe(true); expect(canAccess(me, "read", { authorId: 3, published: false })).toBe(false); expect(canAccess(me, "read", { authorId: 2, published: false })).toBe(true);',
        },
        {
          name: "Редактор правит всё, но удаляет только своё",
          code: 'const editor = { id: 5, role: "editor" }; const other = { authorId: 3, published: false }; expect(canAccess(editor, "read", other)).toBe(true); expect(canAccess(editor, "edit", other)).toBe(true); expect(canAccess(editor, "delete", other)).toBe(false); expect(canAccess(editor, "delete", { authorId: 5, published: true })).toBe(true);',
        },
        {
          name: "Администратору можно всё",
          code: 'const admin = { id: 1, role: "admin" }; const post = { authorId: 9, published: false }; for (const action of ["read", "edit", "delete"]) { expect(canAccess(admin, action, post), action).toBe(true); }',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Чем аутентификация отличается от авторизации?",
      options: [
        "Аутентификация выясняет, кто вы, авторизация — что вам разрешено",
        "Это одно и то же",
        "Аутентификация проверяет права, авторизация — личность",
        "Аутентификация — для людей, авторизация — для программ",
      ],
      correct: 0,
      explanation:
        "Паспорт на входе — аутентификация («вы тот, за кого себя выдаёте»), пропуск в конкретный кабинет — авторизация («сюда вам можно»).",
    },
    {
      prompt: "Как нельзя хранить пароли пользователей?",
      options: [
        "В открытом виде в базе данных",
        "В виде хеша с солью",
        "Вообще не хранить, а доверить вход проверенному сервису",
        "В виде результата медленного алгоритма вроде Argon2",
      ],
      correct: 0,
      explanation:
        "Если базу украдут (а такое случается), открытые пароли достанутся злоумышленнику, и многие люди используют их и на других сайтах. Хранят только хеш с солью.",
    },
    {
      prompt: "Для чего нужна «соль» при хешировании пароля?",
      options: [
        "Чтобы одинаковые пароли давали разные хеши и нельзя было использовать заранее посчитанные таблицы",
        "Чтобы пароль стал короче",
        "Чтобы хеш можно было превратить обратно в пароль",
        "Чтобы пароли не нужно было проверять",
      ],
      correct: 0,
      explanation:
        "У каждого пользователя своя случайная соль: два человека с паролем «qwerty» получат разные хеши, и массовый подбор по готовым таблицам перестанет работать.",
    },
    {
      prompt: "Что защищает подпись токена (как у JWT)?",
      options: [
        "Данные от незаметной подмены, но не от прочтения: содержимое обычно открыто",
        "Данные от прочтения: токен зашифрован",
        "Сервер от перегрузки",
        "Пароль от кражи",
      ],
      correct: 0,
      explanation:
        "Подпись показывает, что токен выдал сервер и он не изменялся. Но данные внутри закодированы, а не зашифрованы, поэтому секретов (паролей) в токен класть нельзя.",
    },
    {
      prompt:
        "Пользователь вошёл, но пытается открыть страницу администратора. Какой ответ верный?",
      options: [
        "403 Forbidden: он известен, но прав у него нет",
        "401 Unauthorized: он не вошёл",
        "200 OK и пустая страница",
        "500 Internal Server Error",
      ],
      correct: 0,
      explanation: "401 означает «вы не представились», а 403 — «вы известны, но это вам нельзя».",
    },
  ],
};
