import type { Lesson } from "@/content/schema";

// A stage for the picking tests: a camera at z = 10 looking at the origin, and a box factory.
const pickSetup = `const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100); camera.position.set(0, 0, 10); camera.lookAt(0, 0, 0); const makeBox = (x, z) => { const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial()); box.position.set(x, 0, z); return box; }; const refresh = () => { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); };`;

export const animationRaycasting: Lesson = {
  id: "game-animation-raycasting",
  slug: "animation-raycasting",
  title: "Анимация и выбор объектов мышью",
  summary: "Как оживить сцену независимо от частоты кадров и понять, на какой предмет нажал игрок.",
  minutes: 55,
  tasks: [
    {
      id: "game-animation-raycasting-1",
      type: "code",
      language: "javascript",
      title: "Вращение со скоростью",
      prompt: `Напишите \`spin(mesh, speed, delta)\`. Она вращает объект вокруг оси Y со скоростью \`speed\` **радиан в секунду**:
\`delta\` — это время (в секундах), прошедшее с прошлого кадра, поэтому поворот за кадр равен \`speed * delta\`. Меняйте только \`rotation.y\`.`,
      hints: [
        "Прибавьте к текущему повороту: `mesh.rotation.y += speed * delta;`.",
        "Именно умножение на `delta` делает скорость одинаковой на мониторах с разной частотой кадров.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction spin(mesh, speed, delta) {\n  // Поверните объект\n}\n',
      solution: `import * as THREE from "three";

function spin(mesh, speed, delta) {
  mesh.rotation.y += speed * delta;
}
`,
      tests: [
        {
          name: "За полсекунды при скорости 2 — один радиан",
          code: "const mesh = new THREE.Object3D(); spin(mesh, 2, 0.5); expect(mesh.rotation.y).toBeCloseTo(1, 10);",
        },
        {
          name: "Остальные оси не меняются",
          code: "const mesh = new THREE.Object3D(); mesh.rotation.set(0.1, 0, 0.3); spin(mesh, 1, 1); expect(mesh.rotation.x).toBe(0.1); expect(mesh.rotation.z).toBe(0.3); expect(mesh.rotation.y).toBeCloseTo(1, 10);",
        },
        {
          name: "Результат не зависит от частоты кадров",
          code: "const slow = new THREE.Object3D(); const fast = new THREE.Object3D(); for (let i = 0; i < 30; i++) spin(slow, 3, 1 / 30); for (let i = 0; i < 144; i++) spin(fast, 3, 1 / 144); expect(slow.rotation.y).toBeCloseTo(3, 8); expect(fast.rotation.y).toBeCloseTo(3, 8);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-2",
      type: "number",
      title: "Быстрый монитор",
      prompt: `Программист вращает куб так: в каждом кадре прибавляет к повороту \`0.05\` радиана, **не умножая на delta**.
Сколько радиан в секунду проходит куб у игрока с монитором на 144 кадра в секунду? (У игрока с монитором на 60 Гц было бы 3 радиана в секунду.)`,
      answer: 7.2,
      tolerance: 0.01,
      explanation:
        "0,05 × 144 = 7,2 радиана в секунду, более чем вдвое быстрее, чем на 60 Гц. Игра на мощном компьютере шла бы быстрее, чем на слабом. Умножение на delta это исправляет: скорость задаётся в секунду, а не «на кадр».",
    },
    {
      id: "game-animation-raycasting-3",
      type: "code",
      language: "javascript",
      title: "Плавное следование",
      prompt: `Камера, которая мгновенно прыгает за героем, раздражает. Плавная догоняет героя постепенно. Напишите \`follow(mesh, targetX, speed, delta)\`:
в каждом кадре она приближает \`mesh.position.x\` к \`targetX\`, но не прыжком, а на часть оставшегося пути. Такую функцию уже написали за вас:
\`THREE.MathUtils.damp(текущее, цель, жёсткость, delta)\` возвращает новое значение. Передайте в качестве жёсткости \`speed\`. Меняйте только \`position.x\`.`,
      hints: [
        "`mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, speed, delta);`.",
        "Чем больше `speed`, тем быстрее догоняем цель; результат не зависит от частоты кадров.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction follow(mesh, targetX, speed, delta) {\n  // Приблизьте mesh.position.x к targetX\n}\n',
      solution: `import * as THREE from "three";

function follow(mesh, targetX, speed, delta) {
  mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, speed, delta);
}
`,
      tests: [
        {
          name: "За 0,1 секунды при жёсткости 5 проходим около 39% пути",
          code: "const mesh = new THREE.Object3D(); follow(mesh, 10, 5, 0.1); expect(mesh.position.x).toBeCloseTo(3.9347, 3);",
        },
        {
          name: "Два кадра по 0,05 с дают то же, что один по 0,1 с",
          code: "const one = new THREE.Object3D(); const two = new THREE.Object3D(); follow(one, 10, 5, 0.1); follow(two, 10, 5, 0.05); follow(two, 10, 5, 0.05); expect(two.position.x).toBeCloseTo(one.position.x, 8);",
        },
        {
          name: "Цель не перелетается, но почти достигается",
          code: "const mesh = new THREE.Object3D(); for (let i = 0; i < 100; i++) follow(mesh, 10, 5, 1 / 60); expect(mesh.position.x).toBeLessThanOrEqual(10); expect(mesh.position.x).toBeGreaterThan(9.99);",
        },
        {
          name: "Остальные координаты не меняются",
          code: "const mesh = new THREE.Object3D(); mesh.position.set(0, 4, 7); follow(mesh, 10, 5, 0.1); expect(mesh.position.y).toBe(4); expect(mesh.position.z).toBe(7);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-4",
      type: "code",
      language: "javascript",
      title: "От пикселей к лучу",
      prompt: `Мышь сообщает положение в **пикселях** (начало в верхнем левом углу, \`y\` растёт вниз), а Three.js ждёт **нормализованные координаты** (NDC):
\`x\` от \`-1\` (слева) до \`1\` (справа), \`y\` от \`-1\` (снизу) до \`1\` (сверху). Напишите \`ndcFromPixels(x, y, width, height)\`: она возвращает объект \`{ x, y }\`
с этими координатами для точки \`(x, y)\` на холсте размером \`width × height\` пикселей.
Формулы: \`ndcX = x / width * 2 - 1\`, \`ndcY = -(y / height) * 2 + 1\`. Обратите внимание: ось \`y\` переворачивается.`,
      hints: [
        "Верните объект: `return { x: ..., y: ... };`. Подойдёт и `new THREE.Vector2(x, y)`.",
        "Центр холста (400, 300 при 800 × 600) должен дать (0, 0), верхний левый угол — (−1, 1), нижний правый — (1, −1).",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction ndcFromPixels(x, y, width, height) {\n  // Верните { x, y }\n}\n',
      solution: `import * as THREE from "three";

function ndcFromPixels(x, y, width, height) {
  return new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1);
}
`,
      tests: [
        {
          name: "Центр холста — (0, 0)",
          code: "const p = ndcFromPixels(400, 300, 800, 600); expect(p.x).toBeCloseTo(0, 10); expect(p.y).toBeCloseTo(0, 10);",
        },
        {
          name: "Верхний левый угол — (−1, 1)",
          code: "const p = ndcFromPixels(0, 0, 800, 600); expect(p.x).toBeCloseTo(-1, 10); expect(p.y).toBeCloseTo(1, 10);",
        },
        {
          name: "Нижний правый угол — (1, −1)",
          code: "const p = ndcFromPixels(800, 600, 800, 600); expect(p.x).toBeCloseTo(1, 10); expect(p.y).toBeCloseTo(-1, 10);",
        },
        {
          name: "Точка на четверти ширины и высоты — (−0,5; 0,5)",
          code: "const p = ndcFromPixels(200, 150, 800, 600); expect(p.x).toBeCloseTo(-0.5, 10); expect(p.y).toBeCloseTo(0.5, 10);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-5",
      type: "code",
      language: "javascript",
      title: "Что под курсором",
      prompt: `Напишите \`pickObject(scene, camera, ndc)\`. Пустите луч из камеры через точку \`ndc\` (объект \`{ x, y }\` в нормализованных координатах) и верните **ближайший** объект сцены,
который луч пересёк, или \`null\`, если луч ничего не задел.
Порядок действий: создайте \`new THREE.Raycaster()\`, вызовите \`raycaster.setFromCamera(ndc, camera)\`, затем \`raycaster.intersectObjects(scene.children, true)\`.
Метод вернёт массив попаданий, отсортированный от ближних к дальним; у каждого есть поле \`object\`.`,
      hints: [
        "Если массив попаданий пуст, верните `null`; иначе `hits[0].object`.",
        "Второй аргумент `true` в `intersectObjects` заставляет искать и среди вложенных объектов (например, внутри групп).",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction pickObject(scene, camera, ndc) {\n  // Верните ближайший объект или null\n}\n',
      solution: `import * as THREE from "three";

function pickObject(scene, camera, ndc) {
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(scene.children, true);

  return hits.length > 0 ? hits[0].object : null;
}
`,
      tests: [
        {
          name: "Луч в центр попадает в куб",
          code: `${pickSetup} const box = makeBox(0, 0); scene.add(box); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(box);`,
        },
        {
          name: "Если на пути два куба, берётся ближайший",
          code: `${pickSetup} const near = makeBox(0, 0); const far = makeBox(0, -5); scene.add(far, near); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(near);`,
        },
        {
          name: "Мимо всех объектов возвращается null",
          code: `${pickSetup} scene.add(makeBox(0, 0)); refresh(); expect(pickObject(scene, camera, { x: 0.95, y: 0.95 })).toBeNull();`,
        },
        {
          name: "Луч попадает в куб, стоящий сбоку",
          code: `${pickSetup} const side = makeBox(3, 0); scene.add(side); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBeNull(); expect(pickObject(scene, camera, { x: 0.52, y: 0 })).toBe(side);`,
        },
        {
          name: "Объекты внутри группы тоже находятся",
          code: `${pickSetup} const group = new THREE.Group(); const box = makeBox(0, 0); group.add(box); scene.add(group); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(box);`,
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что делает `requestAnimationFrame(функция)`?",
      options: [
        "Просит браузер вызвать вашу функцию перед отрисовкой следующего кадра",
        "Сразу рисует кадр",
        "Останавливает анимацию",
        "Ускоряет видеокарту",
      ],
      correct: 0,
      explanation:
        "Это основа любого цикла анимации: функция сама просит вызвать себя снова. Браузер подстраивается под частоту монитора и не тратит силы, когда вкладка скрыта.",
    },
    {
      prompt: "Зачем умножать скорость на `delta` (время с прошлого кадра)?",
      options: [
        "Чтобы скорость в секунду не зависела от частоты кадров компьютера",
        "Чтобы анимация шла медленнее",
        "Чтобы экономить память",
        "Это нужно только для вращения",
      ],
      correct: 0,
      explanation:
        "Если двигать на фиксированный шаг за кадр, игра пойдёт быстрее на быстром мониторе. Шаг `скорость × delta` даёт одинаковое расстояние за секунду на любой частоте.",
    },
    {
      prompt: "В каких единицах `timer.getDelta()` возвращает время?",
      options: ["В секундах", "В миллисекундах", "В кадрах", "В пикселях"],
      correct: 0,
      explanation:
        "Значение вроде `0.0166` означает 16,6 мс при 60 кадрах в секунду. Поэтому скорости в играх удобно задавать «единиц в секунду».",
    },
    {
      prompt: "Что делает `Raycaster`?",
      options: [
        "Пускает луч в сцену и сообщает, какие объекты он пересёк и на каком расстоянии",
        "Рисует лучи света",
        "Ускоряет рендеринг",
        "Создаёт тени",
      ],
      correct: 0,
      explanation:
        "Это основной способ «потрогать» трёхмерный мир: выбор объекта мышью, выстрел, проверка прямой видимости между врагом и игроком. Попадания отсортированы от ближнего к дальнему.",
    },
    {
      prompt: "Чем нормализованные координаты (NDC) отличаются от пикселей мыши по оси Y?",
      options: [
        "В NDC ось Y направлена вверх: +1 сверху, −1 снизу; в пикселях Y растёт вниз",
        "Ничем не отличаются",
        "В NDC Y всегда равен нулю",
        "В NDC Y измеряется в радианах",
      ],
      correct: 0,
      explanation:
        "Поэтому в формуле `-(y / height) * 2 + 1` стоит минус. Забыв его, вы получите зеркальный результат: клик вверху экрана попадёт в предмет, лежащий внизу.",
    },
  ],
};
