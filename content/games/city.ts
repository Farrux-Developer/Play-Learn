// Coder City's missions: their code and their checks, the same in every language. The words are in
// content/<language>/games/city.ts. A mission's id is saved as progress: never rename one.

import type { CityMission, CodeMission, PageMission } from "@/content/city-schema";

const lines = (...rows: string[]) => `${rows.join("\n")}\n`;

const houses = (count: number, indent = "  ") =>
  Array.from({ length: count }, () => `${indent}<div class="house"></div>`);

// The town of the Paint Quarter: three houses and a tower.
const town = lines(
  '<main class="town">',
  '  <div class="house"></div>',
  '  <div class="house"></div>',
  '  <div class="tower"></div>',
  '  <div class="house"></div>',
  "</main>",
);

const street = (count: number) => lines('<main class="street">', ...houses(count), "</main>");

// A ready-made palette makes the three regions distinct even before the CSS lessons.
const foundationStyle = lines(
  "#city { display: grid; justify-items: center; align-content: center; gap: 12px; }",
  "header, main, footer { box-sizing: border-box; border-radius: 10px; color: #fff1a8; }",
  "header { width: 170px; height: 72px; background: #ed8458; }",
  "main { width: 300px; height: 103px; background: #489fe4; }",
  "footer { width: 220px; height: 56px; background: #41baa0; }",
);

const ruins: PageMission[] = [
  {
    id: "city-foundations",
    world: "ruins",
    kind: "page",
    edits: ["html"],
    starter: { html: lines("<header></header>"), css: foundationStyle },
    solution: {
      html: lines("<header></header>", "<main></main>", "<footer></footer>"),
      css: foundationStyle,
    },
    rules: [
      { kind: "count", selector: "> main", min: 1, max: 1 },
      { kind: "count", selector: "> footer", min: 1, max: 1 },
      { kind: "order", selectors: ["> header", "> main", "> footer"] },
    ],
  },
  {
    id: "city-streets",
    world: "ruins",
    kind: "page",
    edits: ["html"],
    starter: {
      html: lines("<header>", "</header>", "<main>", "</main>", "<footer></footer>"),
      css: "",
    },
    solution: {
      html: lines(
        "<header>",
        "  <nav>",
        '    <a href="#park"></a>',
        '    <a href="#port"></a>',
        '    <a href="#square"></a>',
        "  </nav>",
        "</header>",
        "<main>",
        "  <section>",
        '    <div class="house"></div>',
        "  </section>",
        "  <section>",
        '    <div class="house"></div>',
        "  </section>",
        "</main>",
        "<footer></footer>",
      ),
      css: "",
    },
    rules: [
      { kind: "count", selector: "> header > nav", min: 1 },
      { kind: "count", selector: "nav a[href]", min: 3 },
      { kind: "count", selector: "> main > section", min: 2 },
      { kind: "has", selector: "> main > section", holds: ".house" },
    ],
  },
  {
    id: "city-ruins-bug",
    world: "ruins",
    isBug: true,
    kind: "page",
    edits: ["html"],
    starter: {
      html: lines(
        "<heder>",
        "  <nav>",
        '    <a href="#park"></a>',
        '    <a href="#port"></a>',
        '    <a href="#square"></a>',
        "  </nav>",
        "</heder>",
        "<main>",
        "  <section>",
        '    <div class="house"></div>',
        "  <section>",
        '    <div class="house"></div>',
        "  </section>",
        "</main>",
        "<footer></footer>",
      ),
      css: "",
    },
    solution: {
      html: lines(
        "<header>",
        "  <nav>",
        '    <a href="#park"></a>',
        '    <a href="#port"></a>',
        '    <a href="#square"></a>',
        "  </nav>",
        "</header>",
        "<main>",
        "  <section>",
        '    <div class="house"></div>',
        "  </section>",
        "  <section>",
        '    <div class="house"></div>',
        "  </section>",
        "</main>",
        "<footer></footer>",
      ),
      css: "",
    },
    rules: [
      { kind: "count", selector: "> header", min: 1, max: 1 },
      { kind: "count", selector: "> main > section", min: 2 },
      { kind: "count", selector: "section section", min: 0, max: 0 },
    ],
  },
];

const paintCss = lines(
  ".house {",
  "  background: tomato;",
  "  border-radius: 12px;",
  "}",
  "",
  ".tower {",
  "  background: teal;",
  "}",
);

