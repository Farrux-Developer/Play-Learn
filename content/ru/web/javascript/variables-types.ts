import type { Lesson } from "@/content/schema";

export const variablesTypes: Lesson = {
  id: "web-variables-types",
  slug: "variables-types",
  title: "Переменные и типы данных",
  summary: "Как программа запоминает значения и чем числа отличаются от строк.",
  minutes: 40,
  tasks: [
    {
      id: "web-variables-types-1",
      type: "code",
      language: "javascript",
      title: "Карточка участника",
      prompt: `Объявите три переменные:
- \`userName\` — строка с любым именем;
- \`age\` — число лет;
- \`isStudent\` — \`true\` или \`false\`.`,
      hints: [
        'Для значений, которые не будут меняться, используйте `const`: `const city = "Казань";`.',
        "Строка пишется в кавычках, а число и `true`/`false` — без кавычек.",
      ],
      starter: "// Объявите переменные ниже\n",
      solution: 'const userName = "Лена";\nconst age = 27;\nconst isStudent = true;\n',
      tests: [
        {
          name: "userName — непустая строка",
          code: 'expect(typeof userName).toBe("string"); expect(userName.length).toBeGreaterThan(0);',
        },
        { name: "age — число", code: 'expect(typeof age).toBe("number");' },
        { name: "isStudent — true или false", code: 'expect(typeof isStudent).toBe("boolean");' },
      ],
    },
    {
      id: "web-variables-types-2",
      type: "code",
      language: "javascript",
      title: "Считаем покупку",
      prompt: `Цена одной тетради — в переменной \`price\`, их количество — в \`count\`.
Положите в переменную \`total\` стоимость всей покупки, а в \`message\` — строку вида
«К оплате: 270 руб.». Число в строке должно браться из \`total\`.`,
      hints: [
        "Умножение записывается звёздочкой: `const total = price * count;`.",
        "Подставить значение в строку можно в обратных кавычках: `` `К оплате: ${total} руб.` ``.",
      ],
      starter: "const price = 45;\nconst count = 6;\n\n// Объявите total и message\n",
      solution:
        "const price = 45;\nconst count = 6;\n\nconst total = price * count;\nconst message = `К оплате: ${total} руб.`;\n",
      tests: [
        { name: "total равен цене, умноженной на количество", code: "expect(total).toBe(270);" },
        { name: "message собран из total", code: 'expect(message).toBe("К оплате: 270 руб.");' },
      ],
    },
    {
      id: "web-variables-types-3",
      type: "code",
      language: "javascript",
      title: "Число из строки",
      prompt: `Пользователь ввёл свой возраст, и программа получила **строку** \`"19"\`.
Превратите её в число и положите в \`ageNumber\`. Затем в \`nextAge\` положите возраст
через год и выведите его в консоль через \`console.log\`.`,
      hints: [
        'Функция `Number("7")` превращает строку в число `7`.',
        'Если сложить строку и число без преобразования, получится склейка: `"19" + 1` даёт `"191"`.',
      ],
      starter: 'const input = "19";\n\n// Ваш код\n',
      solution:
        'const input = "19";\n\nconst ageNumber = Number(input);\nconst nextAge = ageNumber + 1;\nconsole.log(nextAge);\n',
      tests: [
        { name: "ageNumber — число 19", code: "expect(ageNumber).toBe(19);" },
        { name: "nextAge равен 20", code: "expect(nextAge).toBe(20);" },
        { name: "Возраст через год выведен в консоль", code: 'expect(logs).toContain("20");' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое переменная?",
      options: [
        "Именованное место, где программа хранит значение",
        "Кнопка на странице",
        "Ошибка, которая то появляется, то исчезает",
        "Файл с настройками браузера",
      ],
      correct: 0,
      explanation:
        "Переменная связывает имя со значением, чтобы к нему можно было обратиться позже.",
    },
    {
      prompt: "Чем `let` отличается от `const`?",
      options: [
        "`let` только для чисел, `const` только для строк",
        "Значение `let` можно присвоить заново, а `const` — нельзя",
        "`const` работает быстрее в 2 раза",
        "Ничем, это одно и то же",
      ],
      correct: 1,
      explanation:
        "`const` объявляет имя, которое всегда указывает на одно значение. Если значение должно меняться, берут `let`.",
    },
    {
      prompt: 'Какой тип у значения `"42"`?',
      options: ["`number`", "`boolean`", "`string`", "`undefined`"],
      correct: 2,
      explanation: "Кавычки делают из цифр строку. Число пишут без кавычек: `42`.",
    },
    {
      prompt: 'Что получится в результате `"2" + 3`?',
      options: ["Число `5`", 'Строка `"23"`', "Ошибка", "Число `23`"],
      correct: 1,
      explanation: "Если одно из слагаемых — строка, `+` склеивает значения в строку.",
    },
    {
      prompt:
        "Что выведет этот код?\n```\nlet score = 10;\nscore = score + 5;\nconsole.log(score);\n```",
      options: ["`10`", "`5`", "`15`", "`score + 5`"],
      correct: 2,
      explanation:
        "Сначала вычисляется правая часть (`10 + 5`), затем результат записывается обратно в `score`.",
    },
  ],
};
