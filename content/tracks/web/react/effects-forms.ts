import type { Lesson } from "@/content/schema";

export const effectsForms: Lesson = {
  id: "web-effects-forms",
  slug: "effects-forms",
  title: "Эффекты, формы и мини-приложение",
  summary: "Как выполнять действия вне разметки и собрать из изученного рабочий список дел.",
  minutes: 55,
  tasks: [
    {
      id: "web-effects-forms-1",
      type: "code",
      language: "jsx",
      title: "Заголовок вкладки",
      prompt: `Компонент \`TitleSync\` хранит число нажатий (в начале 0) и показывает кнопку с классом \`more\`.
Каждое нажатие увеличивает число. При любом изменении числа **заголовок вкладки**
(\`document.title\`) должен становиться «Нажатий: N».

Менять заголовок вкладки — это побочный эффект: делайте это в \`useEffect\`.`,
      hints: [
        'Эффект: `useEffect(() => { document.title = "Нажатий: " + count; }, [count]);`.',
        "Массив `[count]` в конце означает «запускай эффект после изменения `count`».",
      ],
      starter:
        'import { useEffect, useState } from "react";\n\nfunction TitleSync() {\n  // Ваш код\n}\n',
      solution: `import { useEffect, useState } from "react";

function TitleSync() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = \`Нажатий: \${count}\`;
  }, [count]);

  return (
    <button className="more" onClick={() => setCount(count + 1)}>
      Нажато {count}
    </button>
  );
}
`,
      tests: [
        {
          name: "Вначале заголовок «Нажатий: 0»",
          code: 'await render(TitleSync); expect(document.title).toBe("Нажатий: 0");',
        },
        {
          name: "Заголовок следует за числом нажатий",
          code: 'const view = await render(TitleSync); await view.click(".more"); await view.click(".more"); expect(document.title).toBe("Нажатий: 2");',
        },
      ],
    },
    {
      id: "web-effects-forms-2",
      type: "code",
      language: "jsx",
      title: "Секундомер с уборкой за собой",
      prompt: `Компонент \`Stopwatch\` получает свойство \`delay\` (по умолчанию 1000 миллисекунд) и показывает в
элементе \`output\` число секунд, начиная с 0. Каждые \`delay\` миллисекунд число увеличивается на 1.

Запустите таймер через \`setInterval\` внутри \`useEffect\` и **обязательно остановите** его, когда
компонент убирают со страницы: верните из эффекта функцию очистки с \`clearInterval\`.`,
      hints: [
        "Запускают таймер так: `const id = setInterval(() => { … }, delay);`.",
        "Функция, которую возвращает эффект, срабатывает при удалении компонента: `return () => clearInterval(id);`.",
        "Обновляйте число функцией: `setSeconds((current) => current + 1)`, так внутри таймера не устареет значение.",
      ],
      starter:
        'import { useEffect, useState } from "react";\n\nfunction Stopwatch({ delay = 1000 }) {\n  // Ваш код\n}\n',
      solution: `import { useEffect, useState } from "react";

function Stopwatch({ delay = 1000 }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((current) => current + 1);
    }, delay);

    return () => clearInterval(id);
  }, [delay]);

  return <output>{seconds}</output>;
}
`,
      tests: [
        {
          name: "Вначале на табло 0",
          code: 'const view = await render(Stopwatch); expect(view.text("output")).toBe("0");',
        },
        {
          name: "Число растёт каждые delay миллисекунд",
          code: 'const view = await render(Stopwatch, { delay: 5 }); await wait(150); expect(Number(view.text("output"))).toBeGreaterThanOrEqual(3);',
        },
        {
          name: "После удаления компонента таймер остановлен",
          code: "const view = await render(Stopwatch, { delay: 5 }); await view.unmount(); expect(activeTimers()).toBe(0);",
        },
      ],
    },
    {
      id: "web-effects-forms-3",
      type: "code",
      language: "jsx",
      title: "Мини-приложение «Список дел»",
      prompt: `Соберите приложение \`TodoApp\` из всего, что вы узнали:
- форма \`form\` с полем \`input\` (класс \`new-task\`) и кнопкой отправки;
- при отправке формы дело добавляется в конец списка, а поле очищается; пустые дела
(и состоящие из одних пробелов) не добавляются;
- список \`ul\`: на каждое дело — \`li\` с текстом и кнопкой \`button\` с классом \`remove\`, которая удаляет это дело;
- абзац \`p\` с классом \`total\` и текстом «Всего: N».`,
      hints: [
        "Понадобятся два состояния: текст в поле и массив дел. Дело удобно хранить объектом с уникальным `id`.",
        "В обработчике формы вызовите `event.preventDefault()`, проверьте `text.trim()` и добавьте дело: `setTasks([...tasks, { id: nextId, text }])`.",
        "Для уникальных идентификаторов подойдёт счётчик в состоянии либо `Date.now()` (в этом задании подойдёт и свой счётчик).",
        "Удаление: `setTasks(tasks.filter((task) => task.id !== id))`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction TodoApp() {\n  // Ваш код\n}\n',
      solution: `import { useState } from "react";

function TodoApp() {
  const [text, setText] = useState("");
  const [tasks, setTasks] = useState([]);
  const [nextId, setNextId] = useState(1);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed === "") return;

    setTasks([...tasks, { id: nextId, text: trimmed }]);
    setNextId(nextId + 1);
    setText("");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input className="new-task" value={text} onChange={(event) => setText(event.target.value)} />
        <button type="submit">Добавить</button>
      </form>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.text}
            <button className="remove" onClick={() => setTasks(tasks.filter((t) => t.id !== task.id))}>
              Удалить
            </button>
          </li>
        ))}
      </ul>
      <p className="total">Всего: {tasks.length}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "Вначале дел нет",
          code: 'const view = await render(TodoApp); expect(view.findAll("li")).toHaveLength(0); expect(view.text(".total")).toBe("Всего: 0");',
        },
        {
          name: "Дело добавляется, а поле очищается",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Купить хлеб"); await view.submit("form"); expect(view.findAll("li")).toHaveLength(1); expect(view.find("li").textContent).toContain("Купить хлеб"); expect(view.find(".new-task").value).toBe(""); expect(view.text(".total")).toBe("Всего: 1");',
        },
        {
          name: "Дела идут по порядку добавления",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Раз"); await view.submit("form"); await view.type(".new-task", "Два"); await view.submit("form"); const items = view.findAll("li"); expect(items[0].textContent).toContain("Раз"); expect(items[1].textContent).toContain("Два"); expect(view.text(".total")).toBe("Всего: 2");',
        },
        {
          name: "Пустые дела не добавляются",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "   "); await view.submit("form"); expect(view.findAll("li")).toHaveLength(0);',
        },
        {
          name: "Кнопка «Удалить» убирает именно это дело",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Раз"); await view.submit("form"); await view.type(".new-task", "Два"); await view.submit("form"); await view.click("li:first-child .remove"); const items = view.findAll("li"); expect(items).toHaveLength(1); expect(items[0].textContent).toContain("Два"); expect(view.text(".total")).toBe("Всего: 1");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое побочный эффект в React?",
      options: [
        "Ошибка, которая появляется в консоли",
        "Действие вне разметки: изменение заголовка страницы, таймер, запрос к серверу",
        "Анимация перехода между страницами",
        "Любое состояние компонента",
      ],
      correct: 1,
      explanation:
        "Рисование интерфейса должно зависеть только от данных. Всё, что затрагивает внешний мир, выносят в `useEffect`.",
    },
    {
      prompt: "Когда выполняется функция, переданная в `useEffect`?",
      options: [
        "До первой отрисовки компонента",
        "После того, как React отрисовал компонент на экране",
        "Только по нажатию кнопки",
        "Каждую секунду",
      ],
      correct: 1,
      explanation: "Эффект запускается после отрисовки, чтобы не задерживать показ интерфейса.",
    },
    {
      prompt: "Что означает пустой массив зависимостей: `useEffect(() => { … }, [])`?",
      options: [
        "Эффект не запустится никогда",
        "Эффект запустится один раз после первой отрисовки",
        "Эффект запускается после каждой отрисовки",
        "Эффект запустится дважды",
      ],
      correct: 1,
      explanation:
        "Массив перечисляет данные, от которых зависит эффект. Если он пуст, зависеть не от чего, поэтому эффект выполняется один раз.",
    },
    {
      prompt: "Зачем из эффекта возвращают функцию (`return () => clearInterval(id)`)?",
      options: [
        "Чтобы передать результат в компонент",
        "Чтобы «убрать за собой»: остановить таймер или отписаться, когда компонент удаляют",
        "Чтобы ускорить эффект",
        "Это обязательное требование синтаксиса",
      ],
      correct: 1,
      explanation:
        "Без очистки таймер продолжит работать после удаления компонента и будет менять то, чего уже нет.",
    },
    {
      prompt: "Что должен сделать обработчик отправки формы в React-приложении?",
      options: [
        "Ничего: форма сама обновит состояние",
        "Вызвать `event.preventDefault()`, чтобы страница не перезагрузилась, и обработать данные",
        "Вызвать `window.location.reload()`",
        "Удалить форму со страницы",
      ],
      correct: 1,
      explanation:
        "По умолчанию браузер отправляет форму на сервер и перезагружает страницу, а вместе с ней теряется состояние приложения.",
    },
  ],
};
