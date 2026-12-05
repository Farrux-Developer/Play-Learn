import type { Lesson } from "@/content/schema";

export const loopTimestep: Lesson = {
  id: "game-loop-timestep",
  slug: "loop-timestep",
  title: "Игровой цикл и шаг времени",
  summary:
    "Как устроено «сердце» игры: цикл из ввода, обновления и рисования, и почему физику считают с фиксированным шагом.",
  minutes: 50,
  tasks: [
    {
      id: "game-loop-timestep-1",
      type: "code",
      language: "javascript",
      title: "Защита от огромной паузы",
      prompt: `Если игрок переключился на другую вкладку или компьютер на секунду «задумался», то следующий \`delta\` (время с прошлого кадра) может оказаться огромным: например, 5 секунд.
Физика, которая попытается «догнать» такое время, сломается. Напишите \`clampDelta(delta, maxDelta)\`: она возвращает \`delta\`, но **не больше** \`maxDelta\` и **не меньше нуля**
(отрицательное время бывает, если отметки времени пришли не по порядку).`,
      hints: [
        "Верхняя граница: `Math.min(delta, maxDelta)`. Нижняя: `Math.max(0, ...)`.",
        "Можно соединить: `Math.max(0, Math.min(delta, maxDelta))`.",
      ],
      starter: "function clampDelta(delta, maxDelta) {\n  // Ваш код\n}\n",
      solution: `function clampDelta(delta, maxDelta) {
  return Math.max(0, Math.min(delta, maxDelta));
}
`,
      tests: [
        {
          name: "Обычный кадр остаётся как есть",
          code: "expect(clampDelta(0.016, 0.25)).toBe(0.016);",
        },
        {
          name: "Огромная пауза обрезается до максимума",
          code: "expect(clampDelta(5, 0.25)).toBe(0.25);",
        },
        {
          name: "Отрицательное время превращается в ноль",
          code: "expect(clampDelta(-1, 0.25)).toBe(0);",
        },
        {
          name: "Значение ровно на границе допустимо",
          code: "expect(clampDelta(0.25, 0.25)).toBe(0.25); expect(clampDelta(0, 0.25)).toBe(0);",
        },
      ],
    },
    {
      id: "game-loop-timestep-2",
      type: "code",
      language: "javascript",
      title: "Копилка времени",
      prompt: `Напишите \`createFixedLoop(step, update)\`. Она возвращает функцию \`tick(delta)\`, которую вызывают в каждом кадре.
В «копилку» времени (переменная \`accumulator\`) добавляется \`delta\`. Пока там накопилось **не меньше одного шага** (\`accumulator >= step\`),
вызывайте \`update(step)\` и вычитайте \`step\` из копилки. Функция \`tick\` возвращает **долю шага, оставшуюся в копилке**: \`accumulator / step\`
(число от 0 до 1; её используют, чтобы рисовать плавно).`,
      hints: [
        "Цикл: `while (accumulator >= step) { update(step); accumulator -= step; }`.",
        "Не забудьте `accumulator += delta;` до цикла и `return accumulator / step;` после него.",
      ],
      starter: `function createFixedLoop(step, update) {
  let accumulator = 0;

  return function tick(delta) {
    // Ваш код
  };
}
`,
      solution: `function createFixedLoop(step, update) {
  let accumulator = 0;

  return function tick(delta) {
    accumulator += delta;
    while (accumulator >= step) {
      update(step);
      accumulator -= step;
    }

    return accumulator / step;
  };
}
`,
      tests: [
        {
          name: "Накопленное время делится на целые шаги",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.3125); expect(calls).toEqual([0.125, 0.125]);",
        },
        {
          name: "Остаток переходит на следующий кадр",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.3125); tick(0.0625); expect(calls).toHaveLength(3);",
        },
        {
          name: "Короткий кадр не вызывает обновления",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.0625); expect(calls).toEqual([]);",
        },
        {
          name: "Возвращается доля шага, оставшаяся в копилке",
          code: "const tick = createFixedLoop(0.125, () => {}); expect(tick(0.1875)).toBeCloseTo(0.5, 10); expect(tick(0.0625)).toBeCloseTo(0, 10);",
        },
        {
          name: "Секунда времени даёт восемь шагов по 0,125",
          code: "let count = 0; const tick = createFixedLoop(0.125, () => { count += 1; }); tick(1); expect(count).toBe(8);",
        },
      ],
    },
    {
      id: "game-loop-timestep-3",
      type: "number",
      title: "Сколько шагов догонять",
      prompt: `Игра подвисла на целых 0,5 секунды. Шаг физики равен 1/60 секунды, а значение \`delta\` ограничено сверху числом \`maxDelta = 0.25\` секунды.
Сколько раз игровой цикл вызовет \`update\` в этом кадре?`,
      answer: 15,
      explanation:
        "Из подвисших 0,5 секунды цикл учтёт только 0,25: 0,25 ÷ (1/60) = 15 шагов. Без ограничения было бы 30 шагов подряд, и если каждый занимает много времени, игра подвисла бы ещё сильнее. Это и есть «спираль смерти».",
    },
    {
      id: "game-loop-timestep-4",
      type: "code",
      language: "javascript",
      title: "Рисуем между шагами",
      prompt: `Физика обновляется шагами, а кадры рисуются в другие моменты. Чтобы движение было плавным, рисуют не последнее состояние, а точку **между** прошлым и текущим:
Напишите \`interpolatePosition(previous, current, alpha)\`. Она принимает два положения \`{ x, y }\` и число \`alpha\` от 0 до 1 и возвращает **новый** объект \`{ x, y }\`:
при \`alpha = 0\` это \`previous\`, при \`alpha = 1\` — \`current\`, а при промежуточных значениях — точка по пути между ними.
Формула для каждой координаты: \`previous + (current - previous) * alpha\`. Исходные объекты менять нельзя.`,
      hints: [
        "Вернуть нужно объект: `return { x: ..., y: ... };`.",
        "Для x: `previous.x + (current.x - previous.x) * alpha`; для y так же.",
      ],
      starter:
        "function interpolatePosition(previous, current, alpha) {\n  // Верните новый объект { x, y }\n}\n",
      solution: `function interpolatePosition(previous, current, alpha) {
  return {
    x: previous.x + (current.x - previous.x) * alpha,
    y: previous.y + (current.y - previous.y) * alpha,
  };
}
`,
      tests: [
        {
          name: "alpha = 0 — прошлое положение",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 0)).toEqual({ x: 0, y: 10 });",
        },
        {
          name: "alpha = 1 — текущее положение",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 1)).toEqual({ x: 8, y: 6 });",
        },
        {
          name: "alpha = 0,25 — четверть пути",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 0.25)).toEqual({ x: 2, y: 9 });",
        },
        {
          name: "Исходные объекты не изменяются",
          code: "const previous = { x: 1, y: 2 }; const current = { x: 5, y: 6 }; const result = interpolatePosition(previous, current, 0.5); expect(previous).toEqual({ x: 1, y: 2 }); expect(current).toEqual({ x: 5, y: 6 }); expect(result).not.toBe(previous); expect(result).not.toBe(current);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Из каких повторяющихся шагов состоит игровой цикл?",
      options: [
        "Ввод (что нажал игрок), обновление (изменение мира) и рисование (показ на экране)",
        "Загрузка, сохранение и выход",
        "Только рисование",
        "Меню, настройки и титры",
      ],
      correct: 0,
      explanation:
        "Цикл повторяется десятки раз в секунду. Благодаря ему мир «живёт» сам: враги двигаются, таймеры тикают, а игрок может в любой момент вмешаться.",
    },
    {
      prompt: "В чём главное преимущество физики с фиксированным шагом?",
      options: [
        "Результат расчётов одинаков на любом компьютере и при любой частоте кадров",
        "Игра работает быстрее",
        "Не нужно рисовать кадры",
        "Не нужна память",
      ],
      correct: 0,
      explanation:
        "Если шаги всегда одной длины, физика ведёт себя одинаково и предсказуемо: можно повторить запись игры, исключить «проваливание» сквозь стены при больших паузах и честно сравнивать результаты игроков.",
    },
    {
      prompt: "Что такое «спираль смерти» в игровом цикле?",
      options: [
        "Расчёт одного шага занимает дольше его длительности: копилка времени растёт, цикл делает всё больше шагов и тормозит ещё сильнее",
        "Враг, который преследует игрока по кругу",
        "Ошибка в рисовании",
        "Название режима сложности",
      ],
      correct: 0,
      explanation:
        "Лечится ограничением `delta`: игра замедлится, но не зависнет. Это обычное решение: лучше пусть мир на мгновение пойдёт медленнее, чем компьютер встанет.",
    },
    {
      prompt: "Для чего при рисовании используют долю шага `alpha` из копилки?",
      options: [
        "Чтобы нарисовать положение между прошлым и текущим шагами физики и движение выглядело плавным",
        "Чтобы изменить цвета",
        "Чтобы сохранить игру",
        "Чтобы замедлить время",
      ],
      correct: 0,
      explanation:
        "Частота мониторов (60, 144 Гц) редко совпадает с частотой физики. Без интерполяции объекты двигались бы рывками: то на два шага, то на ноль за кадр.",
    },
    {
      prompt: "Как поставить игру на паузу при таком цикле?",
      options: [
        "Перестать вызывать обновление (и пополнять копилку), продолжая рисовать кадры",
        "Остановить браузер",
        "Обнулить все объекты",
        "Удалить сцену",
      ],
      correct: 0,
      explanation:
        "Рисование остаётся: меню паузы нужно показывать. А мир замирает, потому что `update` не вызывается. Замедление времени получается умножением `delta` на число меньше единицы.",
    },
  ],
};
