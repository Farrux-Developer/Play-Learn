import type { Level } from "@/content/world-schema";

export const variables: Level = {
  id: "world-web-variables",
  slug: "variables",
  title: "Мост из переменных",
  goal: "Хранить значения в переменных `let` и `const` и менять то, что можно менять.",
  lessonId: "web-variables-types",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Теперь не CSS, а JavaScript — язык, на котором страница думает и считает. Программа — это команды, которые выполняются по порядку, сверху вниз.",
    },
    {
      type: "say",
      text: "Переменная — коробка с именем, куда кладут значение. `let length = 4;` значит: создай коробку `length` и положи в неё число 4.",
    },
    {
      type: "say",
      text: 'Содержимое коробки `let` можно поменять позже. `const` — коробка с пломбой: значение кладут один раз. Текст, то есть строку, пишут в кавычках: `"teal"`.',
    },
    {
      type: "try",
      text: "Команда `buildBridge(length, color)` строит мост из `length` досок цвета `color`. Нажмите, и я построю мост из двух досок.",
      button: 'buildBridge(2, "teal")',
      scene: {
        planks: ["solid", "solid", "missing", "missing", "missing", "missing"],
        plankColors: ["teal", "teal", null, null, null, null],
      },
    },
  ],
  challenges: [
    {
      id: "world-web-variables-1",
      kind: "code",
      title: "Две коробки",
      goal: 'Объявите `let length` со значением `6`: столько досок нужно до острова. И `const color` с любым цветом в кавычках, например `"teal"`.',
      success: "Мост построен из шести досок вашего цвета.",
      hints: [
        "Какое слово создаёт коробку, содержимое которой ещё может измениться, а какое — коробку с пломбой?",
        "Строка `buildBridge(length, color);` берёт значения из двух коробок. Существуют ли они, если выше их никто не объявил?",
        "Чем число отличается от текста при записи: какое из значений берут в кавычки, а какое нет?",
      ],
      starter: "// Объявите переменные length и color\n\nbuildBridge(length, color);\n",
      solution: 'let length = 6;\nconst color = "teal";\n\nbuildBridge(length, color);\n',
      tests: [
        { name: "В length число 6", code: "expect(length).toBe(6);" },
        { name: "В color строка", code: 'expect(typeof color).toBe("string");' },
        {
          name: "Мост из шести досок",
          code: 'expect(commands).toEqual([{ type: "bridge", length: 6, color }]);',
        },
      ],
    },
    {
      id: "world-web-variables-2",
      kind: "code",
      title: "Ещё три доски",
      goal: "В `planks` всего 3 доски, мост короток. Не трогая первую строку, добавьте ещё 3: положите в `planks` новое значение. Ради интереса попробуйте изменить и `color` — и прочитайте ошибку.",
      success: "В `planks` шесть досок, цвет остался оранжевым, мост дошёл до острова.",
      hints: [
        "Можно ли положить новое значение в коробку, созданную через `let`? А через `const`?",
        "Чтобы получить на три больше, от чего надо отталкиваться: от числа 3 или от того, что уже лежит в `planks`?",
        "Знак `=` в программе значит не «равно», а «положить в коробку». Что окажется справа от него, если положить нужно старое значение плюс три?",
      ],
      starter:
        'let planks = 3;\nconst color = "orange";\n\n// Добавьте ещё 3 доски, изменив planks\n\nbuildBridge(planks, color);\n',
      solution:
        'let planks = 3;\nconst color = "orange";\n\nplanks = planks + 3;\n\nbuildBridge(planks, color);\n',
      tests: [
        { name: "В planks шесть досок", code: "expect(planks).toBe(6);" },
        { name: "Цвет остался orange", code: 'expect(color).toBe("orange");' },
        {
          name: "Мост из шести оранжевых досок",
          code: 'expect(commands).toEqual([{ type: "bridge", length: 6, color: "orange" }]);',
        },
      ],
    },
  ],
};
