import type { Lesson } from "@/content/schema";

// A ball in a 100 × 80 box, with any of its fields overridden.
const makeBall = `const makeBall = (props) => ({ x: 50, y: 40, vx: 0, vy: 0, radius: 2, ...props });`;

// The wall every push-out test starts from: it covers x 10..20 and y 10..20.
const wallAndOverlaps = `const wall = { x: 10, y: 10, width: 10, height: 10 }; const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;`;

export const collisionResponse: Lesson = {
  id: "game-collision-response",
  slug: "collision-response",
  title: "Реакция на столкновения",
  summary:
    "Что делать после того, как столкновение найдено: отскок, выталкивание из стены и обмен движением между телами.",
  minutes: 60,
  tasks: [
    {
      id: "game-collision-response-1",
      type: "code",
      language: "javascript",
      title: "Мяч в коробке",
      prompt: `Мяч \`{ x, y, vx, vy, radius }\` летает внутри прямоугольной коробки от \`(0, 0)\` до \`(width, height)\` (ось Y направлена вниз, как на экране). Напишите
\`bounceOffWalls(ball, width, height, restitution)\`. Если мяч заходит за стенку, выполните два действия:
1. **верните его на место**: центр отодвигается так, чтобы мяч касался стенки изнутри (например, у левой стенки \`x = radius\`);
2. **разверните скорость**, умножив её на \`-restitution\` (коэффициент упругости), **но только если мяч летит в сторону стенки**. Если он уже улетает от неё, скорость не меняется.

Проверьте четыре стенки: левую, правую, верхнюю и нижнюю. Функция меняет мяч на месте.`,
      hints: [
        "Левая стенка: `if (ball.x - ball.radius < 0) { ball.x = ball.radius; if (ball.vx < 0) ball.vx = -ball.vx * restitution; }`.",
        "Правая: `ball.x + ball.radius > width`, положение `width - ball.radius`, скорость разворачиваем при `ball.vx > 0`. Для оси Y всё то же самое, только с `height`.",
      ],
      starter: "function bounceOffWalls(ball, width, height, restitution) {\n  // Ваш код\n}\n",
      solution: `function bounceOffWalls(ball, width, height, restitution) {
  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    if (ball.vx < 0) ball.vx = -ball.vx * restitution;
  } else if (ball.x + ball.radius > width) {
    ball.x = width - ball.radius;
    if (ball.vx > 0) ball.vx = -ball.vx * restitution;
  }

  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    if (ball.vy < 0) ball.vy = -ball.vy * restitution;
  } else if (ball.y + ball.radius > height) {
    ball.y = height - ball.radius;
    if (ball.vy > 0) ball.vy = -ball.vy * restitution;
  }
}
`,
      tests: [
        {
          name: "Отскок от левой стенки",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: -10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(2); expect(ball.vx).toBe(5);`,
        },
        {
          name: "Отскок от правой стенки",
          code: `${makeBall} const ball = makeBall({ x: 99, vx: 10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(98); expect(ball.vx).toBe(-5);`,
        },
        {
          name: "Отскок от верхней стенки без потерь",
          code: `${makeBall} const ball = makeBall({ y: 1, vy: -20 }); bounceOffWalls(ball, 100, 80, 1); expect(ball.y).toBe(2); expect(ball.vy).toBe(20);`,
        },
        {
          name: "Отскок от нижней стенки (пол)",
          code: `${makeBall} const ball = makeBall({ y: 79, vy: 20 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.y).toBe(78); expect(ball.vy).toBe(-10);`,
        },
        {
          name: "В углу срабатывают обе оси",
          code: `${makeBall} const ball = makeBall({ x: 1, y: 79, vx: -10, vy: 20 }); bounceOffWalls(ball, 100, 80, 0.5); expect([ball.x, ball.y, ball.vx, ball.vy]).toEqual([2, 78, 5, -10]);`,
        },
        {
          name: "В середине коробки ничего не меняется",
          code: `${makeBall} const ball = makeBall({ vx: 3, vy: -4 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball).toEqual({ x: 50, y: 40, vx: 3, vy: -4, radius: 2 });`,
        },
        {
          name: "Мяч, уже улетающий от стенки, второй раз не разворачивается",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: 10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(2); expect(ball.vx).toBe(10);`,
        },
        {
          name: "Нулевая упругость: мяч останавливается у стенки",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: -10 }); bounceOffWalls(ball, 100, 80, 0); expect(ball.vx).toBeCloseTo(0, 10);`,
        },
      ],
    },
    {
      id: "game-collision-response-2",
      type: "code",
      language: "javascript",
      title: "Вытолкнуть из стены",
      prompt: `Герой-прямоугольник \`mover\` «провалился» в неподвижную стену \`wall\` (оба — \`{ x, y, width, height }\`, ось Y направлена вниз). Напишите \`resolveRectOverlap(mover, wall)\`:
выталкивайте героя **по кратчайшему пути**. Алгоритм:
1. Найдите глубину пересечения по каждой оси: \`overlapX = Math.min(mover.x + mover.width, wall.x + wall.width) - Math.max(mover.x, wall.x)\`; \`overlapY\` — так же для \`y\` и \`height\`.
2. Если \`overlapX <= 0\` или \`overlapY <= 0\`, пересечения нет: ничего не меняйте.
3. Иначе сдвигайте героя по той оси, где пересечение **меньше**, на величину этого пересечения. Направление: прочь от центра стены (если центр героя левее центра стены, сдвигаем влево, иначе вправо; для оси Y: выше — вверх, иначе вниз).

Меняйте только \`mover\`; стена неподвижна.`,
      hints: [
        "Центр героя по X: `mover.x + mover.width / 2`, центр стены: `wall.x + wall.width / 2`. Если первый меньше, сдвиг отрицательный.",
        "Сначала сравните `overlapX < overlapY`: если да, меняйте `mover.x`, иначе `mover.y`.",
      ],
      starter: "function resolveRectOverlap(mover, wall) {\n  // Ваш код\n}\n",
      solution: `function resolveRectOverlap(mover, wall) {
  const overlapX =
    Math.min(mover.x + mover.width, wall.x + wall.width) - Math.max(mover.x, wall.x);
  const overlapY =
    Math.min(mover.y + mover.height, wall.y + wall.height) - Math.max(mover.y, wall.y);

  if (overlapX <= 0 || overlapY <= 0) return;

  if (overlapX < overlapY) {
    const fromLeft = mover.x + mover.width / 2 < wall.x + wall.width / 2;
    mover.x += fromLeft ? -overlapX : overlapX;
  } else {
    const fromTop = mover.y + mover.height / 2 < wall.y + wall.height / 2;
    mover.y += fromTop ? -overlapY : overlapY;
  }
}
`,
      tests: [
        {
          name: "Герой зашёл в стену слева: выталкивается влево",
          code: `${wallAndOverlaps} const mover = { x: 2, y: 12, width: 10, height: 4 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 0, y: 12, width: 10, height: 4 });`,
        },
        {
          name: "Герой зашёл справа: выталкивается вправо",
          code: `${wallAndOverlaps} const mover = { x: 18, y: 12, width: 6, height: 4 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 20, y: 12, width: 6, height: 4 });`,
        },
        {
          name: "Герой упал на стену сверху: выталкивается вверх",
          code: `${wallAndOverlaps} const mover = { x: 12, y: 2, width: 4, height: 10 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 12, y: 0, width: 4, height: 10 });`,
        },
        {
          name: "Герой зашёл снизу: выталкивается вниз",
          code: `${wallAndOverlaps} const mover = { x: 12, y: 18, width: 4, height: 6 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 12, y: 20, width: 4, height: 6 });`,
        },
        {
          name: "После выталкивания пересечения нет, а стена не двигалась",
          code: `${wallAndOverlaps} const movers = [{ x: 2, y: 12, width: 10, height: 4 }, { x: 18, y: 12, width: 6, height: 4 }, { x: 12, y: 2, width: 4, height: 10 }, { x: 12, y: 18, width: 4, height: 6 }]; for (const mover of movers) { resolveRectOverlap(mover, wall); expect(overlaps(mover, wall)).toBe(false); } expect(wall).toEqual({ x: 10, y: 10, width: 10, height: 10 });`,
        },
        {
          name: "Без пересечения (и при касании) ничего не меняется",
          code: `${wallAndOverlaps} const far = { x: 0, y: 0, width: 5, height: 5 }; const touching = { x: 0, y: 10, width: 10, height: 10 }; resolveRectOverlap(far, wall); resolveRectOverlap(touching, wall); expect(far).toEqual({ x: 0, y: 0, width: 5, height: 5 }); expect(touching).toEqual({ x: 0, y: 10, width: 10, height: 10 });`,
        },
      ],
    },
    {
      id: "game-collision-response-3",
      type: "order",
      title: "Порядок обработки столкновения",
      prompt:
        "Расставьте шаги обработки столкновения в том порядке, в котором их выполняет игра за один шаг физики.",
      items: [
        "Найти пересекающиеся предметы (обнаружение)",
        "Вытолкнуть предметы из пересечения по кратчайшему пути",
        "Изменить скорости: остановить, отскочить или передать движение",
        "Сообщить игре о событии: звук, урон, очки",
      ],
      explanation:
        "Сначала нужно узнать, что столкновение есть. Затем исправляется положение, чтобы предметы не застряли друг в друге. После этого меняются скорости (иначе предмет продолжит «давить» на стену). Последним идут последствия для игры: звук удара, урон, очки.",
    },
    {
      id: "game-collision-response-4",
      type: "code",
      language: "javascript",
      title: "Бильярд на одной линии",
      prompt: `Два шара катятся по одной прямой и сталкиваются упруго. Известны массы \`m1\`, \`m2\` и скорости до удара \`v1\`, \`v2\` (знак показывает направление).
Напишите \`elasticCollision1D(m1, v1, m2, v2)\`: она возвращает массив \`[новая v1, новая v2]\` по формулам, которые следуют из сохранения импульса и энергии:
\`\`\`
новая v1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2)
новая v2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2)
\`\`\``,
      hints: [
        "Сначала сохраните `total = m1 + m2`, потом вычислите две формулы и верните их в массиве.",
        "Проверка: при равных массах шары просто обмениваются скоростями.",
      ],
      starter:
        "function elasticCollision1D(m1, v1, m2, v2) {\n  // Верните [новая v1, новая v2]\n}\n",
      solution: `function elasticCollision1D(m1, v1, m2, v2) {
  const total = m1 + m2;
  const newV1 = ((m1 - m2) * v1 + 2 * m2 * v2) / total;
  const newV2 = ((m2 - m1) * v2 + 2 * m1 * v1) / total;

  return [newV1, newV2];
}
`,
      tests: [
        {
          name: "Равные массы обмениваются скоростями",
          code: "expect(elasticCollision1D(1, 5, 1, -3)).toEqual([-3, 5]);",
        },
        {
          name: "Тяжёлый шар (3) бьёт лёгкий (1) в покое",
          code: "expect(elasticCollision1D(3, 4, 1, 0)).toEqual([2, 6]);",
        },
        {
          name: "Лёгкий шар отскакивает от тяжёлого",
          code: "expect(elasticCollision1D(1, 4, 3, 0)).toEqual([-2, 2]);",
        },
        {
          name: "Импульс и энергия сохраняются",
          code: "const [a, b] = elasticCollision1D(2, 3, 5, -1); expect(2 * a + 5 * b).toBeCloseTo(2 * 3 + 5 * -1, 10); expect(0.5 * 2 * a * a + 0.5 * 5 * b * b).toBeCloseTo(0.5 * 2 * 9 + 0.5 * 5 * 1, 10);",
        },
        {
          name: "Относительная скорость меняет знак (упругий удар)",
          code: "const [a, b] = elasticCollision1D(2, 3, 5, -1); expect(b - a).toBeCloseTo(-(-1 - 3), 10);",
        },
        {
          name: "Огромная масса работает как стена",
          code: "const [a, b] = elasticCollision1D(1, 10, 1e9, 0); expect(a).toBeCloseTo(-10, 4); expect(b).toBeCloseTo(0, 4);",
        },
      ],
    },
    {
      id: "game-collision-response-5",
      type: "number",
      title: "Упругость по высоте",
      prompt: `Мяч бросили с высоты 10 метров, и после удара о пол он подпрыгнул на 2,5 метра. Чему равен коэффициент упругости (\`restitution\`) этого удара?
Подсказка: высота подъёма пропорциональна **квадрату** скорости, а коэффициент упругости — это отношение скоростей после и до удара.`,
      answer: 0.5,
      tolerance: 0.01,
      explanation:
        "Высота пропорциональна квадрату скорости, поэтому отношение высот равно квадрату коэффициента: 2,5 ÷ 10 = 0,25 = e². Значит, e = √0,25 = 0,5. Скорость после удара вдвое меньше, а прыжок вчетверо ниже.",
    },
  ],
  quiz: [
    {
      prompt: "Что означают значения коэффициента упругости 0 и 1?",
      options: [
        "0 — предмет не отскакивает совсем (как глина), 1 — идеально упругий отскок без потерь",
        "0 — самый тяжёлый предмет, 1 — самый лёгкий",
        "0 — предмет невидим, 1 — виден",
        "Разницы нет: это одно и то же",
      ],
      correct: 0,
      explanation:
        "Скорость после удара равна скорости до удара, умноженной на коэффициент. В играх его подбирают на глаз: 0,3 — вялый мяч, 0,6 — живой, 0,9 — очень прыгучий.",
    },
    {
      prompt:
        "Почему при отскоке от стены скорость разворачивают только тогда, когда предмет летит В СТОРОНУ стены?",
      options: [
        "Иначе пока шар «внутри» стены, скорость будет разворачиваться каждый кадр, и он станет дрожать и залипнет",
        "Чтобы экономить память",
        "Потому что иначе мяч ускорится",
        "Это нужно только для красоты",
      ],
      correct: 0,
      explanation:
        "Положение мы уже исправили, поэтому второй разворот лишний: он возвращал бы мяч обратно в стену. Простое условие по знаку скорости решает проблему.",
    },
    {
      prompt: "Вдоль какой оси выталкивают прямоугольник из стены?",
      options: [
        "Вдоль той оси, где пересечение меньше: это кратчайший путь наружу",
        "Всегда по горизонтали",
        "Всегда по вертикали",
        "Вдоль оси с большим пересечением",
      ],
      correct: 0,
      explanation:
        "Если герой зашёл в стену на 2 единицы вбок и на 8 единиц вниз, то проще вытолкнуть его на 2 в сторону, чем на 8 вверх: иначе он «телепортируется» на неожиданное расстояние.",
    },
    {
      prompt: "Что сохраняется при упругом столкновении двух шаров?",
      options: [
        "Суммарный импульс (масса × скорость) и суммарная энергия движения",
        "Только цвет шаров",
        "Скорость каждого шара",
        "Ничего: они всегда останавливаются",
      ],
      correct: 0,
      explanation:
        "Из этих двух «законов сохранения» и получаются формулы для новых скоростей. Если часть энергии уходит в тепло и деформацию (удар неупругий), используют коэффициент упругости меньше 1.",
    },
    {
      prompt: "Что произойдёт, если лёгкий шар ударит в очень тяжёлый неподвижный?",
      options: [
        "Лёгкий отскочит назад почти с той же скоростью, а тяжёлый почти не сдвинется",
        "Тяжёлый улетит, а лёгкий останется на месте",
        "Оба остановятся",
        "Оба полетят вперёд с одинаковой скоростью",
      ],
      correct: 0,
      explanation:
        "Такой тяжёлый предмет по сути стена. Именно поэтому для отскока от неподвижных стен можно использовать простую формулу `−v × e`: стена с бесконечной массой не двигается.",
    },
  ],
};
