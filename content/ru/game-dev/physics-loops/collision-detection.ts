import type { Lesson } from "@/content/schema";

const rectsOverlapCode = `function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
`;

export const collisionDetection: Lesson = {
  id: "game-collision-detection",
  slug: "collision-detection",
  title: "Обнаружение столкновений",
  summary: "Как игра узнаёт, что два предмета коснулись друг друга: рамки, круги и перебор пар.",
  minutes: 55,
  tasks: [
    {
      id: "game-collision-detection-1",
      type: "code",
      language: "javascript",
      title: "Пересекаются ли прямоугольники",
      prompt: `Прямоугольник задан объектом \`{ x, y, width, height }\`, где \`(x, y)\` — угол с **наименьшими** координатами. Напишите \`rectsOverlap(a, b)\`:
она возвращает \`true\`, если прямоугольники накладываются друг на друга, и \`false\` в противном случае. Прямоугольники пересекаются, когда их отрезки накладываются
**и по оси X, и по оси Y**. Если они лишь касаются краями, это не считается пересечением.`,
      hints: [
        "По оси X отрезки накладываются, когда `a.x < b.x + b.width` **и** `a.x + a.width > b.x`.",
        "То же самое для оси Y с `y` и `height`. Соедините четыре условия через `&&`.",
      ],
      starter: "function rectsOverlap(a, b) {\n  // Верните true или false\n}\n",
      solution: rectsOverlapCode,
      tests: [
        {
          name: "Перекрывающиеся прямоугольники",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 2, y: 2, width: 4, height: 4 })).toBe(true);",
        },
        {
          name: "Разошлись по оси X",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 10, y: 0, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Разошлись по оси Y (по X перекрываются)",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 1, y: 10, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Касание краем — не пересечение",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 4, y: 0, width: 4, height: 4 })).toBe(false); expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 0, y: 4, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Один внутри другого, в любом порядке",
          code: "const big = { x: 0, y: 0, width: 10, height: 10 }; const small = { x: 3, y: 3, width: 2, height: 2 }; expect(rectsOverlap(big, small)).toBe(true); expect(rectsOverlap(small, big)).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-2",
      type: "code",
      language: "javascript",
      title: "Пересекаются ли круги",
      prompt: `Круг задан объектом \`{ x, y, radius }\`, где \`(x, y)\` — центр. Два круга пересекаются, когда расстояние между центрами **меньше суммы радиусов**.
Напишите \`circlesOverlap(a, b)\`. Корень из суммы квадратов вычислять не нужно: сравните **квадраты** величин. Расстояние в квадрате равно \`dx * dx + dy * dy\`,
где \`dx\` и \`dy\` — разности координат центров. Круги, лишь касающиеся друг друга, не пересекаются.`,
      hints: [
        "`const dx = a.x - b.x; const dy = a.y - b.y; const sum = a.radius + b.radius;`.",
        "Результат: `dx * dx + dy * dy < sum * sum`.",
      ],
      starter: "function circlesOverlap(a, b) {\n  // Верните true или false\n}\n",
      solution: `function circlesOverlap(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const radii = a.radius + b.radius;

  return dx * dx + dy * dy < radii * radii;
}
`,
      tests: [
        {
          name: "Круги накладываются",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 3 }, { x: 4, y: 0, radius: 3 })).toBe(true);",
        },
        {
          name: "Круги далеко друг от друга",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 3 }, { x: 10, y: 0, radius: 3 })).toBe(false);",
        },
        {
          name: "Касание — не пересечение (расстояние 5 = 2 + 3)",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 2 }, { x: 3, y: 4, radius: 3 })).toBe(false);",
        },
        {
          name: "Круги по диагонали",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 2 }, { x: 2, y: 2, radius: 1.5 })).toBe(true); expect(circlesOverlap({ x: 0, y: 0, radius: 1 }, { x: 2, y: 2, radius: 1 })).toBe(false);",
        },
        {
          name: "Одинаковый центр",
          code: "expect(circlesOverlap({ x: 5, y: 5, radius: 1 }, { x: 5, y: 5, radius: 4 })).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-3",
      type: "code",
      language: "javascript",
      title: "Круг против прямоугольника",
      prompt: `Герой-колобок (круг) подошёл к стене (прямоугольник). Напишите \`circleHitsRect(circle, rect)\`. Алгоритм:
1. Найдите **ближайшую к центру круга точку прямоугольника**: \`nearestX\` — это \`circle.x\`, «зажатый» между \`rect.x\` и \`rect.x + rect.width\`; \`nearestY\` — так же по оси Y.
2. Посчитайте расстояние от центра круга до этой точки (в квадрате).
3. Если оно **меньше** \`radius * radius\`, круг пересекается с прямоугольником.

«Зажать» значение в границах помогает \`Math.max(мин, Math.min(значение, макс))\`.`,
      hints: [
        "`const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));` и то же для Y.",
        "Если центр круга внутри прямоугольника, ближайшая точка совпадает с самим центром, расстояние 0, и результат `true`.",
      ],
      starter: "function circleHitsRect(circle, rect) {\n  // Верните true или false\n}\n",
      solution: `function circleHitsRect(circle, rect) {
  const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;

  return dx * dx + dy * dy < circle.radius * circle.radius;
}
`,
      tests: [
        {
          name: "Центр круга внутри прямоугольника",
          code: "expect(circleHitsRect({ x: 5, y: 5, radius: 1 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Круг заходит за боковую сторону",
          code: "expect(circleHitsRect({ x: -2, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Круг стоит рядом, не дотянувшись",
          code: "expect(circleHitsRect({ x: -4, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false);",
        },
        {
          name: "Возле угла: рамка круга касается, а сам круг — нет",
          code: "expect(circleHitsRect({ x: -2, y: -2, radius: 2.5 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false); expect(circleHitsRect({ x: -2, y: -2, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Касание — не пересечение",
          code: "expect(circleHitsRect({ x: -3, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false);",
        },
        {
          name: "Большой круг накрывает маленький прямоугольник",
          code: "expect(circleHitsRect({ x: 5, y: 5, radius: 20 }, { x: 4, y: 4, width: 1, height: 1 })).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-4",
      type: "code",
      language: "javascript",
      title: "Все пары",
      prompt: `В сцене много предметов. Напишите \`findCollisions(objects)\`. Каждый предмет — прямоугольник с полем \`id\`: \`{ id, x, y, width, height }\`.
Функция возвращает список пар \`[idA, idB]\` для всех пересекающихся предметов. Каждую пару нужно вернуть **один раз**, в порядке следования предметов во входном списке
(\`[idA, idB]\`, где \`A\` стоит в списке раньше \`B\`), а предмет с самим собой проверять не нужно. Функция \`rectsOverlap\` уже написана.`,
      hints: [
        "Два вложенных цикла: внешний `i` от 0, внутренний `j` начинается с `i + 1`. Так каждая пара встречается один раз, и нет пар «предмет с самим собой».",
        "Если `rectsOverlap(objects[i], objects[j])`, добавьте `[objects[i].id, objects[j].id]` в результат.",
      ],
      starter: `${rectsOverlapCode}
function findCollisions(objects) {
  // Верните список пар [idA, idB]
}
`,
      solution: `${rectsOverlapCode}
function findCollisions(objects) {
  const pairs = [];
  for (let i = 0; i < objects.length; i++) {
    for (let j = i + 1; j < objects.length; j++) {
      if (rectsOverlap(objects[i], objects[j])) {
        pairs.push([objects[i].id, objects[j].id]);
      }
    }
  }

  return pairs;
}
`,
      tests: [
        {
          name: "Одна пересекающаяся пара из трёх предметов",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 4, height: 4 }, { id: 'b', x: 3, y: 3, width: 4, height: 4 }, { id: 'c', x: 20, y: 20, width: 2, height: 2 }]; expect(findCollisions(objects)).toEqual([['a', 'b']]);",
        },
        {
          name: "Цепочка: a с b и b с c, но не a с c",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 4, height: 4 }, { id: 'b', x: 3, y: 0, width: 4, height: 4 }, { id: 'c', x: 6, y: 0, width: 4, height: 4 }]; expect(findCollisions(objects)).toEqual([['a', 'b'], ['b', 'c']]);",
        },
        {
          name: "Все три пересекаются: три пары, каждая один раз",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 5, height: 5 }, { id: 'b', x: 1, y: 1, width: 5, height: 5 }, { id: 'c', x: 2, y: 2, width: 5, height: 5 }]; expect(findCollisions(objects)).toEqual([['a', 'b'], ['a', 'c'], ['b', 'c']]);",
        },
        {
          name: "Пустой список и один предмет",
          code: "expect(findCollisions([])).toEqual([]); expect(findCollisions([{ id: 'a', x: 0, y: 0, width: 1, height: 1 }])).toEqual([]);",
        },
      ],
    },
    {
      id: "game-collision-detection-5",
      type: "number",
      title: "Сколько проверок",
      prompt: `В сцене 100 предметов, и каждый нужно проверить на столкновение с каждым другим. Каждую пару проверяют один раз.
Сколько пар придётся проверить за один шаг физики? (Подсказка: у первого предмета 99 «партнёров», у второго осталось 98 новых, у третьего 97 и так далее.)`,
      answer: 4950,
      explanation:
        "Сумма 99 + 98 + … + 1 равна 100 × 99 ÷ 2 = 4950. Общая формула: n × (n − 1) ÷ 2. Для 1000 предметов это уже 499 500 пар на каждый шаг, 60 раз в секунду. Поэтому для больших сцен придумывают способы отсеивать заведомо далёкие предметы (в последнем уроке модуля).",
    },
  ],
  quiz: [
    {
      prompt:
        "Почему для проверки столкновений используют простые фигуры (рамки, круги), а не точную форму модели?",
      options: [
        "Простые фигуры считаются в сотни раз быстрее, а для игры их точности обычно хватает",
        "Точную форму нельзя нарисовать",
        "Так требует браузер",
        "Потому что настоящие столкновения не бывают точными",
      ],
      correct: 0,
      explanation:
        "Модель из тысяч треугольников попарно не сравнить 60 раз в секунду. Поэтому вокруг предмета строят «невидимую рамку» попроще и сталкивают рамки. Иногда добавляют точную проверку лишь для тех пар, у которых рамки пересеклись.",
    },
    {
      prompt: "Когда два прямоугольника со сторонами вдоль осей пересекаются?",
      options: [
        "Когда их отрезки накладываются и по оси X, и по оси Y",
        "Когда накладываются по оси X или по оси Y (достаточно одной)",
        "Когда у них одинаковая площадь",
        "Когда у них общий угол",
      ],
      correct: 0,
      explanation:
        "Если они «разошлись» хотя бы по одной оси (один целиком левее другого или выше), пересечения нет. Поэтому условие требует совпадения по обеим осям одновременно: `&&`, а не `||`.",
    },
    {
      prompt: "Зачем в проверке кругов сравнивают квадраты расстояний, а не сами расстояния?",
      options: [
        "Чтобы не вычислять квадратный корень: это медленнее, а результат сравнения тот же",
        "Потому что расстояние нельзя вычислить",
        "Потому что квадраты всегда больше",
        "Ради красоты записи",
      ],
      correct: 0,
      explanation:
        "Если одно положительное число меньше другого, то и их квадраты связаны так же. Корень в проверке столкновений вызывают тысячи раз за кадр, поэтому экономия заметна.",
    },
    {
      prompt: "Что такое «туннелирование» в физике игр?",
      options: [
        "Быстрый маленький предмет за один шаг перелетает тонкую стену и ни разу с ней не пересекается",
        "Подземный уровень",
        "Ошибка загрузки текстур",
        "Приём, чтобы ускорить рисование",
      ],
      correct: 0,
      explanation:
        "Если пуля пролетает 10 единиц за шаг, а стена толщиной 2, то на одном шаге пуля перед стеной, а на следующем уже за ней. Лечат это короткими шагами, толстыми стенами или проверкой всего пройденного пути лучом.",
    },
    {
      prompt: "Почему перебор всех пар предметов становится медленным в больших сценах?",
      options: [
        "Число пар растёт как квадрат числа предметов: 100 предметов дают 4950 пар, а 1000 — почти 500 тысяч",
        "Пары нельзя считать на компьютере",
        "Число пар растёт на одну с каждым предметом",
        "Большие сцены не поддерживаются",
      ],
      correct: 0,
      explanation:
        "Удвоение числа предметов увеличивает число проверок примерно вчетверо. Поэтому в больших играх используют разбиение пространства на ячейки и проверяют только близких соседей.",
    },
  ],
};
