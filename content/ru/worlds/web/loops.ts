import type { Level } from "@/content/world-schema";

export const loops: Level = {
  id: "world-web-loops",
  slug: "loops",
  title: "Цикл-строитель",
  goal: "Повторять команды циклом `for` и выбирать, что сделать, условием `if`.",
  lessonId: "web-conditions-loops",
  scene: { gap: 8, slots: 8 },
  mentor: [
    {
      type: "say",
      text: "Восемь досок восемью одинаковыми строками — скучно. Цикл — команда «повтори»: он выполняет одни и те же строки много раз.",
    },
    {
      type: "say",
      text: "`for (let i = 0; i < 8; i++) { ... }` значит: заведи счётчик `i` с нуля; пока `i` меньше 8, выполняй то, что в фигурных скобках; после каждого раза прибавь к `i` единицу.",
    },
    {
      type: "try",
      text: "Команда `placePlank(i)` кладёт доску номер `i`. Доски считают с нуля. Нажмите, и я положу доску номер 0.",
      button: "placePlank(0)",
      scene: {
        planks: [
          "solid",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
        ],
      },
    },
    {
      type: "say",
      text: "Условие `if (...) { ... } else { ... }` выполняет первый блок, если вопрос в скобках верен, и второй — если нет. `i % 2 === 0` спрашивает, делится ли `i` на 2 без остатка, то есть чётное ли оно.",
    },
  ],
  challenges: [
    {
      id: "world-web-loops-1",
      kind: "code",
      title: "Восемь досок",
      goal: "Положите циклом доски с номерами от 0 до 7, по одной команде `placePlank` на каждый шаг.",
      success: "Восемь досок легли по порядку, от нулевой до седьмой.",
      hints: [
        "Сколько раз нужно повторить одну и ту же команду и какая конструкция умеет повторять?",
        "С какого числа начинается счётчик, если первая доска — номер 0, и при каком условии цикл должен остановиться после седьмой?",
        "Что меняется от доски к доске в команде `placePlank(...)` и как передать туда текущее значение счётчика?",
      ],
      starter: "// Положите доски с номерами от 0 до 7\nplacePlank(0);\n",
      solution: "for (let i = 0; i < 8; i++) {\n  placePlank(i);\n}\n",
      tests: [
        { name: "Восемь досок", code: "expect(commands.length).toBe(8);" },
        {
          name: "Номера от 0 до 7 по порядку",
          code: "expect(commands.map((command) => command.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);",
        },
      ],
    },
    {
      id: "world-web-loops-2",
      kind: "code",
      title: "Полосатый мост",
      goal: 'Сделайте мост полосатым: чётные доски цвета `"orange"`, нечётные — `"teal"`. Цвет передают вторым значением: `placePlank(i, "orange")`.',
      success: "Восемь досок чередуются: оранжевая, бирюзовая, оранжевая и так далее.",
      hints: [
        "Какая конструкция выполняет код, только если вопрос верен, и какая добавляет «иначе»?",
        "Как спросить у числа, чётное ли оно: что остаётся от деления чётного числа на 2?",
        "Внутри цикла нужны две разные команды. Как сделать, чтобы на каждом шаге срабатывала только одна из них?",
      ],
      starter:
        'for (let i = 0; i < 8; i++) {\n  // Чётные доски — "orange", нечётные — "teal"\n  placePlank(i);\n}\n',
      solution:
        'for (let i = 0; i < 8; i++) {\n  if (i % 2 === 0) {\n    placePlank(i, "orange");\n  } else {\n    placePlank(i, "teal");\n  }\n}\n',
      tests: [
        { name: "Восемь досок", code: "expect(commands.length).toBe(8);" },
        {
          name: "Чётные оранжевые, нечётные бирюзовые",
          code: 'expect(commands.map((command) => command.color)).toEqual(["orange", "teal", "orange", "teal", "orange", "teal", "orange", "teal"]);',
        },
      ],
    },
  ],
};
