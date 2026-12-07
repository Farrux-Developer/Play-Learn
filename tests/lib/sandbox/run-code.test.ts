import * as esbuild from "esbuild-wasm";
import { afterAll, describe, expect, it } from "vitest";
import type { TestCase } from "@/content/schema";
import { type CodeLanguage, compileSource } from "@/lib/sandbox/compile";
import { sandboxModules } from "@/lib/sandbox/modules";
import { runCodeTask } from "@/lib/sandbox/run-code";
import { sandboxRu } from "@/tests/helpers/messages";

afterAll(async () => {
  await esbuild.stop();
});

async function run(
  source: string,
  tests: TestCase[],
  options: { language?: CodeLanguage; html?: string; world?: boolean } = {},
) {
  const language = options.language ?? "javascript";
  const compiled = await compileSource(esbuild, source, language, sandboxRu);
  if (!compiled.ok) throw new Error(compiled.error);

  return runCodeTask(
    { compiled: compiled.code, language, tests, html: options.html, world: options.world },
    sandboxModules,
    sandboxRu,
  );
}

const one = (code: string): TestCase[] => [{ name: "проверка", code }];

describe("compileSource", () => {
  it("explains a syntax error with its place", async () => {
    const result = await compileSource(
      esbuild,
      "let a = 1;\nfunction f( {",
      "javascript",
      sandboxRu,
    );

    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toMatch(
      /^Синтаксическая ошибка в строке 2, столбце 14:\nfunction f\( \{\n/,
    );
  });
});

describe("runCodeTask with plain code", () => {
  const add = "function add(a, b) { return a + b; }";

  it("passes correct code", async () => {
    const outcome = await run(add, one("expect(add(2, 3)).toBe(5);"));

    expect(outcome).toEqual({
      passed: true,
      results: [{ name: "проверка", passed: true, logs: [] }],
      logs: [],
    });
  });

  it("reports each failed check and still runs the others", async () => {
    const outcome = await run("function add(a, b) { return a - b; }", [
      { name: "сложение", code: "expect(add(2, 3)).toBe(5);" },
      { name: "ноль", code: "expect(add(0, 0)).toBe(0);" },
    ]);

    expect(outcome.passed).toBe(false);
    expect(outcome.results.map((result) => result.passed)).toEqual([false, true]);
    expect(outcome.results[0]?.message).toBe("Ожидалось: 5\nПолучено: -1");
  });

  it("collects what the code prints, and lets tests read it", async () => {
    const outcome = await run(
      'console.log("Привет", 5, [1, 2]); console.warn({ a: true });',
      one('expect(logs).toEqual(["Привет 5 [1, 2]", "{ a: true }"]);'),
    );

    expect(outcome.passed).toBe(true);
    expect(outcome.logs).toEqual(["Привет 5 [1, 2]", "{ a: true }"]);
  });

  it("keeps what a function prints during a test with that test", async () => {
    const outcome = await run(
      'console.log("старт"); function say(x) { console.log("вызов", x); }',
      [
        { name: "a", code: "say(1);" },
        { name: "b", code: "say(2);" },
      ],
    );

    expect(outcome.logs).toEqual(["старт"]);
    expect(outcome.results.map((result) => result.logs)).toEqual([["вызов 1"], ["вызов 2"]]);
  });

  it("starts every test from a fresh run of the code", async () => {
    const outcome = await run("let count = 0; function next() { return ++count; }", [
      { name: "first", code: "expect(next()).toBe(1);" },
      { name: "second", code: "expect(next()).toBe(1);" },
    ]);

    expect(outcome.passed).toBe(true);
  });

  it("explains an error that stops the code itself", async () => {
    const outcome = await run("const total = price * 2;", one("expect(1).toBe(1);"));

    expect(outcome).toMatchObject({ passed: false, results: [] });
    expect(outcome.error).toMatch(/Не найдено имя «price»/);
  });

  it("explains a missing function", async () => {
    const outcome = await run("const a = 1;", one("expect(add(1, 2)).toBe(3);"));

    expect(outcome.results[0]?.message).toMatch(/Не найдено имя «add»/);
  });

  it("explains typical beginner mistakes", async () => {
    const constant = await run("const a = 1; a = 2;", one(""));
    const call = await run("const a = 1; a();", one(""));
    const property = await run("let user; user.name;", one(""));
    const stack = await run("function f() { f(); } f();", one(""));

    expect(constant.error).toMatch(/константу/);
    expect(call.error).toMatch(/не функция/);
    expect(property.error).toMatch(/свойство «name» у undefined/);
    expect(stack.error).toMatch(/вызывает саму себя/);
  });

  it("accepts TypeScript", async () => {
    const outcome = await run(
      "type User = { name: string };\nfunction greet(user: User): string { return user.name; }",
      one('expect(greet({ name: "Ада" })).toBe("Ада");'),
      { language: "typescript" },
    );

    expect(outcome.passed).toBe(true);
  });

  it("lets the learner use names that the sandbox also uses", async () => {
    const source = [
      "const prompt = 'p';",
      "const document = 'd';",
      "const alert = 'a';",
      "let module = 'm';",
      "function expect() { return prompt + document + alert + module; }",
    ].join("\n");

    const outcome = await run(source, one("expect(1).toBe(1);"));

    expect(outcome.passed).toBe(true);
  });

  it("waits for promises", async () => {
    const outcome = await run(
      "async function later(x) { await null; return x; }",
      one("await wait(1); expect(await later(4)).toBe(4);"),
    );

    expect(outcome.passed).toBe(true);
  });

  it("refuses a return outside a function", async () => {
    const outcome = await run("const a = 1;\nreturn a;", one(""));

    expect(outcome.error).toMatch(/return/);
  });

  it("offers only the modules of the sandbox", async () => {
    const outcome = await run('import fs from "node:fs";\nfs.x;', one(""));

    expect(outcome.error).toMatch(/Модуль «node:fs» недоступен/);
  });

  it("stops timers once a test is over", async () => {
    const outcome = await run(
      'setInterval(() => console.log("tick"), 1);',
      one("await wait(5); expect(logs.length).toBeGreaterThan(0);"),
    );

    expect(outcome.passed).toBe(true);
  });

  it("tells tests how many of the learner's timers are still waiting", async () => {
    const source = [
      "let id;",
      "function start() { id = setInterval(() => {}, 1); }",
      "function stop() { clearInterval(id); }",
      "function once() { setTimeout(() => {}, 1); }",
    ].join("\n");

    const outcome = await run(
      source,
      one(
        "start(); expect(activeTimers()).toBe(1); stop(); expect(activeTimers()).toBe(0); once(); await wait(20); expect(activeTimers()).toBe(0);",
      ),
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });

  it("reports an error thrown inside a timer", async () => {
    const outcome = await run("setTimeout(() => missing(), 0);", one("await wait(10);"));

    expect(outcome.passed).toBe(false);
    expect(outcome.results[0]?.message).toMatch(/Не найдено имя «missing»/);
  });

  it("gives Three.js to code that imports it", async () => {
    const outcome = await run(
      'import * as THREE from "three";\nconst point = new THREE.Vector3(1, 2, 3);',
      one(
        "expect(point).toBeInstanceOf(THREE.Vector3); expect(point.length()).toBeCloseTo(3.7417, 3);",
      ),
    );

    expect(outcome).toMatchObject({ passed: true });
  });
});

describe("runCodeTask with a page", () => {
  const html = '<button id="add">+</button><p id="count">0</p>';
  const counter = `
const button = document.querySelector("#add");
const output = document.getElementById("count");
let count = 0;
button.addEventListener("click", () => { count += 1; output.textContent = String(count); });`;

  it("runs the code against the page and lets tests click", async () => {
    const outcome = await run(
      counter,
      [
        {
          name: "два нажатия",
          code: 'await click("#add"); await click("#add"); expect(text("#count")).toBe("2");',
        },
        { name: "свежая страница", code: 'expect(text("#count")).toBe("0");' },
      ],
      { html },
    );

    expect(outcome.results.map((result) => result.message)).toEqual([undefined, undefined]);
    expect(outcome.passed).toBe(true);
  });

  it("names a missing element", async () => {
    const outcome = await run("", one('await click("#nope");'), { html });

    expect(outcome.results[0]?.message).toMatch(/Элемент «#nope» не найден/);
  });

  it("types into fields and submits forms like a browser", async () => {
    const outcome = await run(
      `const form = document.querySelector("form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  document.querySelector("#out").textContent =
    form.elements.namedItem("who").value + "|" + data.get("color") + "|" + data.get("agree");
});`,
      one(
        'await type("input[name=who]", "Лев"); await type("select", "red"); await click("input[type=checkbox]"); await click("button"); expect(text("#out")).toBe("Лев|red|on");',
      ),
      {
        html: '<form><input name="who"><select name="color"><option value="blue">b</option><option value="red">r</option></select><input type="checkbox" name="agree"><button>Ок</button></form><p id="out"></p>',
      },
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });

  it("presses keys", async () => {
    const outcome = await run(
      'document.addEventListener("keydown", (event) => console.log(event.key));',
      one('await press("body", "Enter"); expect(logs).toEqual(["Enter"]);'),
      { html: "" },
    );

    expect(outcome.passed).toBe(true);
  });

  it("reports an error thrown by an event listener", async () => {
    const outcome = await run(
      'document.querySelector("#add").addEventListener("click", () => boom());',
      one('await click("#add");'),
      { html },
    );

    expect(outcome.results[0]?.message).toMatch(/Не найдено имя «boom»/);
  });

  it("keeps localStorage and shows alerts in the console", async () => {
    const outcome = await run(
      'localStorage.setItem("k", "1"); alert("Сохранено " + window.localStorage.getItem("k"));',
      one('expect(logs).toEqual(["alert: Сохранено 1"]);'),
      { html: "" },
    );

    expect(outcome.passed).toBe(true);
  });
});

describe("runCodeTask with React", () => {
  const counter = `
import { useEffect, useState } from "react";

function Counter({ start = 0 }) {
  const [count, setCount] = useState(start);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  useEffect(() => { setTitle("Нажато: " + count); }, [count]);
  return (
    <div>
      <h1>{title}</h1>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <p>{name ? "Привет, " + name : "Как вас зовут?"}</p>
    </div>
  );
}`;
  const react = { language: "jsx" as const };

  it("renders with props and shows effects", async () => {
    const outcome = await run(
      counter,
      one(
        'const view = await render(Counter, { start: 5 }); expect(view.text("h1")).toBe("Нажато: 5");',
      ),
      react,
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });

  it("reacts to clicks and typing", async () => {
    const outcome = await run(
      counter,
      one(
        'const view = await render(Counter); await view.click("button"); await view.click("button"); expect(view.text("h1")).toBe("Нажато: 2"); await view.type("input", "Ада"); expect(view.text("p")).toBe("Привет, Ада"); expect(view.find("input").value).toBe("Ада");',
      ),
      react,
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });

  it("handles checkboxes, selects and form submission", async () => {
    const outcome = await run(
      `import { useState } from "react";
function Form() {
  const [done, setDone] = useState(false);
  const [color, setColor] = useState("blue");
  const [sent, setSent] = useState("");
  return (
    <form onSubmit={(event) => { event.preventDefault(); setSent(color + ":" + done); }}>
      <input type="checkbox" checked={done} onChange={(event) => setDone(event.target.checked)} />
      <select value={color} onChange={(event) => setColor(event.target.value)}>
        <option value="blue">b</option><option value="red">r</option>
      </select>
      <button type="submit">Ок</button>
      <output>{sent}</output>
    </form>
  );
}`,
      one(
        'const view = await render(Form); await view.click("input"); await view.type("select", "red"); await view.click("button"); expect(view.text("output")).toBe("red:true");',
      ),
      react,
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });

  it("lets tests inspect the elements a component returns, keys included", async () => {
    const outcome = await run(
      "function List({ items }) { return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>; }",
      one(
        'const items = findElements(List({ items: ["a", "b"] }), "li"); expect(items.map((li) => li.key)).toEqual(["a", "b"]);',
      ),
      react,
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });

  it("reports errors thrown while rendering or handling events", async () => {
    const outcome = await run(
      "function Broken() { return <p>{missing}</p>; }\nfunction Button() { return <button onClick={() => boom()}>x</button>; }",
      [
        { name: "render", code: "await render(Broken);" },
        { name: "click", code: 'const view = await render(Button); await view.click("button");' },
      ],
      react,
    );

    expect(outcome.results[0]?.message).toMatch(/Не найдено имя «missing»/);
    expect(outcome.results[1]?.message).toMatch(/Не найдено имя «boom»/);
  });

  it("accepts TSX", async () => {
    const outcome = await run(
      "function Title({ text }: { text: string }) { return <h1>{text}</h1>; }",
      one(
        'const view = await render(Title, { text: "Ok" }); expect(view.html()).toBe("<h1>Ok</h1>");',
      ),
      { language: "tsx" },
    );

    expect(outcome.results[0]?.message).toBeUndefined();
  });
});

describe("runCodeTask with the world API", () => {
  const loop = "for (let i = 0; i < 3; i++) placePlank(i);";

  it("records what the code asked the world to do, and lets tests read it", async () => {
    const outcome = await run(loop, one("expect(commands.length).toBe(3);"), { world: true });

    expect(outcome.passed).toBe(true);
    expect(outcome.commands).toEqual([
      { type: "plank", index: 0, color: null },
      { type: "plank", index: 1, color: null },
      { type: "plank", index: 2, color: null },
    ]);
  });

  it("starts every test with no commands", async () => {
    const tests = [
      { name: "первый", code: "expect(commands.length).toBe(3);" },
      { name: "второй", code: "expect(commands.length).toBe(3);" },
    ];

    expect((await run(loop, tests, { world: true })).passed).toBe(true);
  });

  it("keeps the recorded list out of the learner's reach", async () => {
    const tamper = [
      "placePlank(1);",
      "if (typeof commands !== 'undefined') {",
      "  for (let i = 0; i < 5000; i++) commands.push({ type: 'plank', index: 'zz', color: { a: 1 } });",
      "  commands.push(null, () => 1);",
      "}",
    ].join("\n");
    const outcome = await run(tamper, one("expect(commands.length).toBe(1);"), { world: true });

    expect(outcome.passed).toBe(true);
    expect(outcome.commands).toEqual([{ type: "plank", index: 1, color: null }]);
    expect(() => structuredClone(outcome)).not.toThrow();
  });

  it("is not there for other tasks", async () => {
    const outcome = await run(loop, one("expect(1).toBe(1);"));

    expect(outcome.passed).toBe(false);
    expect(outcome.error).toContain("placePlank");
    expect(outcome.commands).toBeUndefined();
  });
});