const paint: PageMission[] = [
  {
    id: "city-paint",
    world: "paint",
    kind: "page",
    edits: ["css"],
    starter: { html: town, css: lines(".house {", "}", "", ".tower {", "}") },
    solution: { html: town, css: paintCss },
    rules: [
      { kind: "style", selector: ".house", property: "background", is: "set" },
      { kind: "style", selector: ".tower", property: "background", is: "set" },
      { kind: "distinct", selectors: [".house", ".tower"] },
      { kind: "style", selector: ".house", property: "radius", is: { min: 8 } },
    ],
  },
  {
    id: "city-turn",
    world: "paint",
    kind: "page",
    edits: ["css"],
    starter: { html: town, css: paintCss },
    solution: {
      html: town,
      css: lines(
        ".house {",
        "  background: tomato;",
        "  border-radius: 12px;",
        "  color: gold;",
        "  transition: background 0.5s;",
        "}",
        "",
        ".tower {",
        "  background: teal;",
        "  transform: rotate(15deg);",
        "}",
      ),
    },
    rules: [
      { kind: "style", selector: ".tower", property: "rotate", is: { min: 5 } },
      { kind: "style", selector: ".house", property: "transition", is: { min: 0.1 } },
      { kind: "style", selector: ".house", property: "color", is: "set" },
    ],
  },
  {
    id: "city-cascade",
    world: "paint",
    kind: "page",
    edits: ["css"],
    starter: {
      html: lines(
        '<main class="town">',
        '  <div class="house lit"></div>',
        '  <div class="house"></div>',
        '  <div class="house lit"></div>',
        '  <div class="house"></div>',
        "</main>",
      ),
      css: lines(
        ".town .house {",
        "  background: slategray;",
        "}",
        "",
        ".lit {",
        "  background: gold;",
        "}",
      ),
    },
    solution: {
      html: lines(
        '<main class="town">',
        '  <div class="house lit"></div>',
        '  <div class="house"></div>',
        '  <div class="house lit"></div>',
        '  <div class="house"></div>',
        "</main>",
      ),
      css: lines(
        ".town .house {",
        "  background: slategray;",
        "}",
        "",
        ".town .lit {",
        "  background: gold;",
        "}",
      ),
    },
    rules: [
      { kind: "style", selector: ".lit", property: "background", is: { colour: [255, 215, 0] } },
      {
        kind: "style",
        selector: ".house:not(.lit)",
        property: "background",
        is: { colour: [112, 128, 144] },
      },
    ],
  },
  {
    id: "city-paint-bug",
    world: "paint",
    isBug: true,
    kind: "page",
    edits: ["css"],
    starter: {
      html: town,
      css: lines(
        ".house {",
        "  backgroud: tomato;",
        "  border-radius 12px;",
        "}",
        "",
        ".towr {",
        "  background: teal;",
        "}",
      ),
    },
    solution: { html: town, css: paintCss },
    rules: [
      { kind: "style", selector: ".house", property: "background", is: { colour: [255, 99, 71] } },
      { kind: "style", selector: ".house", property: "radius", is: { min: 8 } },
      { kind: "style", selector: ".tower", property: "background", is: { colour: [0, 128, 128] } },
    ],
  },
];

