import type { Lesson } from "@/content/schema";

export const stateEvents: Lesson = {
  id: "web-state-events",
  slug: "state-events",
  title: "Состояние и события",
  summary: "Как заставить компонент помнить данные и менять экран в ответ на действия человека.",
  minutes: 50,
  tasks: [
    {
      id: "web-state-events-1",
      type: "code",
      language: "jsx",
      title: "Счётчик",
      prompt: `Напишите компонент \`Counter\`. Он показывает число в элементе \`output\` (в начале — 0) и три кнопки:
- \`button\` с классом \`plus\` — увеличивает число на 1;
- \`button\` с классом \`minus\` — уменьшает на 1;
- \`button\` с классом \`reset\` — сбрасывает на 0.

Число должно храниться в состоянии (\`useState\`).`,
      hints: [
        'Создайте состояние: `const [count, setCount] = useState(0);`. Не забудьте `import { useState } from "react";`.',
        "Обработчик нажатия передают в `onClick`: `<button onClick={() => setCount(count + 1)}>`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction Counter() {\n  // Ваш код\n}\n',
      solution: `import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <output>{count}</output>
      <button className="plus" onClick={() => setCount(count + 1)}>+1</button>
      <button className="minus" onClick={() => setCount(count - 1)}>−1</button>
      <button className="reset" onClick={() => setCount(0)}>Сброс</button>
    </div>
  );
}
`,
      tests: [
        {
          name: "В начале счёт равен 0",
          code: 'const view = await render(Counter); expect(view.text("output")).toBe("0");',
        },
        {
          name: "Кнопка плюс увеличивает счёт",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".plus"); expect(view.text("output")).toBe("2");',
        },
        {
          name: "Кнопка минус уменьшает счёт",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".minus"); await view.click(".minus"); expect(view.text("output")).toBe("-1");',
        },
        {
          name: "Кнопка сброса возвращает 0",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".reset"); expect(view.text("output")).toBe("0");',
        },
      ],
    },
    {
      id: "web-state-events-2",
      type: "code",
      language: "jsx",
      title: "Секрет под кнопкой",
      prompt: `Компонент \`Secret\` показывает кнопку \`button\`. Пока секрет скрыт, на кнопке написано «Показать»,
а абзаца с секретом на странице нет. После нажатия появляется абзац \`p\` с классом \`secret\` и текстом
«Секрет: 42», а кнопка меняет подпись на «Скрыть». Ещё одно нажатие снова прячет секрет.`,
      hints: [
        "Состояние может быть логическим: `const [isOpen, setIsOpen] = useState(false);`.",
        "Переключить на противоположное: `setIsOpen(!isOpen)`.",
        'Показать абзац по условию: `{isOpen && <p className="secret">…</p>}`.',
      ],
      starter: 'import { useState } from "react";\n\nfunction Secret() {\n  // Ваш код\n}\n',
      solution: `import { useState } from "react";

function Secret() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Скрыть" : "Показать"}</button>
      {isOpen && <p className="secret">Секрет: 42</p>}
    </div>
  );
}
`,
      tests: [
        {
          name: "Вначале секрета нет, на кнопке «Показать»",
          code: 'const view = await render(Secret); expect(view.findAll(".secret")).toHaveLength(0); expect(view.text("button")).toBe("Показать");',
        },
        {
          name: "После нажатия секрет виден",
          code: 'const view = await render(Secret); await view.click("button"); expect(view.text(".secret")).toBe("Секрет: 42"); expect(view.text("button")).toBe("Скрыть");',
        },
        {
          name: "Второе нажатие снова прячет секрет",
          code: 'const view = await render(Secret); await view.click("button"); await view.click("button"); expect(view.findAll(".secret")).toHaveLength(0); expect(view.text("button")).toBe("Показать");',
        },
      ],
    },
    {
      id: "web-state-events-3",
      type: "code",
      language: "jsx",
      title: "Живое приветствие",
      prompt: `Компонент \`LiveGreeting\` содержит поле ввода \`input\` и абзац \`p\`. Пока поле пустое, в абзаце
написано «Введите имя». Как только человек печатает, абзац показывает «Привет, <то, что введено>!».
Поле должно быть **управляемым**: его значение берётся из состояния.`,
      hints: [
        'Состояние для текста: `const [name, setName] = useState("");`.',
        "У управляемого поля два атрибута: `value={name}` и `onChange={(event) => setName(event.target.value)}`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction LiveGreeting() {\n  // Ваш код\n}\n',
      solution: `import { useState } from "react";

function LiveGreeting() {
  const [name, setName] = useState("");

  return (
    <div>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <p>{name === "" ? "Введите имя" : \`Привет, \${name}!\`}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "Вначале подсказка «Введите имя»",
          code: 'const view = await render(LiveGreeting); expect(view.text("p")).toBe("Введите имя");',
        },
        {
          name: "Приветствие меняется по мере набора",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Лена"); expect(view.text("p")).toBe("Привет, Лена!"); await view.type("input", "Лев"); expect(view.text("p")).toBe("Привет, Лев!");',
        },
        {
          name: "Поле показывает введённое значение",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Ада"); expect(view.find("input").value).toBe("Ада");',
        },
        {
          name: "Если стереть имя, снова просит ввести его",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Ада"); await view.type("input", ""); expect(view.text("p")).toBe("Введите имя");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Почему для счётчика недостаточно обычной переменной `let count = 0`?",
      options: [
        "Обычные переменные нельзя менять",
        "Изменение обычной переменной не заставляет React перерисовать компонент, и при перерисовке она сбросится",
        "В React нельзя использовать `let`",
        "Обычные переменные работают медленнее",
      ],
      correct: 1,
      explanation:
        "Компонент — функция, которая при каждой перерисовке выполняется заново. Состояние хранится у React между вызовами и умеет сообщать об изменении.",
    },
    {
      prompt: "Что возвращает вызов `useState(0)`?",
      options: [
        "Только текущее значение",
        "Массив из двух элементов: текущее значение и функцию для его изменения",
        "Функцию, которая прибавляет 1",
        "Объект с полями `value` и `set`",
      ],
      correct: 1,
      explanation:
        "Поэтому записывают `const [count, setCount] = useState(0)`: первое имя — значение, второе — функция, которая его меняет.",
    },
    {
      prompt: "Что произойдёт после вызова `setCount(count + 1)`?",
      options: [
        "Переменная `count` мгновенно изменится в текущем вызове функции",
        "React запомнит новое значение и заново вызовет компонент, чтобы обновить экран",
        "Страница полностью перезагрузится",
        "Ничего: нужно ещё вызвать `render()`",
      ],
      correct: 1,
      explanation:
        "Функция-сеттер ставит компонент в очередь на перерисовку. При следующем вызове `count` уже будет новым.",
    },
    {
      prompt: "Как правильно подписаться на нажатие кнопки в React?",
      options: [
        "`<button onClick={() => setCount(1)}>`",
        '`<button onclick="setCount(1)">`',
        "`<button click={setCount(1)}>`",
        "`<button onClick={setCount(1)}>`",
      ],
      correct: 0,
      explanation:
        "В `onClick` передают **функцию**. Запись `onClick={setCount(1)}` вызовет сеттер прямо при отрисовке, и приложение зациклится.",
    },
    {
      prompt: "Как обновить массив в состоянии?",
      options: [
        "Вызвать `items.push(x)` и затем `setItems(items)`",
        "Создать новый массив: `setItems([...items, x])`",
        "Просто поменять `items[0] = x`",
        "Так делать нельзя: в состоянии нельзя хранить массивы",
      ],
      correct: 1,
      explanation:
        "React замечает изменение, только когда ему отдают **новое** значение. Мутация старого массива остаётся незамеченной.",
    },
  ],
};
