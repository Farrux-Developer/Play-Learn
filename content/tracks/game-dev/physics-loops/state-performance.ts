import type { Lesson } from "@/content/schema";

// The hero's states, shared by the state machine tests.
const heroTable = `const table = { idle: { move: 'run', jump: 'jump' }, run: { stop: 'idle', jump: 'jump' }, jump: { land: 'idle' } };`;

const buildGridCode = `function buildGrid(items, cellSize) {
  const grid = new Map();
  for (const item of items) {
    const key = Math.floor(item.x / cellSize) + "," + Math.floor(item.y / cellSize);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(item);
  }

  return grid;
}
`;

// Six points on a grid of 10-unit cells: p's cell is (1, 1).
const nearbyScene = `const items = [{ id: 'p', x: 15, y: 15 }, { id: 'a', x: 12, y: 18 }, { id: 'b', x: 5, y: 5 }, { id: 'c', x: 25, y: 15 }, { id: 'd', x: 35, y: 15 }, { id: 'e', x: 15, y: 45 }]; const [p, a, b, c, d, e] = items; const ids = (list) => list.map((item) => item.id).sort();`;

export const statePerformance: Lesson = {
  id: "game-state-performance",
  slug: "state-performance",
  title: "Состояния и производительность",
  summary:
    "Как навести порядок в поведении героя с помощью конечного автомата и не дать игре тормозить: пулы объектов и сетка пространства.",
  minutes: 60,
  tasks: [
    {
      id: "game-state-performance-1",
      type: "code",
      language: "javascript",
      title: "Автомат героя",
      prompt: `Напишите \`createStateMachine(transitions, initial)\`. Таблица \`transitions\` описывает, из какого состояния по какому событию в какое состояние можно перейти, например
\`{ idle: { move: "run" }, run: { stop: "idle" } }\`: из \`idle\` по событию \`move\` идём в \`run\`. Функция возвращает объект с тремя возможностями:
- \`state\` — текущее состояние (уже написано);
- \`can(event)\` — \`true\`, если из текущего состояния по этому событию есть переход;
- \`send(event)\` — выполняет переход, если он разрешён (иначе событие игнорируется), и возвращает **текущее состояние**.`,
      hints: [
        "Следующее состояние: `transitions[current]?.[event]`. Если это `undefined`, перехода нет.",
        "`can` возвращает `transitions[current]?.[event] !== undefined`; `send` меняет `current` только при существующем переходе.",
      ],
      starter: `function createStateMachine(transitions, initial) {
  let current = initial;

  return {
    get state() {
      return current;
    },
    can(event) {
      // Есть ли переход по этому событию?
    },
    send(event) {
      // Выполните переход и верните текущее состояние
    },
  };
}
`,
      solution: `function createStateMachine(transitions, initial) {
  let current = initial;

  return {
    get state() {
      return current;
    },
    can(event) {
      return transitions[current]?.[event] !== undefined;
    },
    send(event) {
      const next = transitions[current]?.[event];
      if (next !== undefined) current = next;

      return current;
    },
  };
}
`,
      tests: [
        {
          name: "Автомат начинает с заданного состояния",
          code: `${heroTable} expect(createStateMachine(table, 'idle').state).toBe('idle');`,
        },
        {
          name: "Разрешённое событие меняет состояние и возвращает его",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); expect(machine.send('jump')).toBe('jump'); expect(machine.state).toBe('jump');`,
        },
        {
          name: "Запрещённое событие игнорируется",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); machine.send('jump'); expect(machine.send('move')).toBe('jump'); expect(machine.state).toBe('jump');`,
        },
        {
          name: "can сообщает, возможен ли переход",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); expect(machine.can('move')).toBe(true); expect(machine.can('land')).toBe(false); expect(machine.can('что-то')).toBe(false);`,
        },
        {
          name: "Цепочка переходов: бег, прыжок, приземление",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); const path = ['move', 'jump', 'land', 'move', 'stop'].map((event) => machine.send(event)); expect(path).toEqual(['run', 'jump', 'idle', 'run', 'idle']);`,
        },
        {
          name: "Автоматы с одной таблицей не влияют друг на друга",
          code: `${heroTable} const one = createStateMachine(table, 'idle'); const two = createStateMachine(table, 'idle'); one.send('jump'); expect(one.state).toBe('jump'); expect(two.state).toBe('idle');`,
        },
      ],
    },
    {
      id: "game-state-performance-2",
      type: "code",
      language: "javascript",
      title: "Пул пуль",
      prompt: `Когда в бою появляются и исчезают сотни пуль, постоянное создание новых объектов нагружает сборщик мусора, и игра начинает «подвисать».
Выход: **пул объектов**, который использует одни и те же объекты снова и снова. Допишите \`createPool(create, reset)\`:
- \`acquire()\` — берёт объект из списка свободных \`free\` (\`free.pop()\`), а если список пуст, **создаёт** новый вызовом \`create()\` и увеличивает счётчик \`created\`;
- \`release(item)\` — приводит объект в исходное состояние вызовом \`reset(item)\` и возвращает его в список свободных.

Свойства \`created\` (сколько объектов создано за всё время) и \`free\` (сколько свободно сейчас) уже написаны.`,
      hints: [
        "В `acquire`: `if (free.length > 0) return free.pop();` затем `created += 1; return create();`.",
        "В `release`: `reset(item); free.push(item);`.",
      ],
      starter: `function createPool(create, reset) {
  const free = [];
  let created = 0;

  return {
    acquire() {
      // Ваш код
    },
    release(item) {
      // Ваш код
    },
    get created() {
      return created;
    },
    get free() {
      return free.length;
    },
  };
}
`,
      solution: `function createPool(create, reset) {
  const free = [];
  let created = 0;

  return {
    acquire() {
      if (free.length > 0) return free.pop();
      created += 1;

      return create();
    },
    release(item) {
      reset(item);
      free.push(item);
    },
    get created() {
      return created;
    },
    get free() {
      return free.length;
    },
  };
}
`,
      tests: [
        {
          name: "Из пустого пула объекты создаются",
          code: "const pool = createPool(() => ({ alive: false }), (bullet) => { bullet.alive = false; }); const first = pool.acquire(); const second = pool.acquire(); expect(first).not.toBe(second); expect(pool.created).toBe(2); expect(pool.free).toBe(0);",
        },
        {
          name: "Освобождённый объект используется повторно",
          code: "const pool = createPool(() => ({ alive: false }), (bullet) => { bullet.alive = false; }); const bullet = pool.acquire(); pool.release(bullet); expect(pool.free).toBe(1); const again = pool.acquire(); expect(again).toBe(bullet); expect(pool.created).toBe(1); expect(pool.free).toBe(0);",
        },
        {
          name: "При освобождении объект сбрасывается",
          code: "let resets = 0; const pool = createPool(() => ({ alive: false }), (bullet) => { resets += 1; bullet.alive = false; }); const bullet = pool.acquire(); bullet.alive = true; pool.release(bullet); expect(resets).toBe(1); expect(bullet.alive).toBe(false);",
        },
        {
          name: "Тысяча выстрелов по очереди — один созданный объект",
          code: "const pool = createPool(() => ({ x: 0 }), (bullet) => { bullet.x = 0; }); for (let i = 0; i < 1000; i++) { const bullet = pool.acquire(); bullet.x = i; pool.release(bullet); } expect(pool.created).toBe(1);",
        },
        {
          name: "Одновременно живых пуль столько, сколько создано",
          code: "const pool = createPool(() => ({}), () => {}); const live = [pool.acquire(), pool.acquire(), pool.acquire()]; live.forEach((bullet) => pool.release(bullet)); const again = [pool.acquire(), pool.acquire(), pool.acquire()]; expect(pool.created).toBe(3); expect(new Set(again).size).toBe(3);",
        },
      ],
    },
    {
      id: "game-state-performance-3",
      type: "code",
      language: "javascript",
      title: "Сетка пространства",
      prompt: `Перебирать все пары предметов слишком долго, поэтому мир делят на квадратные **ячейки** размером \`cellSize\`. Предмет попадает в ячейку по своим координатам: номер ячейки по X это \`Math.floor(x / cellSize)\`, по Y так же.
Напишите \`buildGrid(items, cellSize)\`. Каждый предмет — \`{ id, x, y }\`. Функция возвращает объект \`Map\`, где **ключ** — строка вида \`"столбец,строка"\` (например, \`"0,0"\` или \`"-1,2"\`),
а **значение** — массив предметов этой ячейки в порядке их следования во входном списке.
Для отрицательных координат нужен именно \`Math.floor\`: число \`-0.1\` относится к ячейке \`-1\`, а не к \`0\`.`,
      hints: [
        'Ключ: `Math.floor(item.x / cellSize) + "," + Math.floor(item.y / cellSize)`.',
        "Если ячейки ещё нет в `Map`, сначала положите туда пустой массив: `if (!grid.has(key)) grid.set(key, []);`.",
      ],
      starter:
        'function buildGrid(items, cellSize) {\n  // Верните Map: ключ "столбец,строка" → массив предметов\n}\n',
      solution: buildGridCode,
      tests: [
        {
          name: "Предметы раскладываются по ячейкам",
          code: "const a = { id: 'a', x: 1, y: 1 }; const b = { id: 'b', x: 9, y: 2 }; const c = { id: 'c', x: 12, y: 3 }; const grid = buildGrid([a, b, c], 10); expect(grid).toBeInstanceOf(Map); expect(grid.get('0,0')).toEqual([a, b]); expect(grid.get('1,0')).toEqual([c]); expect(grid.size).toBe(2);",
        },
        {
          name: "Номер ячейки считается по обеим осям",
          code: "const a = { id: 'a', x: 25, y: 31 }; const grid = buildGrid([a], 10); expect(grid.get('2,3')).toEqual([a]);",
        },
        {
          name: "Отрицательные координаты попадают в отрицательные ячейки",
          code: "const a = { id: 'a', x: -1, y: -1 }; const b = { id: 'b', x: 1, y: 1 }; const grid = buildGrid([a, b], 10); expect(grid.get('-1,-1')).toEqual([a]); expect(grid.get('0,0')).toEqual([b]);",
        },
        { name: "Пустой список — пустая сетка", code: "expect(buildGrid([], 10).size).toBe(0);" },
        {
          name: "Размер ячейки учитывается",
          code: "const a = { id: 'a', x: 5, y: 5 }; const b = { id: 'b', x: 15, y: 5 }; expect(buildGrid([a, b], 10).size).toBe(2); expect(buildGrid([a, b], 20).size).toBe(1);",
        },
      ],
    },
    {
      id: "game-state-performance-4",
      type: "code",
      language: "javascript",
      title: "Соседи по сетке",
      prompt: `Функция \`buildGrid\` уже написана. Теперь напишите \`getNearby(grid, item, cellSize)\`: она возвращает массив всех предметов из **трёх на три ячейки** вокруг ячейки предмета
(сама ячейка и восемь соседних), **кроме самого \`item\`**. Только эти предметы могут оказаться достаточно близко для столкновения. Порядок в результате не важен.`,
      hints: [
        "Вычислите ячейку предмета: `cx = Math.floor(item.x / cellSize)`, `cy` — так же. Затем два вложенных цикла `dx` и `dy` от −1 до 1.",
        "Ячейка может отсутствовать в сетке: `grid.get(key)` вернёт `undefined`, такие ячейки пропускайте. Не забудьте исключить сам `item` (`other !== item`).",
      ],
      starter: `${buildGridCode}
function getNearby(grid, item, cellSize) {
  // Верните массив соседей
}
`,
      solution: `${buildGridCode}
function getNearby(grid, item, cellSize) {
  const cx = Math.floor(item.x / cellSize);
  const cy = Math.floor(item.y / cellSize);
  const nearby = [];

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const cell = grid.get((cx + dx) + "," + (cy + dy));
      if (cell === undefined) continue;
      for (const other of cell) {
        if (other !== item) nearby.push(other);
      }
    }
  }

  return nearby;
}
`,
      tests: [
        {
          name: "Берутся предметы своей и соседних ячеек, но не далёкие",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(ids(getNearby(grid, p, 10))).toEqual(['a', 'b', 'c']);`,
        },
        {
          name: "Сам предмет в результат не входит",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(getNearby(grid, p, 10)).not.toContain(p);`,
        },
        {
          name: "Предмет, у которого нет соседей, получает пустой список",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(getNearby(grid, e, 10)).toEqual([]);`,
        },
        {
          name: "Далёкий предмет видит только своих соседей",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(ids(getNearby(grid, d, 10))).toEqual(['c']);`,
        },
        {
          name: "Соседство работает через границу нуля",
          code: "const left = { id: 'l', x: -5, y: -5 }; const right = { id: 'r', x: 3, y: 3 }; const far = { id: 'f', x: 30, y: 30 }; const grid = buildGrid([left, right, far], 10); expect(getNearby(grid, left, 10)).toEqual([right]); expect(getNearby(grid, right, 10)).toEqual([left]);",
        },
      ],
    },
    {
      id: "game-state-performance-5",
      type: "number",
      title: "Бюджет кадра",
      prompt: `Игра должна работать на 60 кадров в секунду. Сколько миллисекунд есть на **всё**: обновление логики, физику и рисование одного кадра?
Ответ округлите до десятых долей миллисекунды.`,
      answer: 16.7,
      tolerance: 0.1,
      explanation:
        "1000 мс ÷ 60 ≈ 16,7 мс. Если кадр обрабатывается дольше, игра пропускает кадры и частота падает: при 25 мс получится всего 40 кадров в секунду. Для 120 кадров бюджет вдвое меньше: 8,3 мс.",
    },
  ],
  quiz: [
    {
      prompt:
        "Почему конечный автомат лучше десятка булевых переменных вроде `isJumping`, `isRunning`, `isDead`?",
      options: [
        "В каждый момент он находится ровно в одном состоянии, а допустимые переходы описаны явно, поэтому невозможных сочетаний («мёртв и прыгает») не бывает",
        "Он занимает меньше памяти",
        "Он быстрее рисует кадры",
        "Он нужен только для меню",
      ],
      correct: 0,
      explanation:
        "Десять флагов дают 1024 сочетания, и большинство из них бессмысленны. Автомат оставляет только осмысленные состояния и переходы между ними, а значит, меньше ошибок и проще расширять.",
    },
    {
      prompt:
        "Что делает автомат, если ему отправили событие, для которого в текущем состоянии нет перехода?",
      options: [
        "Игнорирует событие и остаётся в прежнем состоянии",
        "Падает с ошибкой",
        "Переходит в случайное состояние",
        "Перезапускается",
      ],
      correct: 0,
      explanation:
        "Это не недостаток, а полезное свойство: например, герой в прыжке не может «побежать» по команде бега, пока не приземлится. Лишние нажатия просто не действуют.",
    },
    {
      prompt: "Какую проблему решает пул объектов?",
      options: [
        "Частое создание и удаление объектов нагружает сборщик мусора и вызывает подвисания, а пул использует объекты повторно",
        "Он ускоряет работу видеокарты",
        "Он уменьшает размер картинок",
        "Он делает игру красивее",
      ],
      correct: 0,
      explanation:
        "Сборщик мусора иногда останавливает программу, чтобы убрать ненужные объекты. Если мусор почти не образуется (пули и частицы живут в пуле), таких остановок нет.",
    },
    {
      prompt: "Как сетка пространства ускоряет поиск столкновений?",
      options: [
        "Каждый предмет проверяется только с предметами из своей и соседних ячеек, а не со всеми остальными",
        "Она делает предметы меньше",
        "Она заменяет рисование",
        "Она отключает столкновения вдали от камеры",
      ],
      correct: 0,
      explanation:
        "Вместо n × (n − 1) / 2 проверок остаётся порядка n × (число соседей). Для тысячи предметов это примерно в десять раз меньше работы, а для больших сцен выигрыш ещё значительнее.",
    },
    {
      prompt: "Игра тормозит. С чего правильно начать?",
      options: [
        "Измерить, на что уходит время кадра (профайлер браузера), и оптимизировать самое тяжёлое место",
        "Сразу переписать всю физику",
        "Убрать все картинки",
        "Уменьшить число пикселей на экране вдвое наугад",
      ],
      correct: 0,
      explanation:
        "Узкое место редко там, где его ждёшь. Сначала измеряйте, потом исправляйте то, что действительно тяжёлое, и измеряйте снова: так вы не потратите время на ненужные «улучшения».",
    },
  ],
};
