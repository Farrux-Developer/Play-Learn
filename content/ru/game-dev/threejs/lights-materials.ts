import type { Lesson } from "@/content/schema";

export const lightsMaterials: Lesson = {
  id: "game-lights-materials",
  slug: "lights-materials",
  title: "Свет, материалы и тени",
  summary: "Как осветить сцену, сделать металл и стекло и заставить предметы отбрасывать тени.",
  minutes: 50,
  tasks: [
    {
      id: "game-lights-materials-1",
      type: "code",
      language: "javascript",
      title: "Солнце и рассеянный свет",
      prompt: `Напишите \`createLights()\`. Она возвращает объект \`{ ambient, sun }\`:
- \`ambient\` — рассеянный свет \`THREE.AmbientLight\` белого цвета (\`0xffffff\`) яркостью \`0.4\`;
- \`sun\` — направленный свет \`THREE.DirectionalLight\` белого цвета яркостью \`2\`, стоящий в точке \`(5, 10, 5)\`.`,
      hints: [
        "Оба конструктора принимают цвет и яркость: `new THREE.AmbientLight(0xffffff, 0.4)`.",
        "Положение солнца: `sun.position.set(5, 10, 5)`. Оно задаёт, откуда падают лучи.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createLights() {\n  // Верните { ambient, sun }\n}\n',
      solution: `import * as THREE from "three";

function createLights() {
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(5, 10, 5);

  return { ambient, sun };
}
`,
      tests: [
        {
          name: "Рассеянный свет яркостью 0.4",
          code: "const { ambient } = createLights(); expect(ambient).toBeInstanceOf(THREE.AmbientLight); expect(ambient.intensity).toBe(0.4);",
        },
        {
          name: "Солнце — направленный свет яркостью 2",
          code: "const { sun } = createLights(); expect(sun).toBeInstanceOf(THREE.DirectionalLight); expect(sun.intensity).toBe(2);",
        },
        {
          name: "Солнце стоит в точке (5, 10, 5)",
          code: "expect(createLights().sun.position.toArray()).toEqual([5, 10, 5]);",
        },
        {
          name: "Свет белый",
          code: "const { ambient, sun } = createLights(); expect(ambient.color.getHex()).toBe(0xffffff); expect(sun.color.getHex()).toBe(0xffffff);",
        },
      ],
    },
    {
      id: "game-lights-materials-2",
      type: "code",
      language: "javascript",
      title: "Металл",
      prompt: `У стандартного материала две «ручки» для настройки поверхности: \`metalness\` (металличность, от 0 до 1) и \`roughness\` (шероховатость, от 0 до 1).
Напишите \`createMetal(color)\`: она возвращает \`THREE.MeshStandardMaterial\` цвета \`color\` с металличностью \`1\` (чистый металл) и шероховатостью \`0.2\` (отполированная поверхность).`,
      hints: [
        "Все параметры можно передать в конструктор одним объектом: `{ color, metalness: 1, roughness: 0.2 }`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createMetal(color) {\n  // Верните материал\n}\n',
      solution: `import * as THREE from "three";

function createMetal(color) {
  return new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.2 });
}
`,
      tests: [
        {
          name: "Стандартный материал нужного цвета",
          code: "const material = createMetal(0xb0b0b0); expect(material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(material.color.getHex()).toBe(0xb0b0b0);",
        },
        { name: "Металличность 1", code: "expect(createMetal(0xffffff).metalness).toBe(1);" },
        { name: "Шероховатость 0.2", code: "expect(createMetal(0xffffff).roughness).toBe(0.2);" },
      ],
    },
    {
      id: "game-lights-materials-3",
      type: "code",
      language: "javascript",
      title: "Стекло",
      prompt: `Чтобы материал стал полупрозрачным, мало задать \`opacity\` (непрозрачность): нужно ещё разрешить прозрачность флагом \`transparent: true\`.
Напишите \`createGlass(color)\`: она возвращает \`THREE.MeshStandardMaterial\` цвета \`color\`, прозрачный наполовину (\`opacity\` равна \`0.5\`).`,
      hints: [
        "Нужны два параметра: `transparent: true` и `opacity: 0.5`.",
        "Без `transparent: true` значение `opacity` игнорируется, и предмет остаётся непрозрачным.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createGlass(color) {\n  // Верните материал\n}\n',
      solution: `import * as THREE from "three";

function createGlass(color) {
  return new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.5 });
}
`,
      tests: [
        {
          name: "Стандартный материал нужного цвета",
          code: "const material = createGlass(0x88ccff); expect(material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(material.color.getHex()).toBe(0x88ccff);",
        },
        {
          name: "Прозрачность включена",
          code: "expect(createGlass(0xffffff).transparent).toBe(true);",
        },
        { name: "Непрозрачность 0.5", code: "expect(createGlass(0xffffff).opacity).toBe(0.5);" },
      ],
    },
    {
      id: "game-lights-materials-4",
      type: "code",
      language: "javascript",
      title: "Включаем тени",
      prompt: `Чтобы появились тени, нужно согласие **четырёх** участников. Напишите \`setupShadows(renderer, light, caster, floor)\`:
1. рендерер разрешает тени: \`renderer.shadowMap.enabled = true\`;
2. тип теней — \`THREE.PCFShadowMap\`: \`renderer.shadowMap.type = THREE.PCFShadowMap\`;
3. свет отбрасывает тени: \`light.castShadow = true\`;
4. предмет \`caster\` отбрасывает тень (\`castShadow = true\`), а \`floor\` принимает её (\`receiveShadow = true\`).`,
      hints: [
        "У рендерера свойства `shadowMap.enabled` и `shadowMap.type`; у света, предмета и пола — `castShadow` / `receiveShadow`.",
        "Помните: отбрасывают тень свет и предмет, а принимает — поверхность, на которую она падает.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction setupShadows(renderer, light, caster, floor) {\n  // Включите тени у всех участников\n}\n',
      solution: `import * as THREE from "three";

function setupShadows(renderer, light, caster, floor) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  light.castShadow = true;
  caster.castShadow = true;
  floor.receiveShadow = true;
}
`,
      tests: [
        {
          name: "Рендерер разрешает тени типа PCFShadowMap",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; setupShadows(renderer, new THREE.DirectionalLight(), new THREE.Mesh(), new THREE.Mesh()); expect(renderer.shadowMap.enabled).toBe(true); expect(renderer.shadowMap.type).toBe(THREE.PCFShadowMap);",
        },
        {
          name: "Свет отбрасывает тени",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const light = new THREE.DirectionalLight(); setupShadows(renderer, light, new THREE.Mesh(), new THREE.Mesh()); expect(light.castShadow).toBe(true);",
        },
        {
          name: "Предмет отбрасывает тень, а пол её принимает",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const caster = new THREE.Mesh(); const floor = new THREE.Mesh(); setupShadows(renderer, new THREE.DirectionalLight(), caster, floor); expect(caster.castShadow).toBe(true); expect(floor.receiveShadow).toBe(true);",
        },
        {
          name: "Предмет не должен принимать, а пол — отбрасывать тень",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const caster = new THREE.Mesh(); const floor = new THREE.Mesh(); setupShadows(renderer, new THREE.DirectionalLight(), caster, floor); expect(caster.receiveShadow).toBe(false); expect(floor.castShadow).toBe(false);",
        },
      ],
    },
    {
      id: "game-lights-materials-5",
      type: "choice",
      title: "Тёмная комната",
      prompt: `В сцене нет ни одного источника света. Кубы с какими материалами всё равно будут видны своим цветом, а не чёрными?`,
      options: [
        "MeshBasicMaterial",
        "MeshStandardMaterial",
        "MeshPhongMaterial",
        "MeshLambertMaterial",
      ],
      correct: [0],
      explanation:
        "Только `MeshBasicMaterial` не зависит от света: он просто закрашивает предмет своим цветом. Остальные три считают освещение, и без ламп им нечего отражать.",
    },
  ],
  quiz: [
    {
      prompt:
        "Какой источник света освещает все предметы одинаково со всех сторон и не создаёт теней?",
      options: [
        "AmbientLight (рассеянный)",
        "DirectionalLight (направленный)",
        "PointLight (точечный)",
        "SpotLight (прожектор)",
      ],
      correct: 0,
      explanation:
        "Рассеянный свет — «фон»: он добавляет немного света везде, чтобы тёмные стороны предметов не были абсолютно чёрными. У него нет положения и направления, поэтому нет и теней.",
    },
    {
      prompt: "Чем направленный свет (DirectionalLight) отличается от точечного (PointLight)?",
      options: [
        "Направленный даёт параллельные лучи, как Солнце, а точечный расходится во все стороны от лампочки",
        "Направленный светит только вниз",
        "Точечный свет не отбрасывает тени ни при каких условиях",
        "Никакой разницы нет",
      ],
      correct: 0,
      explanation:
        "Солнце так далеко, что его лучи считаются параллельными, и важно только направление. У лампочки важно, где она стоит: чем дальше предмет от неё, тем тусклее его освещение.",
    },
    {
      prompt: "Что нужно сделать, чтобы предмет отбрасывал тень на пол?",
      options: [
        "Включить тени у рендерера, у света и у предмета (`castShadow`), а у пола — приём теней (`receiveShadow`)",
        "Только поставить свет над предметом",
        "Увеличить яркость света",
        "Использовать MeshBasicMaterial",
      ],
      correct: 0,
      explanation:
        "Тени стоят дорого, поэтому по умолчанию выключены: каждый участник должен явно согласиться. Если хотя бы одно из условий не выполнено, тени не будет.",
    },
    {
      prompt: "Что означает `roughness: 0` у стандартного материала?",
      options: [
        "Идеально гладкая поверхность с чётким блеском, как у зеркала",
        "Полностью матовая поверхность",
        "Полностью прозрачная поверхность",
        "Поверхность чёрного цвета",
      ],
      correct: 0,
      explanation:
        "Шероховатость от 0 (гладко и блестяще) до 1 (матово). Металличность от 0 (пластик, дерево, камень) до 1 (металл). Сочетая два числа, получают сотни разных поверхностей.",
    },
    {
      prompt: "Какие свойства нужны, чтобы материал стал полупрозрачным?",
      options: [
        "`transparent: true` и значение `opacity` меньше 1",
        "Только `opacity` меньше 1",
        "Только `transparent: true`",
        "`visible: false`",
      ],
      correct: 0,
      explanation:
        "Флаг `transparent` включает режим прозрачности, а `opacity` задаёт её степень: 1 — полностью виден, 0 — полностью прозрачен. Без флага значение `opacity` не работает.",
    },
  ],
};
