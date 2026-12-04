import type { Lesson } from "@/content/schema";

export const levelDesign: Lesson = {
  id: "game-level-design",
  slug: "level-design",
  title: "Дизайн уровней и обучение игрока",
  summary:
    "Как построить уровень, чтобы он был проходимым и учил игрока играть без длинных объяснений.",
  minutes: 55,
  tasks: [
    {
      id: "game-level-design-1",
      type: "code",
      language: "javascript",
      title: "Проверка лабиринта",
      prompt: `Уровень-лабиринт задан списком строк: \`#\` — стена, \`.\` — пол, \`S\` — старт, \`E\` — выход. Напишите \`checkLevel(grid)\`:
она возвращает массив **кодов проблем** (пустой, если уровень в порядке):
- \`"ragged"\` — строки разной длины (тогда верните только этот код);
- \`"start"\` — старт не один (ровно один \`S\`);
- \`"exit"\` — выход не один (ровно один \`E\`);
- \`"unreachable"\` — старт и выход заданы верно, но дойти от \`S\` до \`E\` нельзя. Ходить можно по клеткам вверх, вниз, влево, вправо, но не через стену.

Коды идут в порядке \`start\`, \`exit\`, \`unreachable\`. Для проверки пути используйте обход в ширину (как в уроке про графы).`,
      hints: [
        'Подсчитайте символы: `grid.join("").split("S").length - 1` — количество `S`.',
        'Найдите координаты `S` и `E`, затем запустите обход в ширину из `S`: очередь клеток и множество посещённых (ключ клетки — строка `"x,y"`).',
        "Соседние клетки — смещения `[0, 1], [0, -1], [1, 0], [-1, 0]`; не выходите за границы и не заходите в `#`.",
      ],
      starter: "function checkLevel(grid) {\n  // Верните массив кодов проблем\n}\n",
      solution: `function checkLevel(grid) {
  if (grid.some((row) => row.length !== grid[0].length)) return ["ragged"];

  const cells = grid.join("");
  const starts = cells.split("S").length - 1;
  const exits = cells.split("E").length - 1;
  const problems = [];
  if (starts !== 1) problems.push("start");
  if (exits !== 1) problems.push("exit");
  if (problems.length > 0) return problems;

  let queue = [];
  grid.forEach((row, y) => {
    if (row.includes("S")) queue = [[row.indexOf("S"), y]];
  });
  const seen = new Set([queue[0].join(",")]);

  while (queue.length > 0) {
    const [x, y] = queue.shift();
    if (grid[y][x] === "E") return [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const inside = ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length;
      if (inside && grid[ny][nx] !== "#" && !seen.has(nx + "," + ny)) {
        seen.add(nx + "," + ny);
        queue.push([nx, ny]);
      }
    }
  }

  return ["unreachable"];
}
`,
      tests: [
        {
          name: "Проходимый уровень",
          code: 'expect(checkLevel(["S.#.", "..#E", "...."])).toEqual([]);',
        },
        {
          name: "Выход отрезан стеной",
          code: 'expect(checkLevel(["S#E", "###"])).toEqual(["unreachable"]);',
        },
        {
          name: "Нет старта или выхода",
          code: 'expect(checkLevel(["...", ".E."])).toEqual(["start"]); expect(checkLevel(["S..", "..."])).toEqual(["exit"]); expect(checkLevel(["...", "..."])).toEqual(["start", "exit"]);',
        },
        {
          name: "Несколько стартов",
          code: 'expect(checkLevel(["S.S", "..E"])).toEqual(["start"]);',
        },
        {
          name: "Строки разной длины",
          code: 'expect(checkLevel(["S..", "..", "..E"])).toEqual(["ragged"]);',
        },
        {
          name: "Путь длинный и извилистый",
          code: 'expect(checkLevel(["S.###", "#.#..", "#.#.#", "#...E"])).toEqual([]);',
        },
      ],
    },
    {
      id: "game-level-design-2",
      type: "code",
      language: "javascript",
      title: "В каком порядке учить игрока",
      prompt: `Новые механики вводят постепенно: нельзя требовать двойного прыжка, пока игрок не освоил обычный. У каждой механики есть
**предпосылки**: механики, которые игрок должен узнать раньше. Они описаны объектом \`{ механика: [предпосылки] }\`, например
\`{ "прыжок": [], "двойной прыжок": ["прыжок"] }\`. Напишите \`teachingOrder(mechanics)\`: она возвращает массив названий механик
в порядке обучения, где **каждая механика стоит после всех своих предпосылок**. Если в зависимостях есть замкнутый круг (A требует B, а B требует A) —
верните \`null\`. Точный порядок среди независимых механик не важен.`,
      hints: [
        "Обход в глубину: для каждой механики сначала разложите по порядку все её предпосылки, затем добавьте её саму.",
        "Заведите два множества: `done` (уже в списке) и `visiting` (сейчас обрабатываются). Если вы вернулись в механику из `visiting` — это круг.",
        "Если круг найден, пометьте это и в конце верните `null`.",
      ],
      starter: "function teachingOrder(mechanics) {\n  // Верните массив названий или null\n}\n",
      solution: `function teachingOrder(mechanics) {
  const order = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name) {
    if (done.has(name)) return true;
    if (visiting.has(name)) return false;

    visiting.add(name);
    for (const required of mechanics[name] ?? []) {
      if (!visit(required)) return false;
    }
    visiting.delete(name);
    done.add(name);
    order.push(name);

    return true;
  }

  for (const name of Object.keys(mechanics)) {
    if (!visit(name)) return null;
  }

  return order;
}
`,
      tests: [
        {
          name: "Предпосылки всегда стоят раньше",
          code: 'const mechanics = { "скольжение по стене": ["стена", "двойной прыжок"], "двойной прыжок": ["прыжок"], "стена": ["прыжок"], "прыжок": [] }; const order = teachingOrder(mechanics); expect([...order].sort()).toEqual(Object.keys(mechanics).sort()); for (const [name, required] of Object.entries(mechanics)) { for (const need of required) { expect(order.indexOf(need), `${need} раньше ${name}`).toBeLessThan(order.indexOf(name)); } }',
        },
        {
          name: "Независимые механики остаются все",
          code: 'expect(teachingOrder({ "бег": [], "прыжок": [] }).sort()).toEqual(["бег", "прыжок"]);',
        },
        {
          name: "Замкнутый круг невозможно выучить",
          code: 'expect(teachingOrder({ "а": ["б"], "б": ["а"] })).toBeNull(); expect(teachingOrder({ "а": ["а"] })).toBeNull();',
        },
        {
          name: "Предпосылка, не описанная отдельно, тоже попадает в порядок",
          code: 'const order = teachingOrder({ "двойной прыжок": ["прыжок"] }); expect(order).toEqual(["прыжок", "двойной прыжок"]);',
        },
        { name: "Пустая игра — пустой порядок", code: "expect(teachingOrder({})).toEqual([]);" },
      ],
    },
    {
      id: "game-level-design-3",
      type: "code",
      language: "javascript",
      title: "Где игроки застревают",
      prompt: `После плейтеста у вас есть данные по каждому уровню: \`{ level, tries, wins }\` (сколько было попыток и сколько из них закончились победой).
Напишите \`hardLevels(reports, limit)\`: она возвращает **названия** уровней, где доля неудач **строго больше** \`limit\`
(например, 0.6 — это 60%), начиная с самых трудных (по убыванию доли неудач; при равенстве — по названию). Доля неудач — \`1 − wins / tries\`.
Уровни без попыток (\`tries = 0\`) пропускайте.`,
      hints: [
        "Сначала отфильтруйте уровни, у которых `tries > 0`.",
        "Добавьте к каждому долю неудач и отсортируйте: `(a, b) => b.failRate - a.failRate || a.level.localeCompare(b.level)`.",
      ],
      starter: "function hardLevels(reports, limit) {\n  // Верните массив названий уровней\n}\n",
      solution: `function hardLevels(reports, limit) {
  return reports
    .filter((report) => report.tries > 0)
    .map((report) => ({ level: report.level, failRate: 1 - report.wins / report.tries }))
    .filter((report) => report.failRate > limit)
    .sort((a, b) => b.failRate - a.failRate || a.level.localeCompare(b.level))
    .map((report) => report.level);
}
`,
      tests: [
        {
          name: "Находит слишком трудные уровни",
          code: 'const reports = [{ level: "1-1", tries: 20, wins: 18 }, { level: "1-2", tries: 20, wins: 5 }, { level: "1-3", tries: 10, wins: 2 }, { level: "1-4", tries: 10, wins: 6 }]; expect(hardLevels(reports, 0.6)).toEqual(["1-3", "1-2"]);',
        },
        {
          name: "Порядок: самые трудные первыми, при равенстве по названию",
          code: 'const reports = [{ level: "б", tries: 10, wins: 2 }, { level: "а", tries: 10, wins: 2 }, { level: "в", tries: 10, wins: 0 }]; expect(hardLevels(reports, 0.5)).toEqual(["в", "а", "б"]);',
        },
        {
          name: "Граница строгая: ровно limit не считается",
          code: 'expect(hardLevels([{ level: "x", tries: 10, wins: 4 }], 0.6)).toEqual([]);',
        },
        {
          name: "Уровни без попыток пропускаются",
          code: 'expect(hardLevels([{ level: "новый", tries: 0, wins: 0 }], 0)).toEqual([]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как лучше всего научить игрока новой механике?",
      options: [
        "Дать безопасную возможность попробовать её самому, затем проверить умение и только потом усложнить",
        "Показать длинный текст с правилами перед началом игры",
        "Не объяснять вовсе: пусть догадаются",
        "Сразу поставить в самую сложную ситуацию",
      ],
      correct: 0,
      explanation:
        "Люди учатся действием. Схема «знакомство — проверка — поворот» (teach, test, twist) позволяет освоить механику, не читая инструкций.",
    },
    {
      prompt: "Что означает «поворот» (twist) в схеме обучения механике?",
      options: [
        "Неожиданное, но честное усложнение уже знакомой механики, которое требует применить её по-новому",
        "Поворот камеры на уровне",
        "Смена главного героя",
        "Удаление механики из игры",
      ],
      correct: 0,
      explanation:
        "Сначала игрок прыгает через ямы, потом прыгает через ямы с движущимися платформами. Знакомое наполняется новым смыслом, и игроку интересно, и он не растерян.",
    },
    {
      prompt: "Зачем в играх бывают контрольные точки (чекпоинты)?",
      options: [
        "Чтобы после неудачи игрок не терял слишком много прогресса и не бросил игру от досады",
        "Чтобы увеличить время прохождения",
        "Чтобы запретить сохраняться",
        "Чтобы показывать рекламу",
      ],
      correct: 0,
      explanation:
        "Цена ошибки должна быть соразмерна вызову: короткий возврат мотивирует «попробовать ещё», а потеря получаса прогресса — прекратить.",
    },
    {
      prompt: "Что показывает высокая доля неудач на конкретном уровне при плейтестах?",
      options: [
        "Уровень, возможно, слишком сложен или непонятен: нужно разобраться, где именно игроки застревают",
        "Что игроки ленивы",
        "Что уровень идеален",
        "Что в игре нет ошибок",
      ],
      correct: 0,
      explanation:
        "Данные подсказывают, где смотреть. Но причина бывает разной: слишком трудно, непонятно, что делать, или нет подсказки. Наблюдение за игроками объясняет, что именно.",
    },
    {
      prompt: "Как проводить наблюдение за игроком на плейтесте?",
      options: [
        "Молча смотреть, где он путается, и не подсказывать: подсказки скрывают недостатки уровня",
        "Объяснять каждое действие по ходу игры",
        "Играть вместо него",
        "Не смотреть вообще, а только читать отзывы",
      ],
      correct: 0,
      explanation:
        "Если вы подсказываете, вы решаете проблему игрока, но не проблему уровня. Всё, на чём человек спотыкается без вас, и есть то, что нужно исправлять.",
    },
  ],
};
