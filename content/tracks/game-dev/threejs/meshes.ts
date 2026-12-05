import type { Lesson } from "@/content/schema";

const cubeCode = `function createCube(size, color) {
  const geometry = new THREE.BoxGeometry(size, size, size);
  const material = new THREE.MeshStandardMaterial({ color });

  return new THREE.Mesh(geometry, material);
}
`;

export const meshes: Lesson = {
  id: "game-meshes",
  slug: "meshes",
  title: "Геометрии, материалы и меши",
  summary: "Из чего собирается любой предмет в 3D: форма, внешний вид и их соединение в меш.",
  minutes: 45,
  tasks: [
    {
      id: "game-meshes-1",
      type: "code",
      language: "javascript",
      title: "Цветной куб",
      prompt: `Предмет в Three.js — это **меш** (\`Mesh\`): он соединяет **геометрию** (форму) и **материал** (внешний вид).
Напишите \`createCube(size, color)\`: она возвращает меш с геометрией \`BoxGeometry\` (ребро \`size\`, куб, то есть ширина, высота и глубина равны \`size\`)
и материалом \`MeshStandardMaterial\` цвета \`color\` (число вида \`0xff0000\`).`,
      hints: [
        "Геометрия: `new THREE.BoxGeometry(size, size, size)`; три числа — ширина, высота и глубина.",
        "Материал: `new THREE.MeshStandardMaterial({ color })`. Меш: `new THREE.Mesh(geometry, material)`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createCube(size, color) {\n  // Верните меш\n}\n',
      solution: `import * as THREE from "three";

${cubeCode}`,
      tests: [
        {
          name: "Возвращает меш",
          code: "expect(createCube(2, 0xff0000)).toBeInstanceOf(THREE.Mesh);",
        },
        {
          name: "Геометрия — куб нужного размера",
          code: "const cube = createCube(3, 0x00ff00); expect(cube.geometry).toBeInstanceOf(THREE.BoxGeometry); expect([cube.geometry.parameters.width, cube.geometry.parameters.height, cube.geometry.parameters.depth]).toEqual([3, 3, 3]);",
        },
        {
          name: "Материал — стандартный нужного цвета",
          code: "const cube = createCube(1, 0x336699); expect(cube.material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(cube.material.color.getHex()).toBe(0x336699);",
        },
      ],
    },
    {
      id: "game-meshes-2",
      type: "code",
      language: "javascript",
      title: "Гладкий шар",
      prompt: `Теперь шар. Напишите \`createBall(radius, color)\`: меш с геометрией \`SphereGeometry\` радиуса \`radius\`, у которой **32 сегмента по ширине и 16 по высоте**
(чем больше сегментов, тем круглее шар и тем больше треугольников), и материалом \`MeshStandardMaterial\` цвета \`color\`.`,
      hints: [
        "`new THREE.SphereGeometry(radius, widthSegments, heightSegments)`: сегменты — второй и третий аргументы.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createBall(radius, color) {\n  // Верните меш\n}\n',
      solution: `import * as THREE from "three";

function createBall(radius, color) {
  const geometry = new THREE.SphereGeometry(radius, 32, 16);
  const material = new THREE.MeshStandardMaterial({ color });

  return new THREE.Mesh(geometry, material);
}
`,
      tests: [
        {
          name: "Геометрия — сфера нужного радиуса",
          code: "const ball = createBall(2.5, 0xffffff); expect(ball.geometry).toBeInstanceOf(THREE.SphereGeometry); expect(ball.geometry.parameters.radius).toBe(2.5);",
        },
        {
          name: "Сегменты: 32 по ширине и 16 по высоте",
          code: "const ball = createBall(1, 0xffffff); expect(ball.geometry.parameters.widthSegments).toBe(32); expect(ball.geometry.parameters.heightSegments).toBe(16);",
        },
        {
          name: "Цвет материала",
          code: "expect(createBall(1, 0xf59e0b).material.color.getHex()).toBe(0xf59e0b);",
        },
      ],
    },
    {
      id: "game-meshes-3",
      type: "code",
      language: "javascript",
      title: "Ряд кубов",
      prompt: `Функция \`createCube\` уже написана. Напишите \`fillScene(scene, count)\`: создайте \`count\` кубиков с ребром 1 (цвет любой) и добавьте их в сцену
\`scene\` через \`scene.add(...)\` в ряд вдоль оси X: первый в точке \`x = 0\`, каждый следующий — на 2 единицы правее.
Функция возвращает массив созданных мешей в том же порядке.`,
      hints: [
        "В цикле от 0 до `count - 1`: создайте куб, задайте `cube.position.x = i * 2`, добавьте в сцену и в массив.",
      ],
      starter: `import * as THREE from "three";

${cubeCode}
function fillScene(scene, count) {
  // Верните массив мешей
}
`,
      solution: `import * as THREE from "three";

${cubeCode}
function fillScene(scene, count) {
  const cubes = [];
  for (let i = 0; i < count; i++) {
    const cube = createCube(1, 0x2563eb);
    cube.position.x = i * 2;
    scene.add(cube);
    cubes.push(cube);
  }

  return cubes;
}
`,
      tests: [
        {
          name: "В сцене появляются все кубы",
          code: "const scene = new THREE.Scene(); fillScene(scene, 4); expect(scene.children).toHaveLength(4);",
        },
        {
          name: "Кубы стоят рядом через две единицы",
          code: "const scene = new THREE.Scene(); const cubes = fillScene(scene, 3); expect(cubes.map((cube) => cube.position.x)).toEqual([0, 2, 4]);",
        },
        {
          name: "Возвращаются те же меши, что лежат в сцене",
          code: "const scene = new THREE.Scene(); const cubes = fillScene(scene, 2); expect(scene.children).toEqual(cubes); expect(cubes[0]).toBeInstanceOf(THREE.Mesh);",
        },
        {
          name: "Ноль кубов — пустая сцена",
          code: "const scene = new THREE.Scene(); expect(fillScene(scene, 0)).toEqual([]); expect(scene.children).toHaveLength(0);",
        },
      ],
    },
    {
      id: "game-meshes-4",
      type: "code",
      language: "javascript",
      title: "Убираем за собой",
      prompt: `Видеопамять не безгранична: геометрии и материалы, созданные и ненужные, сами не освобождаются. Напишите \`removeMesh(scene, mesh)\`: уберите
меш из сцены (\`scene.remove\`) и освободите его ресурсы методами \`dispose()\` у геометрии и у материала.`,
      hints: [
        "`scene.remove(mesh)` убирает объект из сцены, но память он ещё занимает.",
        "Освободить ресурсы: `mesh.geometry.dispose();` и `mesh.material.dispose();`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction removeMesh(scene, mesh) {\n  // Уберите меш и освободите память\n}\n',
      solution: `import * as THREE from "three";

function removeMesh(scene, mesh) {
  scene.remove(mesh);
  mesh.geometry.dispose();
  mesh.material.dispose();
}
`,
      tests: [
        {
          name: "Меш убран из сцены, а его ресурсы освобождены",
          code: "const scene = new THREE.Scene(); const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(mesh); let geometryFreed = false; let materialFreed = false; mesh.geometry.addEventListener('dispose', () => { geometryFreed = true; }); mesh.material.addEventListener('dispose', () => { materialFreed = true; }); removeMesh(scene, mesh); expect(scene.children).toHaveLength(0); expect(geometryFreed).toBe(true); expect(materialFreed).toBe(true);",
        },
        {
          name: "Другие объекты остаются на месте",
          code: "const scene = new THREE.Scene(); const first = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); const second = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(first, second); removeMesh(scene, first); expect(scene.children).toEqual([second]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Из каких двух частей состоит меш (Mesh)?",
      options: [
        "Из геометрии (формы) и материала (внешнего вида)",
        "Из камеры и света",
        "Из сцены и рендерера",
        "Из координат и цвета фона",
      ],
      correct: 0,
      explanation:
        "Геометрия отвечает на вопрос «какой формы предмет», материал — «из чего он сделан и как выглядит». Меш соединяет их в один объект сцены.",
    },
    {
      prompt: "Что такое «сегменты» у геометрии сферы?",
      options: [
        "Количество полос, на которые разбита поверхность: чем их больше, тем глаже шар, но тем больше треугольников",
        "Количество шаров в сцене",
        "Диаметр шара",
        "Цвет шара",
      ],
      correct: 0,
      explanation:
        "Сфера в 3D — это много плоских треугольников. Мало сегментов — шар граненый, много — гладкий, но дороже в отрисовке.",
    },
    {
      prompt: "Почему объект с `MeshStandardMaterial` может выглядеть чёрным?",
      options: [
        "В сцене нет источников света: такому материалу нужен свет",
        "Потому что его цвет всегда чёрный",
        "Потому что сцена пустая",
        "Потому что у объекта нет геометрии",
      ],
      correct: 0,
      explanation:
        "Стандартный материал реагирует на свет. Без света объекту нечего отражать. `MeshBasicMaterial` от света не зависит и выглядит просто цветным.",
    },
    {
      prompt: "Для чего вызывают `geometry.dispose()` и `material.dispose()`?",
      options: [
        "Чтобы освободить видеопамять, когда меш больше не нужен",
        "Чтобы изменить цвет",
        "Чтобы скрыть объект",
        "Чтобы переместить объект",
      ],
      correct: 0,
      explanation:
        "Сборщик мусора JavaScript не освобождает данные на видеокарте. Без `dispose()` в играх, где объекты постоянно создаются и уничтожаются, память будет утекать.",
    },
    {
      prompt: "Как сэкономить память, если нужно сто одинаковых кубиков?",
      options: [
        "Создать одну геометрию и один материал и использовать их в ста мешах",
        "Создать сто разных геометрий",
        "Не использовать материалы",
        "Сделать один огромный куб",
      ],
      correct: 0,
      explanation:
        "Меши могут делить одну геометрию и один материал. Для очень больших количеств применяют ещё и `InstancedMesh`, который рисует тысячи копий за один вызов.",
    },
  ],
};
