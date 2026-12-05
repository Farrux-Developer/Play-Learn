import type { Lesson } from "@/content/schema";

export const transformsGroups: Lesson = {
  id: "game-transforms-groups",
  slug: "transforms-groups",
  title: "Позиции, повороты и иерархия",
  summary:
    "Как двигать, вращать и масштабировать объекты и как вложенные объекты движутся вместе с родителем.",
  minutes: 50,
  tasks: [
    {
      id: "game-transforms-groups-1",
      type: "code",
      language: "javascript",
      title: "Хоровод",
      prompt: `Расставьте объекты по кругу в горизонтальной плоскости (плоскость XZ, высота 0). Напишите \`placeOnCircle(meshes, radius)\`:
для объекта с номером \`i\` из \`n\` угол равен \`i / n · 2π\` радиан, а положение — \`x = cos(угол) · radius\`, \`y = 0\`, \`z = sin(угол) · radius\`.`,
      hints: [
        "Полный круг — `Math.PI * 2` радиан. Угол: `(i / meshes.length) * Math.PI * 2`.",
        "Положение задаётся методом `mesh.position.set(x, y, z)`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction placeOnCircle(meshes, radius) {\n  // Расставьте объекты по кругу\n}\n',
      solution: `import * as THREE from "three";

function placeOnCircle(meshes, radius) {
  meshes.forEach((mesh, i) => {
    const angle = (i / meshes.length) * Math.PI * 2;
    mesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  });
}
`,
      tests: [
        {
          name: "Четыре объекта в вершинах креста",
          code: "const meshes = [0, 1, 2, 3].map(() => new THREE.Object3D()); placeOnCircle(meshes, 5); const [a, b, c, d] = meshes.map((m) => m.position.toArray()); expect(a[0]).toBeCloseTo(5, 5); expect(a[2]).toBeCloseTo(0, 5); expect(b[0]).toBeCloseTo(0, 5); expect(b[2]).toBeCloseTo(5, 5); expect(c[0]).toBeCloseTo(-5, 5); expect(d[2]).toBeCloseTo(-5, 5);",
        },
        {
          name: "Все объекты на одинаковом расстоянии от центра и на нулевой высоте",
          code: "const meshes = Array.from({ length: 7 }, () => new THREE.Object3D()); placeOnCircle(meshes, 3); for (const mesh of meshes) { expect(mesh.position.y).toBe(0); expect(Math.hypot(mesh.position.x, mesh.position.z)).toBeCloseTo(3, 8); }",
        },
        { name: "Пустой список не вызывает ошибок", code: "placeOnCircle([], 5);" },
      ],
    },
    {
      id: "game-transforms-groups-2",
      type: "code",
      language: "javascript",
      title: "Повороты в градусах",
      prompt: `Three.js хранит углы в **радианах** (полный оборот — \`2π\`), а человеку привычнее градусы (полный оборот — 360°). Напишите
\`rotateByDegrees(object, x, y, z)\`: задайте повороты объекта вокруг осей X, Y, Z (\`object.rotation.x\`, \`.y\`, \`.z\`) по значениям в градусах.
Для перевода служит готовая функция \`THREE.MathUtils.degToRad(градусы)\`.`,
      hints: [
        "Для каждой оси: `object.rotation.x = THREE.MathUtils.degToRad(x);`.",
        "Или вручную: `градусы * Math.PI / 180`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction rotateByDegrees(object, x, y, z) {\n  // Задайте поворот в градусах\n}\n',
      solution: `import * as THREE from "three";

function rotateByDegrees(object, x, y, z) {
  object.rotation.x = THREE.MathUtils.degToRad(x);
  object.rotation.y = THREE.MathUtils.degToRad(y);
  object.rotation.z = THREE.MathUtils.degToRad(z);
}
`,
      tests: [
        {
          name: "90, 180 и 45 градусов",
          code: "const object = new THREE.Object3D(); rotateByDegrees(object, 90, 180, 45); expect(object.rotation.x).toBeCloseTo(Math.PI / 2, 10); expect(object.rotation.y).toBeCloseTo(Math.PI, 10); expect(object.rotation.z).toBeCloseTo(Math.PI / 4, 10);",
        },
        {
          name: "Нулевые углы — без поворота",
          code: "const object = new THREE.Object3D(); object.rotation.set(1, 2, 3); rotateByDegrees(object, 0, 0, 0); expect(object.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);",
        },
      ],
    },
    {
      id: "game-transforms-groups-3",
      type: "code",
      language: "javascript",
      title: "Планета на орбите",
      prompt: `Вложенные объекты движутся вместе с родителем. Это позволяет сделать орбиту без тригонометрии: планета — **ребёнок** группы-«стрелки»,
которую достаточно повернуть. Напишите \`planetWorldPosition(angleDegrees)\`:
1. создайте \`pivot\` — \`new THREE.Group()\` (стрелка в начале координат);
2. создайте \`planet\` — любой меш, поставьте его в \`(5, 0, 0)\` **внутри** \`pivot\` (\`pivot.add(planet)\`);
3. поверните \`pivot\` вокруг оси Y на \`angleDegrees\` градусов (\`THREE.MathUtils.degToRad\`);
4. обновите матрицы: \`pivot.updateMatrixWorld(true)\`;
5. верните **мировое** положение планеты — \`planet.getWorldPosition(new THREE.Vector3())\`.`,
      hints: [
        "`pivot.rotation.y = THREE.MathUtils.degToRad(angleDegrees);`.",
        "Мировое положение (в координатах сцены) отличается от локального (в координатах родителя): для него есть `getWorldPosition`.",
        "Поворот на +90° вокруг оси Y переводит точку (5, 0, 0) в (0, 0, −5).",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction planetWorldPosition(angleDegrees) {\n  // Верните THREE.Vector3\n}\n',
      solution: `import * as THREE from "three";

function planetWorldPosition(angleDegrees) {
  const pivot = new THREE.Group();
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0x10b981 }),
  );
  planet.position.set(5, 0, 0);
  pivot.add(planet);

  pivot.rotation.y = THREE.MathUtils.degToRad(angleDegrees);
  pivot.updateMatrixWorld(true);

  return planet.getWorldPosition(new THREE.Vector3());
}
`,
      tests: [
        {
          name: "Без поворота планета в (5, 0, 0)",
          code: "const p = planetWorldPosition(0); expect([p.x, p.y, p.z].map((n) => Math.round(n * 1e6) / 1e6)).toEqual([5, 0, 0]);",
        },
        {
          name: "Поворот на 90° — планета в (0, 0, −5)",
          code: "const p = planetWorldPosition(90); expect(p.x).toBeCloseTo(0, 5); expect(p.y).toBeCloseTo(0, 5); expect(p.z).toBeCloseTo(-5, 5);",
        },
        {
          name: "Поворот на 180° — планета с другой стороны",
          code: "const p = planetWorldPosition(180); expect(p.x).toBeCloseTo(-5, 5); expect(p.z).toBeCloseTo(0, 5);",
        },
        {
          name: "Расстояние до центра не меняется",
          code: "for (const angle of [30, 77, 200, 311]) { const p = planetWorldPosition(angle); expect(Math.hypot(p.x, p.z), String(angle)).toBeCloseTo(5, 8); }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "В каких единицах Three.js хранит углы поворота?",
      options: [
        "В радианах: полный оборот равен `2π`",
        "В градусах: полный оборот равен 360",
        "В долях оборота от 0 до 1",
        "В пикселях",
      ],
      correct: 0,
      explanation:
        "Для перевода используют `THREE.MathUtils.degToRad(градусы)` и `radToDeg`. Полный оборот — `Math.PI * 2`, четверть — `Math.PI / 2`.",
    },
    {
      prompt: "Что произойдёт при `mesh.scale.set(2, 2, 2)`?",
      options: [
        "Меш станет вдвое больше по каждой оси, не меняя геометрию",
        "Меш сдвинется на два шага",
        "Меш повернётся на два радиана",
        "Меш удвоится в количестве",
      ],
      correct: 0,
      explanation:
        "Масштаб — множитель размеров: `1` — как есть, `2` — вдвое больше, `0.5` — вдвое меньше. Менять размер геометрии для этого не нужно.",
    },
    {
      prompt: "Что такое группа (`Group`) в Three.js?",
      options: [
        "Невидимый контейнер для других объектов: двигая его, вы двигаете всё содержимое",
        "Набор цветов",
        "Тип освещения",
        "Список всех мешей в сцене",
      ],
      correct: 0,
      explanation:
        "Группа собирает объекты в одно целое: тело и колёса машины, звезда с планетами. Родителя двигаете один раз — дети следуют за ним.",
    },
    {
      prompt: "Чем локальное положение объекта отличается от мирового?",
      options: [
        "Локальное — в системе координат родителя, мировое — в системе координат сцены",
        "Это одно и то же",
        "Локальное — только для камеры",
        "Мировое — всегда нулевое",
      ],
      correct: 0,
      explanation:
        "Если планета стоит в (5, 0, 0) внутри повёрнутой группы, её локальное положение остаётся (5, 0, 0), а мировое зависит от поворота родителя. Узнать мировое — `getWorldPosition`.",
    },
    {
      prompt:
        "Как сделать так, чтобы объект вращался вокруг точки, а не вокруг собственного центра?",
      options: [
        "Поместить его в группу-«стрелку» в этой точке и вращать группу",
        "Увеличить масштаб объекта",
        "Сменить материал",
        "Увеличить количество сегментов",
      ],
      correct: 0,
      explanation:
        "Это приём «опорной точки» (pivot). Планеты вокруг звезды, руки вокруг плеч, дверь вокруг петель — всё решается вложенной группой.",
    },
  ],
};