const flex: PageMission[] = [
  {
    id: "city-street",
    world: "flex",
    kind: "page",
    edits: ["css"],
    starter: { html: street(4), css: lines(".street {", "}") },
    solution: { html: street(4), css: lines(".street {", "  display: flex;", "  gap: 12px;", "}") },
    rules: [
      { kind: "row", selector: ".house" },
      { kind: "gap", selector: ".house", min: 8 },
      { kind: "inside", selector: ".house", container: ".street" },
    ],
  },
  {
    id: "city-block",
    world: "flex",
    kind: "page",
    edits: ["css"],
    starter: {
      html: lines('<main class="block">', ...houses(6), "</main>"),
      css: lines(".block {", "}"),
    },
    solution: {
      html: lines('<main class="block">', ...houses(6), "</main>"),
      css: lines(
        ".block {",
        "  display: grid;",
        "  grid-template-columns: repeat(3, 56px);",
        "  gap: 12px;",
        "}",
      ),
    },
    rules: [
      { kind: "grid", selector: ".house", columns: 3, rows: 2 },
      { kind: "gap", selector: ".house", min: 8 },
      { kind: "inside", selector: ".house" },
    ],
  },
  {
    id: "city-adaptive",
    world: "flex",
    kind: "page",
    edits: ["css"],
    hasWidth: true,
    starter: { html: street(4), css: lines(".street {", "  display: flex;", "  gap: 12px;", "}") },
    solution: {
      html: street(4),
      css: lines(
        ".street {",
        "  display: flex;",
        "  gap: 12px;",
        "}",
        "",
        "@media (max-width: 360px) {",
        "  .street {",
        "    flex-direction: column;",
        "  }",
        "}",
      ),
    },
    rules: [
      { kind: "row", selector: ".house" },
      { kind: "column", selector: ".house", view: { width: 300 } },
      { kind: "inside", selector: ".house", view: { width: 300 } },
    ],
  },
  {
    id: "city-flex-bug",
    world: "flex",
    isBug: true,
    kind: "page",
    edits: ["css"],
    starter: {
      html: street(4),
      css: lines(
        ".street {",
        "  display: flexbox;",
        "  flex-wrap: wrap;",
        "  gap: 12px;",
        "}",
        "",
        ".house {",
        "  width: 140px;",
        "}",
      ),
    },
    solution: {
      html: street(4),
      css: lines(
        ".street {",
        "  display: flex;",
        "  flex-wrap: wrap;",
        "  gap: 12px;",
        "}",
        "",
        ".house {",
        "  width: 96px;",
        "}",
      ),
    },
    rules: [
      { kind: "row", selector: ".house" },
      { kind: "inside", selector: ".house", container: ".street" },
      { kind: "gap", selector: ".house", min: 8 },
    ],
  },
];

