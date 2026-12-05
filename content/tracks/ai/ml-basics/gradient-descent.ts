import type { Lesson } from "@/content/schema";

export const gradientDescent: Lesson = {
  id: "ai-gradient-descent",
  slug: "gradient-descent",
  title: "Градиентный спуск",
  summary: "Как найти лучшие параметры, делая маленькие шаги вниз по склону ошибки.",
  minutes: 50,
  tasks: [
    {
      id: "ai-gradient-descent-1",
      type: "code",
      language: "javascript",
      title: "Спускаемся в яму",
      prompt: `Найдём минимум функции \`f(x) = (x − 3)²\`. Её производная — \`2 · (x − 3)\`: она показывает,
куда функция растёт. Напишите \`descend(start, learningRate, steps)\`: начните с \`x = start\` и \`steps\` раз
сделайте шаг \`x = x − learningRate · производная\`. Верните итоговое \`x\`.`,
      hints: [
        "В цикле на каждом шаге: `const slope = 2 * (x - 3); x = x - learningRate * slope;`.",
        "Переменная `x` должна быть объявлена через `let`, потому что она меняется.",
      ],
      starter: "function descend(start, learningRate, steps) {\n  // Ваш код\n}\n",
      solution: `function descend(start, learningRate, steps) {
  let x = start;
  for (let i = 0; i < steps; i++) {
    const slope = 2 * (x - 3);
    x = x - learningRate * slope;
  }

  return x;
}
`,
      tests: [
        {
          name: "Со старта 0 спускаемся к 3",
          code: "expect(descend(0, 0.1, 100)).toBeCloseTo(3, 3);",
        },
        {
          name: "Со старта 10 тоже приходим к 3",
          code: "expect(descend(10, 0.1, 100)).toBeCloseTo(3, 3);",
        },
        { name: "Ноль шагов — остаёмся на месте", code: "expect(descend(7, 0.1, 0)).toBe(7);" },
        {
          name: "Слишком большой шаг уводит всё дальше",
          code: "expect(Math.abs(descend(0, 1.1, 10) - 3)).toBeGreaterThan(10);",
        },
      ],
    },
    {
      id: "ai-gradient-descent-2",
      type: "code",
      language: "javascript",
      title: "Градиент ошибки прямой",
      prompt: `Для модели \`y = w · x + b\` и среднеквадратичной ошибки градиент (то есть «в какую сторону и как круто
растёт ошибка») считается по формулам, где \`err = (w · x + b) − y\` для каждой точки, а \`n\` — число точек:
- \`dw = (2 / n) · Σ(err · x)\`;
- \`db = (2 / n) · Σ(err)\`.

Напишите \`gradients(w, b, xs, ys)\`, которая возвращает \`{ dw, db }\`.`,
      hints: [
        "Заведите две суммы `sumW` и `sumB` и пройдите по точкам циклом.",
        "На каждой точке: `const err = w * xs[i] + b - ys[i]; sumW += err * xs[i]; sumB += err;`.",
        "В конце умножьте обе суммы на `2 / n`.",
      ],
      starter: "function gradients(w, b, xs, ys) {\n  // Верните { dw, db }\n}\n",
      solution: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}
`,
      tests: [
        {
          name: "Прямая y = 0 для точек на y = 2x",
          code: "const { dw, db } = gradients(0, 0, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(-18.6667, 3); expect(db).toBeCloseTo(-8, 5);",
        },
        {
          name: "У идеальной прямой градиент нулевой",
          code: "const { dw, db } = gradients(2, 0, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(0, 8); expect(db).toBeCloseTo(0, 8);",
        },
        {
          name: "Смешанный случай",
          code: "const { dw, db } = gradients(1, 1, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(-5.3333, 3); expect(db).toBeCloseTo(-2, 5);",
        },
      ],
    },
    {
      id: "ai-gradient-descent-3",
      type: "code",
      language: "javascript",
      title: "Обучение прямой по шагам",
      prompt: `Соберите всё вместе. Функция \`gradients\` уже написана. Допишите \`trainLine(xs, ys, learningRate, epochs)\`:
начните с \`w = 0\`, \`b = 0\` и \`epochs\` раз сделайте шаг: вычислите градиент и сдвиньте параметры против него
(\`w -= learningRate · dw\`, \`b -= learningRate · db\`). Верните \`{ w, b }\`.`,
      hints: [
        "Внутри цикла: `const { dw, db } = gradients(w, b, xs, ys);`.",
        "Минус в обновлении — главное: мы идём **против** градиента, вниз по склону ошибки.",
      ],
      starter: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}

function trainLine(xs, ys, learningRate, epochs) {
  // Верните { w, b }
}
`,
      solution: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}

function trainLine(xs, ys, learningRate, epochs) {
  let w = 0;
  let b = 0;
  for (let epoch = 0; epoch < epochs; epoch++) {
    const { dw, db } = gradients(w, b, xs, ys);
    w -= learningRate * dw;
    b -= learningRate * db;
  }

  return { w, b };
}
`,
      tests: [
        {
          name: "Находит прямую y = 2x + 1",
          code: "const { w, b } = trainLine([0, 1, 2, 3, 4], [1, 3, 5, 7, 9], 0.05, 3000); expect(w).toBeCloseTo(2, 1); expect(b).toBeCloseTo(1, 1);",
        },
        {
          name: "Находит убывающую прямую y = −3x + 20",
          code: "const { w, b } = trainLine([0, 1, 2, 3, 4], [20, 17, 14, 11, 8], 0.05, 4000); expect(w).toBeCloseTo(-3, 1); expect(b).toBeCloseTo(20, 1);",
        },
        {
          name: "Без шагов параметры остаются нулевыми",
          code: "expect(trainLine([1, 2], [3, 4], 0.1, 0)).toEqual({ w: 0, b: 0 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что показывает градиент?",
      options: [
        "В какую сторону и как круто растёт функция ошибки при изменении параметров",
        "Сколько осталось примеров",
        "Количество ошибок в данных",
        "Имя лучшей модели",
      ],
      correct: 0,
      explanation:
        "Градиент — «направление в горку». Двигаясь в противоположную сторону, мы идём вниз, то есть уменьшаем ошибку.",
    },
    {
      prompt: "Какую формулу используют на каждом шаге градиентного спуска?",
      options: [
        "`параметр = параметр + скорость · градиент`",
        "`параметр = параметр − скорость · градиент`",
        "`параметр = градиент`",
        "`параметр = параметр · 2`",
      ],
      correct: 1,
      explanation:
        "Градиент указывает, где ошибка растёт, поэтому из параметра его вычитают: мы идём вниз, а не вверх.",
    },
    {
      prompt: "Что произойдёт, если скорость обучения слишком большая?",
      options: [
        "Модель обучится быстрее и точнее",
        "Шаги будут «перепрыгивать» минимум, и ошибка может расти",
        "Ничего: скорость не влияет на результат",
        "Градиент станет нулевым",
      ],
      correct: 1,
      explanation:
        "Это как бежать вниз по склону слишком широкими прыжками: можно перелететь дно и оказаться на противоположном склоне выше, чем начали.",
    },
    {
      prompt: "Что произойдёт, если скорость обучения слишком маленькая?",
      options: [
        "Модель никогда не сойдётся к минимуму: градиент пропадёт",
        "Обучение будет очень медленным: нужно много шагов",
        "Ошибка начнёт расти",
        "Модель сломается",
      ],
      correct: 1,
      explanation:
        "Маленькие шаги надёжны, но дорога вниз занимает много времени. Подбор скорости — одна из главных практических задач.",
    },
    {
      prompt: "Что такое эпоха в обучении?",
      options: [
        "Один полный проход по всем обучающим примерам",
        "Год, когда была создана модель",
        "Размер одного шага",
        "Количество параметров",
      ],
      correct: 0,
      explanation:
        "Модель обычно обучают десятки и сотни эпох: после каждой параметры немного улучшаются.",
    },
  ],
};
