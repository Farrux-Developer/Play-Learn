import type { Lesson } from "@/content/schema";

export const listsConditions: Lesson = {
  id: "web-lists-conditions",
  slug: "lists-conditions",
  title: "Списки и условный рендеринг",
  summary:
    "Как показать на странице массив данных и как скрывать и менять части интерфейса по условию.",
  minutes: 45,
  tasks: [
    {
      id: "web-lists-conditions-1",
      type: "code",
      language: "jsx",
      title: "Список фруктов",
      prompt: `Компонент \`FruitList\` получает массив строк \`fruits\` и возвращает маркированный список \`ul\`,
в котором на каждый фрукт приходится один пункт \`li\`. Не забудьте задать каждому пункту
уникальный \`key\` — сам фрукт подойдёт.`,
      hints: [
        "Превратить массив в массив элементов умеет `map`: `fruits.map((fruit) => <li>{fruit}</li>)`.",
        "Ключ — это атрибут `key` у элемента внутри `map`: `<li key={fruit}>…</li>`.",
      ],
      starter: "function FruitList({ fruits }) {\n  // Верните список\n}\n",
      solution: `function FruitList({ fruits }) {
  return (
    <ul>
      {fruits.map((fruit) => (
        <li key={fruit}>{fruit}</li>
      ))}
    </ul>
  );
}
`,
      tests: [
        {
          name: "Каждому фрукту — свой пункт",
          code: 'const view = await render(FruitList, { fruits: ["яблоко", "груша", "слива"] }); expect(view.findAll("ul > li").map((li) => li.textContent)).toEqual(["яблоко", "груша", "слива"]);',
        },
        {
          name: "У каждого пункта есть уникальный key",
          code: 'const items = findElements(FruitList({ fruits: ["яблоко", "груша"] }), "li"); expect(items.map((li) => li.key)).toEqual(["яблоко", "груша"]);',
        },
        {
          name: "Пустой массив даёт пустой список",
          code: 'const view = await render(FruitList, { fruits: [] }); expect(view.findAll("li")).toHaveLength(0);',
        },
      ],
    },
    {
      id: "web-lists-conditions-2",
      type: "code",
      language: "jsx",
      title: "Входящие сообщения",
      prompt: `Компонент \`Inbox\` получает массив строк \`messages\`:
- если он пуст, возвращает абзац \`p\` с классом \`empty\` и текстом «Новых сообщений нет»;
- иначе возвращает заголовок \`h2\` с текстом «Сообщений: N» (N — сколько их) и список \`ul\`
с одним \`li\` на сообщение.`,
      hints: [
        "Проверку выполняют до разметки: `if (messages.length === 0) { return <p …>…</p>; }`.",
        "Количество можно подставить в заголовок: `<h2>Сообщений: {messages.length}</h2>`.",
        "Фрагмент `<>…</>` позволяет вернуть заголовок и список рядом, не добавляя лишнего элемента.",
      ],
      starter: "function Inbox({ messages }) {\n  // Ваш код\n}\n",
      solution: `function Inbox({ messages }) {
  if (messages.length === 0) {
    return <p className="empty">Новых сообщений нет</p>;
  }

  return (
    <>
      <h2>Сообщений: {messages.length}</h2>
      <ul>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </>
  );
}
`,
      tests: [
        {
          name: "Пустой ящик: сообщение «Новых сообщений нет»",
          code: 'const view = await render(Inbox, { messages: [] }); expect(view.text("p.empty")).toBe("Новых сообщений нет"); expect(view.findAll("ul")).toHaveLength(0);',
        },
        {
          name: "Есть сообщения: заголовок и список",
          code: 'const view = await render(Inbox, { messages: ["Привет", "Как дела?"] }); expect(view.text("h2")).toBe("Сообщений: 2"); expect(view.findAll("li").map((li) => li.textContent)).toEqual(["Привет", "Как дела?"]); expect(view.findAll(".empty")).toHaveLength(0);',
        },
      ],
    },
    {
      id: "web-lists-conditions-3",
      type: "code",
      language: "jsx",
      title: "Значок статуса",
      prompt: `Компонент \`StatusBadge\` получает булево свойство \`isOnline\` и необязательное \`typing\`.
Он возвращает \`span\` с классом \`badge\`:
- если \`isOnline\` истинно, к классу добавляется \`online\`, а текст — «В сети»;
- иначе добавляется \`offline\`, а текст — «Не в сети».

Когда \`typing\` истинно, после текста показывается \`<em className="typing">печатает…</em>\`.`,
      hints: [
        "Выбор из двух вариантов удобно записать тернарным оператором: `условие ? значение1 : значение2`.",
        "«Показать, только если…» записывают как `{typing && <em>…</em>}`.",
        'Класс собирают из строк: `className={isOnline ? "badge online" : "badge offline"}`.',
      ],
      starter: "function StatusBadge({ isOnline, typing }) {\n  // Ваш код\n}\n",
      solution: `function StatusBadge({ isOnline, typing }) {
  return (
    <span className={isOnline ? "badge online" : "badge offline"}>
      {isOnline ? "В сети" : "Не в сети"}
      {typing && <em className="typing">печатает…</em>}
    </span>
  );
}
`,
      tests: [
        {
          name: "Человек в сети",
          code: 'const view = await render(StatusBadge, { isOnline: true }); expect(view.findAll("span.badge.online")).toHaveLength(1); expect(view.text("span.badge")).toBe("В сети");',
        },
        {
          name: "Человек не в сети",
          code: 'const view = await render(StatusBadge, { isOnline: false }); expect(view.findAll("span.badge.offline")).toHaveLength(1); expect(view.text("span.badge")).toBe("Не в сети");',
        },
        {
          name: "Пометка «печатает…» появляется только по свойству",
          code: 'const quiet = await render(StatusBadge, { isOnline: true }); expect(quiet.findAll(".typing")).toHaveLength(0); const busy = await render(StatusBadge, { isOnline: true, typing: true }); expect(busy.text(".typing")).toBe("печатает…");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как вывести массив данных в виде элементов разметки?",
      options: [
        "Вызвать `map` и вернуть для каждого элемента разметку",
        "Написать `{массив}` — React сам разберётся",
        "Использовать цикл `for` прямо внутри JSX",
        "Это невозможно",
      ],
      correct: 0,
      explanation:
        "`map` превращает массив данных в массив элементов. React умеет выводить такие массивы.",
    },
    {
      prompt: "Для чего нужен атрибут `key` у элементов списка?",
      options: [
        "Чтобы окрасить элементы в разные цвета",
        "Чтобы React мог отличать элементы друг от друга при изменениях списка",
        "Чтобы запретить удаление элементов",
        "Чтобы задать порядок сортировки",
      ],
      correct: 1,
      explanation:
        "По ключу React понимает, какой элемент добавили, удалили или сдвинули, и обновляет только нужные.",
    },
    {
      prompt: "Что обычно НЕ советуют использовать в качестве `key`?",
      options: [
        "Уникальный идентификатор из данных",
        "Номер элемента в массиве, если список может меняться",
        "Уникальное имя пользователя",
        "Артикул товара",
      ],
      correct: 1,
      explanation:
        "Если элементы добавляют, удаляют или переставляют, индексы сдвигаются, и React путает, какой элемент какой. Берите стабильный идентификатор.",
    },
    {
      prompt: "Что показывает запись `{isAdmin && <AdminPanel />}`?",
      options: [
        "`AdminPanel` — всегда",
        "`AdminPanel` — только если `isAdmin` истинно",
        "`AdminPanel` — только если `isAdmin` ложно",
        "Ошибку: так писать нельзя",
      ],
      correct: 1,
      explanation:
        "Оператор `&&` вернёт правую часть, только если левая — истина. Иначе в разметке не появится ничего.",
    },
    {
      prompt: "Как записать «одно или другое» прямо внутри JSX?",
      options: [
        '`{if (a) "да" else "нет"}`',
        '`{a ? "да" : "нет"}`',
        '`{a switch "да"}`',
        '`{either(a, "да", "нет")}`',
      ],
      correct: 1,
      explanation:
        "В фигурных скобках допустимы только выражения, а `if` — оператор. Для выбора из двух значений служит тернарный оператор `? :`.",
    },
  ],
};
