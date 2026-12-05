import type { Lesson } from "@/content/schema";

export const motion: Lesson = {
  id: "game-motion",
  slug: "motion",
  title: "Движение: скорость, ускорение, гравитация",
  summary: "Как заставить предметы двигаться по законам физики: разгон, трение, прыжок и падение.",
  minutes: 55,
  tasks: [
    {
      id: "game-motion-1",
      type: "code",
      language: "javascript",
      title: "Один шаг движения",
      prompt: `Тело описывается объектом \`{ x, y, vx, vy }\`: положение (\`x\`, \`y\`) и скорость (\`vx\`, \`vy\`). Напишите \`stepBody(body, ax, ay, dt)\`:
один шаг движения с ускорением \`(ax, ay)\` за время \`dt\` секунд. Сначала обновите **скорость** (\`vx += ax * dt\`, то же для \`y\`),
и только потом **положение** уже с новой скоростью (\`x += vx * dt\`). Функция меняет переданное тело на месте.`,
      hints: [
        "Четыре строки: `body.vx += ax * dt; body.vy += ay * dt; body.x += body.vx * dt; body.y += body.vy * dt;`.",
        "Порядок важен: положение считается по уже обновлённой скорости.",
      ],
      starter: "function stepBody(body, ax, ay, dt) {\n  // Ваш код\n}\n",
      solution: `function stepBody(body, ax, ay, dt) {
  body.vx += ax * dt;
  body.vy += ay * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`,
      tests: [
        {
          name: "Ускорение сначала меняет скорость, затем положение",
          code: "const body = { x: 0, y: 0, vx: 0, vy: 0 }; stepBody(body, 2, -10, 0.5); expect(body).toEqual({ x: 0.5, y: -2.5, vx: 1, vy: -5 });",
        },
        {
          name: "Без ускорения скорость сохраняется",
          code: "const body = { x: 1, y: 2, vx: 4, vy: -2 }; stepBody(body, 0, 0, 0.25); expect(body).toEqual({ x: 2, y: 1.5, vx: 4, vy: -2 });",
        },
        {
          name: "Свободное падение: скорость растёт на каждом шаге",
          code: "const body = { x: 0, y: 0, vx: 0, vy: 0 }; for (let i = 0; i < 4; i++) stepBody(body, 0, -8, 0.25); expect(body.vy).toBe(-8); expect(body.y).toBe(-5);",
        },
      ],
    },
    {
      id: "game-motion-2",
      type: "code",
      language: "javascript",
      title: "Разгон, трение и предел скорости",
      prompt: `Герой не должен ни мгновенно срываться с места, ни мгновенно останавливаться. Напишите \`updatePlayer(player, input, dt)\` для объекта \`{ x, vx }\`,
где \`input\` равно \`-1\` (влево), \`0\` (клавиши отпущены) или \`1\` (вправо). Константы \`ACCEL\`, \`FRICTION\` и \`MAX_SPEED\` уже объявлены. Порядок действий:
1. Если \`input\` не ноль: ускоряем, \`vx += input * ACCEL * dt\`.
2. Если ноль: трение. Скорость уменьшается по модулю на \`FRICTION * dt\`, **но не переходит через ноль** (если скорость меньше этой величины, она становится равной 0).
3. Скорость ограничивается диапазоном от \`-MAX_SPEED\` до \`MAX_SPEED\`.
4. Положение меняется: \`x += vx * dt\`.`,
      hints: [
        "Для трения: `const drop = FRICTION * dt;`, затем `Math.abs(vx) <= drop ? 0 : vx - Math.sign(vx) * drop`.",
        "Ограничение: `Math.max(-MAX_SPEED, Math.min(MAX_SPEED, vx))`.",
      ],
      starter: `const ACCEL = 40;
const FRICTION = 30;
const MAX_SPEED = 10;

function updatePlayer(player, input, dt) {
  // Ваш код
}
`,
      solution: `const ACCEL = 40;
const FRICTION = 30;
const MAX_SPEED = 10;

function updatePlayer(player, input, dt) {
  if (input !== 0) {
    player.vx += input * ACCEL * dt;
  } else {
    const drop = FRICTION * dt;
    player.vx = Math.abs(player.vx) <= drop ? 0 : player.vx - Math.sign(player.vx) * drop;
  }

  player.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, player.vx));
  player.x += player.vx * dt;
}
`,
      tests: [
        {
          name: "Разгон вправо: скорость растёт постепенно",
          code: "const player = { x: 0, vx: 0 }; updatePlayer(player, 1, 0.125); expect(player.vx).toBe(5); expect(player.x).toBe(0.625);",
        },
        {
          name: "Разгон влево",
          code: "const player = { x: 0, vx: 0 }; updatePlayer(player, -1, 0.125); expect(player.vx).toBe(-5); expect(player.x).toBe(-0.625);",
        },
        {
          name: "Скорость не превышает максимум",
          code: "const player = { x: 0, vx: 0 }; for (let i = 0; i < 3; i++) updatePlayer(player, 1, 0.125); expect(player.vx).toBe(10); expect(player.x).toBe(3.125);",
        },
        {
          name: "Трение замедляет и останавливает вправо",
          code: "const player = { x: 0, vx: 10 }; const speeds = []; for (let i = 0; i < 4; i++) { updatePlayer(player, 0, 0.125); speeds.push(player.vx); } expect(speeds).toEqual([6.25, 2.5, 0, 0]);",
        },
        {
          name: "Трение не разворачивает героя при движении влево",
          code: "const player = { x: 0, vx: -10 }; const speeds = []; for (let i = 0; i < 4; i++) { updatePlayer(player, 0, 0.125); speeds.push(player.vx); } expect(speeds).toEqual([-6.25, -2.5, 0, 0]);",
        },
      ],
    },
    {
      id: "game-motion-3",
      type: "code",
      language: "javascript",
      title: "Сопротивление воздуха",
      prompt: `Часто скорость нужно гасить пропорционально: чем быстрее движение, тем сильнее торможение (воздух, вода). Самый простой способ \`speed *= 0.9\` в каждом кадре
**зависит от частоты кадров**: на 144 Гц объект затормозит гораздо быстрее, чем на 60 Гц. Верная формула использует экспоненту:
\`speed * Math.exp(-drag * dt)\`. Напишите \`applyDrag(speed, drag, dt)\`, которая возвращает новую скорость по этой формуле.`,
      hints: [
        "Одна строка: `return speed * Math.exp(-drag * dt);`.",
        "Два шага по `dt / 2` дают такой же результат, как один шаг `dt`: экспонента умеет «складывать» время.",
      ],
      starter: "function applyDrag(speed, drag, dt) {\n  // Верните новую скорость\n}\n",
      solution: `function applyDrag(speed, drag, dt) {
  return speed * Math.exp(-drag * dt);
}
`,
      tests: [
        {
          name: "Скорость 10, сопротивление 2, шаг 0,1 с — около 8,19",
          code: "expect(applyDrag(10, 2, 0.1)).toBeCloseTo(8.1873, 3);",
        },
        {
          name: "Два коротких шага равны одному длинному",
          code: "const twoSteps = applyDrag(applyDrag(10, 2, 0.05), 2, 0.05); expect(twoSteps).toBeCloseTo(applyDrag(10, 2, 0.1), 10);",
        },
        {
          name: "Без сопротивления скорость не меняется",
          code: "expect(applyDrag(7, 0, 0.5)).toBe(7);",
        },
        {
          name: "Знак скорости сохраняется",
          code: "expect(applyDrag(-10, 2, 0.1)).toBeCloseTo(-8.1873, 3);",
        },
        {
          name: "Даже при огромном сопротивлении скорость не меняет знак",
          code: "const result = applyDrag(5, 100, 1); expect(result).toBeGreaterThanOrEqual(0); expect(result).toBeLessThan(5);",
        },
      ],
    },
    {
      id: "game-motion-4",
      type: "code",
      language: "javascript",
      title: "Расчёт прыжка шагами",
      prompt: `Проверим формулы на практике. Тело стартует с земли (\`y = 0\`) со скоростью \`v0\` вверх (ось Y направлена вверх), а гравитация \`gravity\` (положительное число) тянет его вниз.
Напишите \`simulateJump(v0, gravity, dt)\`: моделируйте движение шагами \`dt\`. На каждом шаге: сначала \`vy -= gravity * dt\`, затем \`y += vy * dt\`, затем \`time += dt\`, и запоминайте наибольшую высоту \`peak\`.
Цикл заканчивается, когда \`y\` стала \`<= 0\`. Верните \`{ peak, airtime }\`: наибольшую высоту и время полёта.`,
      hints: [
        "Используйте `do { ... } while (y > 0);`: в самом начале `y` равна 0, поэтому первый шаг нужно сделать до проверки.",
        "Наибольшую высоту обновляйте на каждом шаге: `peak = Math.max(peak, y);`.",
      ],
      starter: `function simulateJump(v0, gravity, dt) {
  let y = 0;
  let vy = v0;
  let time = 0;
  let peak = 0;

  // Ваш код: повторяйте шаги, пока тело не вернётся на землю

  return { peak, airtime: time };
}
`,
      solution: `function simulateJump(v0, gravity, dt) {
  let y = 0;
  let vy = v0;
  let time = 0;
  let peak = 0;

  do {
    vy -= gravity * dt;
    y += vy * dt;
    time += dt;
    peak = Math.max(peak, y);
  } while (y > 0);

  return { peak, airtime: time };
}
`,
      tests: [
        {
          name: "При v0 = 10 и g = 20 высота около 2,5, а полёт около 1 с",
          code: "const result = simulateJump(10, 20, 0.001); expect(result.peak).toBeCloseTo(2.5, 1); expect(result.airtime).toBeCloseTo(1, 1);",
        },
        {
          name: "Вдвое большая начальная скорость даёт вчетверо большую высоту",
          code: "const low = simulateJump(10, 20, 0.001).peak; const high = simulateJump(20, 20, 0.001).peak; expect(high / low).toBeCloseTo(4, 1);",
        },
        {
          name: "Чем сильнее гравитация, тем короче прыжок",
          code: "expect(simulateJump(10, 40, 0.001).airtime).toBeLessThan(simulateJump(10, 20, 0.001).airtime);",
        },
      ],
    },
    {
      id: "game-motion-5",
      type: "number",
      title: "Высота подброшенного мяча",
      prompt: `Мяч подбросили вверх с начальной скоростью 12 м/с. Ускорение свободного падения в нашей модели равно 10 м/с². На какую наибольшую высоту (в метрах) поднимется мяч?
Подсказка: на подъёме скорость падает от 12 до 0, значит, средняя скорость равна 6 м/с, а подъём длится 12 ÷ 10 секунды.`,
      answer: 7.2,
      tolerance: 0.05,
      explanation:
        "Подъём длится 12 ÷ 10 = 1,2 секунды. Средняя скорость на подъёме равна 6 м/с, поэтому высота = 6 × 1,2 = 7,2 м. Общая формула: v0² ÷ (2 × g) = 144 ÷ 20 = 7,2. Весь полёт займёт 2,4 секунды: столько же на спуск.",
    },
  ],
  quiz: [
    {
      prompt: "Чем ускорение отличается от скорости?",
      options: [
        "Скорость показывает, как быстро меняется положение, а ускорение: как быстро меняется скорость",
        "Это одно и то же",
        "Ускорение измеряется в метрах, а скорость в секундах",
        "Скорость бывает только положительной",
      ],
      correct: 0,
      explanation:
        "Педаль газа задаёт ускорение, спидометр показывает скорость, а километровый столб рядом — положение. Каждая следующая величина получается накоплением предыдущей.",
    },
    {
      prompt: "Почему в шаге движения сначала обновляют скорость, а потом положение?",
      options: [
        "Так движение получается устойчивее и ближе к настоящему, чем при использовании старой скорости",
        "Так просто короче писать",
        "Так требует браузер",
        "Порядок не имеет никакого значения",
      ],
      correct: 0,
      explanation:
        "Такой способ называют полунеявным методом Эйлера. Он чуть-чуть точнее простого и не «раскачивает» систему: на нём построено большинство игровых физических движков.",
    },
    {
      prompt:
        "Как изменится наибольшая высота прыжка, если вдвое увеличить начальную скорость (гравитация та же)?",
      options: ["Вырастет вчетверо", "Вырастет вдвое", "Не изменится", "Уменьшится вдвое"],
      correct: 0,
      explanation:
        "Высота равна v0² ÷ (2g): скорость стоит в квадрате. Вдвое быстрее подпрыгнули, вчетверо выше взлетели. Время полёта растёт только вдвое.",
    },
    {
      prompt: "Что плохого в строке `speed *= 0.9` в каждом кадре для торможения?",
      options: [
        "Торможение за секунду зависит от частоты кадров: на 144 Гц объект остановится намного быстрее, чем на 60 Гц",
        "Скорость станет отрицательной",
        "Строка не работает в браузере",
        "Ничего плохого: так делают везде",
      ],
      correct: 0,
      explanation:
        "За секунду на 60 Гц скорость умножится на 0,9 шестьдесят раз, на 144 Гц — сто сорок четыре раза. Формула с экспонентой и `dt` даёт одинаковое торможение на любом экране.",
    },
    {
      prompt: "Почему в играх гравитацию часто делают сильнее настоящей?",
      options: [
        "Чтобы прыжок ощущался быстрым и отзывчивым: настоящая гравитация для масштаба игрового мира выглядит «плавающей»",
        "Потому что в играх другая планета",
        "Потому что компьютеры не умеют считать малые числа",
        "Это ошибка разработчиков",
      ],
      correct: 0,
      explanation:
        "Игровая физика служит ощущениям. Дизайнер сначала решает, как высоко и как быстро должен прыгать герой, и подбирает под это гравитацию и начальную скорость прыжка.",
    },
  ],
};