const living: CodeMission[] = [
  {
    id: "city-lamps",
    world: "living",
    kind: "code",
    language: "javascript",
    page: {
      html: lines(
        '<main class="street">',
        ...Array.from({ length: 5 }, () => '  <div class="lamp"></div>'),
        "</main>",
      ),
      css: lines(".street {", "  display: flex;", "  gap: 24px;", "}"),
    },
    starter: lines('const lamps = document.querySelectorAll(".lamp");'),
    solution: lines(
      'const lamps = document.querySelectorAll(".lamp");',
      "",
      "lamps.forEach((lamp) => {",
      '  lamp.classList.add("on");',
      "});",
    ),
    tests: [
      {
        name: "lamps-on",
        code: 'expect([...document.querySelectorAll(".lamp")].every((lamp) => lamp.classList.contains("on"))).toBe(true);',
      },
      {
        name: "lamps-count",
        code: 'expect(document.querySelectorAll(".lamp").length).toBe(5);',
      },
    ],
    targets: [],
  },
  {
    id: "city-traffic-light",
    world: "living",
    kind: "code",
    language: "javascript",
    page: {
      html: lines('<main class="street">', '  <div id="light" class="light red"></div>', "</main>"),
      css: lines(".street {", "  display: flex;", "  justify-content: center;", "}"),
    },
    starter: lines('const light = document.querySelector("#light");'),
    solution: lines(
      'const light = document.querySelector("#light");',
      "",
      'light.addEventListener("click", () => {',
      '  light.classList.toggle("red");',
      '  light.classList.toggle("green");',
      "});",
    ),
    tests: [
      {
        name: "light-starts-red",
        code: 'const light = document.querySelector("#light");\nexpect(light.classList.contains("red")).toBe(true);\nexpect(light.classList.contains("green")).toBe(false);',
      },
      {
        name: "light-turns-green",
        code: 'await click("#light");\nconst light = document.querySelector("#light");\nexpect(light.classList.contains("green")).toBe(true);\nexpect(light.classList.contains("red")).toBe(false);',
      },
      {
        name: "light-turns-red",
        code: 'await click("#light");\nawait click("#light");\nconst light = document.querySelector("#light");\nexpect(light.classList.contains("red")).toBe(true);\nexpect(light.classList.contains("green")).toBe(false);',
      },
    ],
    targets: [{ selector: "#light", nth: 0 }],
  },
  {
    id: "city-fountains",
    world: "living",
    kind: "code",
    language: "jsx",
    page: {
      html: lines('<div id="root" class="street"></div>'),
      css: lines(".street {", "  display: flex;", "  gap: 24px;", "}"),
    },
    starter: lines(
      'import { useState } from "react";',
      'import { createRoot } from "react-dom/client";',
      "",
      "function Fountain() {",
      '  return <div className="fountain" />;',
      "}",
      "",
      'createRoot(document.getElementById("root")).render(<Fountain />);',
    ),
    solution: lines(
      'import { useState } from "react";',
      'import { createRoot } from "react-dom/client";',
      "",
      "function Fountain() {",
      "  const [on, setOn] = useState(false);",
      "",
      "  return (",
      '    <div className={on ? "fountain on" : "fountain"} onClick={() => setOn(!on)} />',
      "  );",
      "}",
      "",
      'createRoot(document.getElementById("root")).render(',
      "  <>",
      "    <Fountain />",
      "    <Fountain />",
      "    <Fountain />",
      "  </>,",
      ");",
    ),
    tests: [
      {
        name: "fountains-three",
        code: 'await wait(50);\nexpect(document.querySelectorAll("#root .fountain").length).toBe(3);',
      },
      {
        name: "fountain-turns-on",
        code: 'const view = await render(Fountain);\nexpect(view.find(".fountain").classList.contains("on")).toBe(false);\nawait view.click(".fountain");\nexpect(view.find(".fountain").classList.contains("on")).toBe(true);',
      },
      {
        name: "fountain-turns-off",
        code: 'const view = await render(Fountain);\nawait view.click(".fountain");\nawait view.click(".fountain");\nexpect(view.find(".fountain").classList.contains("on")).toBe(false);',
      },
    ],
    targets: [
      { selector: "#root .fountain", nth: 0 },
      { selector: "#root .fountain", nth: 1 },
      { selector: "#root .fountain", nth: 2 },
    ],
  },
  {
    id: "city-lift-bug",
    world: "living",
    isBug: true,
    kind: "code",
    language: "javascript",
    page: {
      html: lines(
        '<main class="street">',
        '  <div class="tower">',
        '    <div id="lift" class="lift"></div>',
        "  </div>",
        "</main>",
      ),
      css: lines(".street {", "  display: flex;", "  justify-content: center;", "}"),
    },
    starter: lines(
      'const lift = document.querySelector("#lift");',
      "",
      "function move() {",
      '  lift.classList.toggle("up");',
      "}",
      "",
      'lift.addEventListener("click", move());',
    ),
    solution: lines(
      'const lift = document.querySelector("#lift");',
      "",
      "function move() {",
      '  lift.classList.toggle("up");',
      "}",
      "",
      'lift.addEventListener("click", move);',
    ),
    tests: [
      {
        name: "lift-starts-down",
        code: 'expect(document.querySelector("#lift").classList.contains("up")).toBe(false);',
      },
      {
        name: "lift-goes-up",
        code: 'await click("#lift");\nexpect(document.querySelector("#lift").classList.contains("up")).toBe(true);',
      },
      {
        name: "lift-comes-down",
        code: 'await click("#lift");\nawait click("#lift");\nexpect(document.querySelector("#lift").classList.contains("up")).toBe(false);',
      },
    ],
    targets: [{ selector: "#lift", nth: 0 }],
  },
];

const boss: PageMission = {
  id: "city-chaos-troll",
  world: "boss",
  kind: "page",
  edits: ["css"],
  isBoss: true,
  starter: {
    html: street(5),
    css: lines(
      ".street {",
      "  display: flex;",
      "  gap: 8px;",
      "}",
      "",
      ".house {",
      "  flex: 0 0 80px;",
      "  height: 56px;",
      "}",
    ),
  },
  solution: {
    html: street(5),
    css: lines(
      ".street {",
      "  display: flex;",
      "  flex-wrap: wrap;",
      "  gap: 8px;",
      "}",
      "",
      ".house {",
      "  flex: 0 0 80px;",
      "  height: 56px;",
      "  box-sizing: border-box;",
      "  max-width: 100%;",
      "}",
    ),
  },
  rules: [1, 2, 3, 4].map((attack) => ({
    kind: "holds" as const,
    selector: ".house",
    container: ".street",
    view: { attack },
  })),
};

export const cityMissions: readonly CityMission[] = [...ruins, ...paint, ...flex, ...living, boss];

// The missions' ids, in order: what the lobby counts.
export const cityMissionIds: readonly string[] = cityMissions.map((mission) => mission.id);

export const BOSS_MISSION = boss.id;
