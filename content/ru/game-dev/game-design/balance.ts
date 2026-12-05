import type { Lesson } from "@/content/schema";

export const balance: Lesson = {
  id: "game-balance",
  slug: "balance",
  title: "Баланс: числа и кривые сложности",
  summary:
    "Как подобрать числа, чтобы игра была честной: рост сложности, цены улучшений и «камень, ножницы, бумага».",
  minutes: 50,
  tasks: [
    {
      id: "game-balance-1",
      type: "code",
      language: "javascript",
      title: "Здоровье врагов по уровням",
      prompt: `Сложность в играх обычно растёт не по прямой, а ускоряясь: на каждом уровне враги крепче на фиксированный процент.
Напишите \`enemyHealth(level, base = 50, growth = 1.15)\`: здоровье врага на уровне \`level\` (уровни считаются с 1) —
\`base × growth^(level − 1)\`, **округлённое** до целого (\`Math.round\`). На первом уровне здоровье равно \`base\`.`,
      hints: [
        "Степень в JavaScript — оператор `**`: `growth ** (level - 1)`.",
        "Значения по умолчанию записывают в скобках: `function enemyHealth(level, base = 50, growth = 1.15)`.",
      ],
      starter: "function enemyHealth(level, base = 50, growth = 1.15) {\n  // Ваш код\n}\n",
      solution: `function enemyHealth(level, base = 50, growth = 1.15) {
  return Math.round(base * growth ** (level - 1));
}
`,
      tests: [
        { name: "Первый уровень — базовое здоровье", code: "expect(enemyHealth(1)).toBe(50);" },
        {
          name: "Рост на 15% за уровень (66 = 50 × 1,15², 87 = 50 × 1,15⁴)",
          code: "expect(enemyHealth(3)).toBe(66); expect(enemyHealth(5)).toBe(87); expect(enemyHealth(10)).toBe(176);",
        },
        { name: "Свои настройки роста", code: "expect(enemyHealth(3, 100, 2)).toBe(400);" },
      ],
    },
    {
      id: "game-balance-2",
      type: "code",
      language: "javascript",
      title: "Огонь, трава и вода",
      prompt: `В игре три стихии, которые побеждают друг друга по кругу: **огонь** сжигает **траву**, **трава** впитывает
**воду**, **вода** гасит **огонь**. Одинаковые стихии — ничья. Напишите \`elementDuel(first, second)\`: она получает названия стихий
(\`"огонь"\`, \`"трава"\`, \`"вода"\`) и возвращает \`"first"\`, если победила первая, \`"second"\`, если вторая, и \`"draw"\` при ничьей.

Такая «замкнутая» схема, где нет самой сильной стихии, называется **нетранзитивным балансом**.`,
      hints: [
        'Удобно записать, кого кто побеждает, в объекте: `{ огонь: "трава", трава: "вода", вода: "огонь" }`.',
        "Если `beats[first] === second`, побеждает первая; если `beats[second] === first` — вторая.",
      ],
      starter:
        'function elementDuel(first, second) {\n  // Верните "first", "second" или "draw"\n}\n',
      solution: `function elementDuel(first, second) {
  const beats = { "огонь": "трава", "трава": "вода", "вода": "огонь" };
  if (first === second) return "draw";

  return beats[first] === second ? "first" : "second";
}
`,
      tests: [
        {
          name: "Огонь побеждает траву",
          code: 'expect(elementDuel("огонь", "трава")).toBe("first"); expect(elementDuel("трава", "огонь")).toBe("second");',
        },
        {
          name: "Трава побеждает воду",
          code: 'expect(elementDuel("трава", "вода")).toBe("first"); expect(elementDuel("вода", "трава")).toBe("second");',
        },
        {
          name: "Вода побеждает огонь",
          code: 'expect(elementDuel("вода", "огонь")).toBe("first"); expect(elementDuel("огонь", "вода")).toBe("second");',
        },
        {
          name: "Одинаковые стихии — ничья",
          code: 'for (const element of ["огонь", "трава", "вода"]) { expect(elementDuel(element, element)).toBe("draw"); }',
        },
      ],
    },
    {
      id: "game-balance-3",
      type: "code",
      language: "javascript",
      title: "Цены улучшений",
      prompt: `Улучшения в играх дорожают с каждым разом, чтобы игрок не скупил всё сразу. Напишите две функции:
- \`upgradeCost(level, base, growth)\`: цена улучшения с номером \`level\` (счёт с **0**: первое улучшение стоит \`base\`):
\`Math.round(base × growth^level)\`;
- \`upgradesAffordable(coins, base, growth)\`: сколько улучшений **подряд** (с нулевого) игрок может купить на \`coins\` монет.
Покупайте по порядку, пока хватает денег.`,
      hints: [
        "`upgradeCost` — одна строка: `Math.round(base * growth ** level)`.",
        "Во втором задании заведите `let level = 0;` и повторяйте цикл: пока `coins >= upgradeCost(level, base, growth)`, вычитайте цену и увеличивайте `level`.",
      ],
      starter:
        "function upgradeCost(level, base, growth) {\n  // Ваш код\n}\n\nfunction upgradesAffordable(coins, base, growth) {\n  // Ваш код\n}\n",
      solution: `function upgradeCost(level, base, growth) {
  return Math.round(base * growth ** level);
}

function upgradesAffordable(coins, base, growth) {
  let level = 0;
  let money = coins;
  while (money >= upgradeCost(level, base, growth)) {
    money -= upgradeCost(level, base, growth);
    level += 1;
  }

  return level;
}
`,
      tests: [
        {
          name: "Цены растут: 10, 15, 23, 34, 51",
          code: "expect([0, 1, 2, 3, 4].map((level) => upgradeCost(level, 10, 1.5))).toEqual([10, 15, 23, 34, 51]);",
        },
        {
          name: "На 60 монет можно купить три улучшения",
          code: "expect(upgradesAffordable(60, 10, 1.5)).toBe(3);",
        },
        {
          name: "Границы: денег не хватает и хватает ровно",
          code: "expect(upgradesAffordable(9, 10, 1.5)).toBe(0); expect(upgradesAffordable(25, 10, 1.5)).toBe(2); expect(upgradesAffordable(82, 10, 1.5)).toBe(4);",
        },
        { name: "Без денег — ничего", code: "expect(upgradesAffordable(0, 10, 1.5)).toBe(0);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое игровой баланс?",
      options: [
        "Подбор правил и чисел так, чтобы игра была честной, интересной и вызывала у игрока чувство справедливости",
        "Равное количество уровней и героев",
        "Способ сделать игру лёгкой для всех",
        "Количество кадров в секунду",
      ],
      correct: 0,
      explanation:
        "Баланс — не «всё одинаково», а «ничто не ломает игру и каждый выбор имеет смысл». Игрок должен чувствовать, что победа зависит от его решений.",
    },
    {
      prompt: "Почему здоровье врагов обычно растёт по экспоненте, а не на фиксированное число?",
      options: [
        "Умения игрока тоже растут ускоренно: прокачка и снаряжение, и враги должны оставаться достойным вызовом",
        "Так проще считать",
        "Экспоненциальные числа красивее выглядят",
        "Это требование движка",
      ],
      correct: 0,
      explanation:
        "Если враги будут крепнуть медленно, игрок быстро их обгонит и заскучает. Рост на процент удерживает сложность вровень с развитием героя.",
    },
    {
      prompt: "Что такое «источники и стоки» в игровой экономике?",
      options: [
        "Источники добавляют игроку ресурсы (награды), стоки забирают их (покупки, ремонт); их соотношение определяет, не обесценятся ли ресурсы",
        "Реки и озёра на карте",
        "Серверы и клиенты",
        "Файлы и папки",
      ],
      correct: 0,
      explanation:
        "Если источников больше стоков, монеты копятся и теряют ценность (инфляция). Если стоков больше, игрок нищает. Баланс между ними — основа экономики игры.",
    },
    {
      prompt: "Зачем нужен нетранзитивный баланс («камень — ножницы — бумага»)?",
      options: [
        "Чтобы не было единственного лучшего выбора: каждый вариант силён против одного и слаб против другого",
        "Чтобы сделать игру короче",
        "Чтобы выигрывал всегда тот, кто ходит первым",
        "Чтобы упростить код",
      ],
      correct: 0,
      explanation:
        "Если один вариант сильнее всех, все выбирают только его, а остальные теряют смысл. Замкнутая схема сохраняет разнообразие.",
    },
    {
      prompt: "Что лучше всего помогает подобрать числа баланса?",
      options: [
        "Расчёты в таблице и проверка на настоящих игроках (плейтесты), а затем правки по результатам",
        "Выбор чисел наугад и надежда на удачу",
        "Копирование чисел из чужой игры без проверки",
        "Только мнение разработчика",
      ],
      correct: 0,
      explanation:
        "Таблица показывает, как числа ведут себя в теории, а игроки — как они ощущаются на практике. Расхождение между ними и есть материал для настройки.",
    },
  ],
};
