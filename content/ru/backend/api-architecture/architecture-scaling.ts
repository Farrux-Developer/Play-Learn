import type { Lesson } from "@/content/schema";

export const architectureScaling: Lesson = {
  id: "backend-architecture-scaling",
  slug: "architecture-scaling",
  title: "Архитектура: слои, кеш и защита от перегрузки",
  summary:
    "Как устроить серверное приложение, чтобы оно было понятным, быстрым и выдерживало нагрузку.",
  minutes: 60,
  tasks: [
    {
      id: "backend-architecture-scaling-1",
      type: "code",
      language: "javascript",
      title: "Кеш с вытеснением старого",
      prompt: `Часто запрашиваемые данные удобно держать в быстрой памяти — **кеше**. Но память ограничена, поэтому когда кеш заполнен, нужно
убрать что-то старое. Популярное правило — **LRU** (*least recently used*): вытесняется то, чем **дольше всего не пользовались**.

Напишите класс \`LruCache\`:
- \`constructor(capacity)\` — вместимость;
- \`get(key)\` — вернуть значение (или \`undefined\`, если нет) и отметить ключ как «только что использованный»;
- \`set(key, value)\` — записать значение (если ключ уже был, обновить) и тоже отметить как свежий; если ключей стало больше вместимости, удалить самый давно использованный;
- свойство \`size\` — сколько ключей хранится.

Подсказка: \`Map\` помнит порядок вставки, а самый давний ключ — первый (\`map.keys().next().value\`).`,
      hints: [
        "При обращении «освежайте» ключ: удалите его из `Map` и запишите снова, он окажется последним.",
        "В `set` после записи проверьте `if (this.#map.size > this.#capacity)` и удалите первый ключ: `this.#map.delete(this.#map.keys().next().value)`.",
        "В `get` сначала проверьте `this.#map.has(key)`, иначе `undefined`.",
      ],
      starter: "class LruCache {\n  // Ваш код\n}\n",
      solution: `class LruCache {
  #capacity;
  #map = new Map();

  constructor(capacity) {
    this.#capacity = capacity;
  }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);

    return value;
  }

  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#capacity) {
      this.#map.delete(this.#map.keys().next().value);
    }
  }

  get size() {
    return this.#map.size;
  }
}
`,
      tests: [
        {
          name: "Хранит и отдаёт значения",
          code: "const cache = new LruCache(2); cache.set('a', 1); expect(cache.get('a')).toBe(1); expect(cache.get('нет')).toBeUndefined();",
        },
        {
          name: "Вытесняет самое давнее",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('b', 2); cache.set('c', 3); expect(cache.get('a')).toBeUndefined(); expect(cache.get('b')).toBe(2); expect(cache.get('c')).toBe(3); expect(cache.size).toBe(2);",
        },
        {
          name: "Чтение освежает ключ",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('b', 2); cache.get('a'); cache.set('c', 3); expect(cache.get('b')).toBeUndefined(); expect(cache.get('a')).toBe(1);",
        },
        {
          name: "Перезапись обновляет значение и не увеличивает размер",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('a', 10); expect(cache.get('a')).toBe(10); expect(cache.size).toBe(1);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-2",
      type: "code",
      language: "javascript",
      title: "Ограничитель запросов",
      prompt: `Чтобы один клиент (или злоумышленник) не завалил сервер запросами, вводят **ограничение частоты** (*rate limiting*).
Напишите \`createRateLimiter(limit, windowMs)\`: возвращает объект с методом \`allow(clientId, now)\` — \`true\`, если запрос можно
обработать, и \`false\`, если клиент превысил лимит. \`now\` — текущее время в миллисекундах.

Правило «фиксированного окна»: у каждого клиента своё окно, которое начинается с его первого запроса и длится \`windowMs\`.
В окне разрешено не больше \`limit\` запросов. Когда с начала окна прошло \`windowMs\` или больше, начинается новое окно, и счёт идёт заново.`,
      hints: [
        "Храните для каждого клиента в `Map` объект `{ start, count }`.",
        "Если записи нет или `now - start >= windowMs`, начните новое окно: `{ start: now, count: 0 }`.",
        "Увеличьте счётчик и верните `count <= limit`.",
      ],
      starter:
        "function createRateLimiter(limit, windowMs) {\n  // Верните { allow(clientId, now) }\n}\n",
      solution: `function createRateLimiter(limit, windowMs) {
  const clients = new Map();

  return {
    allow(clientId, now) {
      let entry = clients.get(clientId);
      if (!entry || now - entry.start >= windowMs) {
        entry = { start: now, count: 0 };
        clients.set(clientId, entry);
      }
      entry.count += 1;

      return entry.count <= limit;
    },
  };
}
`,
      tests: [
        {
          name: "Пропускает не больше limit запросов в окне",
          code: "const limiter = createRateLimiter(3, 1000); expect([0, 100, 200, 300, 400].map((t) => limiter.allow('a', t))).toEqual([true, true, true, false, false]);",
        },
        {
          name: "В новом окне счёт идёт заново",
          code: "const limiter = createRateLimiter(2, 1000); limiter.allow('a', 0); limiter.allow('a', 10); expect(limiter.allow('a', 20)).toBe(false); expect(limiter.allow('a', 1000)).toBe(true);",
        },
        {
          name: "У каждого клиента свой счётчик",
          code: "const limiter = createRateLimiter(1, 1000); expect(limiter.allow('a', 0)).toBe(true); expect(limiter.allow('b', 1)).toBe(true); expect(limiter.allow('a', 2)).toBe(false);",
        },
        {
          name: "Граница окна: ровно windowMs — уже новое окно",
          code: "const limiter = createRateLimiter(1, 500); limiter.allow('a', 100); expect(limiter.allow('a', 599)).toBe(false); expect(limiter.allow('a', 600)).toBe(true);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-3",
      type: "code",
      language: "javascript",
      title: "Постраничный вывод",
      prompt: `Нельзя отдавать клиенту миллион записей одним ответом. Данные выдают **страницами**. Напишите
\`paginate(items, page, pageSize)\`: страницы нумеруются **с единицы**. Верните объект:
\`{ items, page, pageSize, total, totalPages, hasNext, hasPrevious }\`, где \`items\` — элементы этой страницы, \`total\` — сколько
записей всего, \`totalPages\` — сколько страниц (округление вверх), \`hasNext\` и \`hasPrevious\` — есть ли соседние страницы.
Для страницы за пределами диапазона \`items\` — пустой массив (ошибки не нужно).`,
      hints: [
        "Начало страницы: `(page - 1) * pageSize`. Элементы: `items.slice(start, start + pageSize)`.",
        "Количество страниц: `Math.ceil(items.length / pageSize)`.",
        "`hasNext` — `page < totalPages`, `hasPrevious` — `page > 1`.",
      ],
      starter:
        "function paginate(items, page, pageSize) {\n  // Верните { items, page, pageSize, total, totalPages, hasNext, hasPrevious }\n}\n",
      solution: `function paginate(items, page, pageSize) {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
}
`,
      tests: [
        {
          name: "Первая страница",
          code: "expect(paginate([1, 2, 3, 4, 5], 1, 2)).toEqual({ items: [1, 2], page: 1, pageSize: 2, total: 5, totalPages: 3, hasNext: true, hasPrevious: false });",
        },
        {
          name: "Последняя неполная страница",
          code: "expect(paginate([1, 2, 3, 4, 5], 3, 2)).toEqual({ items: [5], page: 3, pageSize: 2, total: 5, totalPages: 3, hasNext: false, hasPrevious: true });",
        },
        {
          name: "Страница за пределами — пустая",
          code: "const result = paginate([1, 2, 3], 9, 2); expect(result.items).toEqual([]); expect(result.hasNext).toBe(false);",
        },
        {
          name: "Пустой список",
          code: "const result = paginate([], 1, 10); expect(result.items).toEqual([]); expect(result.totalPages).toBe(0); expect(result.hasNext).toBe(false);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-4",
      type: "order",
      title: "Путь запроса через слои",
      prompt:
        "Расставьте участников по порядку, в котором запрос пользователя проходит по слоям серверного приложения: от клиента до данных.",
      items: [
        "Клиент (браузер или приложение)",
        "Маршрутизатор",
        "Контроллер (разбор запроса и проверка данных)",
        "Сервис (бизнес-логика)",
        "Репозиторий (работа с хранилищем)",
        "База данных",
      ],
      explanation:
        "Каждый слой отвечает за своё: маршрутизатор выбирает обработчик, контроллер разбирает и проверяет запрос, сервис содержит правила предметной области, репозиторий прячет детали хранения, а база хранит. Ответ идёт по этой же цепочке назад.",
    },
  ],
  quiz: [
    {
      prompt: "Зачем делить приложение на слои (контроллер, сервис, репозиторий)?",
      options: [
        "У каждого слоя своя ответственность: проще понимать, тестировать и менять код",
        "Чтобы код выполнялся быстрее",
        "Чтобы нельзя было использовать базу данных",
        "Это требование протокола HTTP",
      ],
      correct: 0,
      explanation:
        "Если бизнес-правила не смешаны с SQL и разбором запроса, их легко проверить тестами и можно заменить базу данных, не переписывая логику.",
    },
    {
      prompt: "Что означает «сервер без состояния» (stateless)?",
      options: [
        "Сервер не хранит в памяти данные конкретного клиента между запросами: всё нужное приходит с запросом или лежит в общей базе",
        "Сервер никогда не меняет данные",
        "Сервер работает без интернета",
        "У сервера нет базы данных",
      ],
      correct: 0,
      explanation:
        "Такие серверы взаимозаменяемы: любой из десяти может ответить на любой запрос. Поэтому нагрузку можно делить, просто добавляя новые машины.",
    },
    {
      prompt: "Что такое горизонтальное масштабирование?",
      options: [
        "Добавление новых серверов, между которыми балансировщик распределяет запросы",
        "Покупка более мощного сервера",
        "Увеличение размера шрифта",
        "Удаление лишнего кода",
      ],
      correct: 0,
      explanation:
        "Вертикальное масштабирование — купить машину помощнее (быстро упирается в предел). Горизонтальное — добавить машин: оно почти не ограничено, но требует серверов без состояния.",
    },
    {
      prompt: "Какую проблему решает кеш?",
      options: [
        "Не нужно каждый раз заново вычислять или запрашивать то, что уже известно: ответ берётся из быстрой памяти",
        "Он защищает от взлома",
        "Он делает данные всегда свежими",
        "Он заменяет базу данных",
      ],
      correct: 0,
      explanation:
        "Чтение из памяти в тысячи раз быстрее запроса к базе. Цена — данные могут устареть, поэтому у записей в кеше есть срок жизни (TTL) и правила обновления.",
    },
    {
      prompt: "Для чего используют очередь заданий в серверных приложениях?",
      options: [
        "Чтобы долгие задачи (письма, обработка видео) выполнялись в фоне, а пользователь сразу получал ответ",
        "Чтобы запросы выполнялись в случайном порядке",
        "Чтобы хранить пароли",
        "Чтобы сортировать базу данных",
      ],
      correct: 0,
      explanation:
        "Если письмо отправляется 3 секунды, нет смысла заставлять пользователя ждать. Сервер кладёт задание в очередь и отвечает сразу, а фоновый исполнитель выполняет его позже.",
    },
  ],
};
