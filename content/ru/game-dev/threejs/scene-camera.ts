import type { Lesson } from "@/content/schema";

export const sceneCamera: Lesson = {
  id: "game-scene-camera",
  slug: "scene-camera",
  title: "Сцена, камера и рендерер",
  summary: "Три главных предмета любой 3D-сцены и система координат.",
  minutes: 40,
  tasks: [
    {
      id: "game-scene-camera-1",
      type: "code",
      language: "javascript",
      title: "Сцена и камера",
      prompt: `Напишите функцию \`createStage(width, height)\`. Она возвращает объект
\`{ scene, camera }\`:
- \`scene\` — новая \`THREE.Scene\`;
- \`camera\` — \`THREE.PerspectiveCamera\` с углом обзора 60, соотношением сторон
\`width / height\`, ближней границей 0.1 и дальней 100.`,
      hints: [
        "Камера создаётся так: `new THREE.PerspectiveCamera(fov, aspect, near, far)`.",
        "Объект с двумя полями можно вернуть коротко: `return { scene, camera };`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createStage(width, height) {\n  // Ваш код\n}\n',
      solution:
        'import * as THREE from "three";\n\nfunction createStage(width, height) {\n  const scene = new THREE.Scene();\n  const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);\n\n  return { scene, camera };\n}\n',
      tests: [
        {
          name: "Возвращает сцену",
          code: "expect(createStage(800, 600).scene).toBeInstanceOf(THREE.Scene);",
        },
        {
          name: "Камера настроена по заданию",
          code: "const { camera } = createStage(800, 400); expect(camera).toBeInstanceOf(THREE.PerspectiveCamera); expect([camera.fov, camera.aspect, camera.near, camera.far]).toEqual([60, 2, 0.1, 100]);",
        },
      ],
    },
    {
      id: "game-scene-camera-2",
      type: "code",
      language: "javascript",
      title: "Отодвиньте камеру",
      prompt: `Напишите функцию \`placeCamera(camera)\`. Она ставит камеру в точку
x = 0, y = 3, z = 8 и направляет её взгляд в начало координат (0, 0, 0).`,
      hints: [
        "Положение задаётся методом `camera.position.set(x, y, z)`.",
        "Повернуть камеру к точке умеет `camera.lookAt(0, 0, 0)`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction placeCamera(camera) {\n  // Ваш код\n}\n',
      solution:
        'import * as THREE from "three";\n\nfunction placeCamera(camera) {\n  camera.position.set(0, 3, 8);\n  camera.lookAt(0, 0, 0);\n}\n',
      tests: [
        {
          name: "Камера стоит в точке (0, 3, 8)",
          code: "const camera = new THREE.PerspectiveCamera(); placeCamera(camera); expect(camera.position.toArray()).toEqual([0, 3, 8]);",
        },
        {
          name: "Камера смотрит в начало координат",
          code: "const camera = new THREE.PerspectiveCamera(); placeCamera(camera); const forward = camera.getWorldDirection(new THREE.Vector3()); const wanted = new THREE.Vector3(0, -3, -8).normalize(); expect(forward.distanceTo(wanted)).toBeLessThan(0.001);",
        },
      ],
    },
    {
      id: "game-scene-camera-3",
      type: "number",
      title: "Расстояние до цели",
      prompt:
        "Камера стоит в точке (0, 3, 4), а куб — в начале координат (0, 0, 0). Чему равно расстояние между ними?",
      hints: [
        "Это теорема Пифагора: корень из суммы квадратов разностей координат.",
        "Посчитайте √(0² + 3² + 4²).",
      ],
      answer: 5,
      explanation:
        "√(0 + 9 + 16) = √25 = 5. В Three.js то же самое считает `camera.position.distanceTo(cube.position)`.",
    },
  ],
  quiz: [
    {
      prompt: "Что обязательно нужно, чтобы увидеть 3D-картинку в Three.js?",
      options: [
        "Сцена, камера и рендерер",
        "Только файл с 3D-моделью",
        "Только камера",
        "Сцена и звуковая дорожка",
      ],
      correct: 0,
      explanation:
        "Сцена хранит объекты, камера определяет точку зрения, рендерер рисует картинку.",
    },
    {
      prompt: "Какая ось в Three.js по умолчанию направлена вверх?",
      options: ["X", "Y", "Z", "Ни одна"],
      correct: 1,
      explanation: "X — вправо, Y — вверх, Z — в сторону зрителя.",
    },
    {
      prompt: "Что такое `fov` у перспективной камеры?",
      options: [
        "Скорость камеры",
        "Расстояние до ближайшего объекта",
        "Вертикальный угол обзора в градусах",
        "Количество кадров в секунду",
      ],
      correct: 2,
      explanation: "Чем больше угол обзора, тем шире захват и мельче кажутся объекты.",
    },
    {
      prompt: "Куб поставили в начало координат, а камеру не двигали. Что будет на экране?",
      options: [
        "Куб крупным планом, как положено",
        "Камера окажется внутри куба, и его не будет видно",
        "Ошибка при запуске",
        "Куб будет в левом верхнем углу",
      ],
      correct: 1,
      explanation:
        "И камера, и новые объекты появляются в точке (0, 0, 0). Камеру отодвигают, например по оси Z.",
    },
    {
      prompt: "Объект находится дальше значения `far` камеры. Что произойдёт?",
      options: [
        "Он станет прозрачным наполовину",
        "Он не будет нарисован",
        "Камера сама приблизится",
        "Он нарисуется поверх остальных",
      ],
      correct: 1,
      explanation: "Камера рисует только то, что лежит между `near` и `far`.",
    },
  ],
};
