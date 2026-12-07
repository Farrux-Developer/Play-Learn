import type { Island } from "@/content/island-schema";

export const gameDevIsland: Island = {
  track: "game-dev",
  name: "Остров Геймдева",
  boss: {
    name: "Баг Сквозных Стен",
    phases: [
      {
        kind: "debug",
        id: "island-game-dev-boss-1",
        title: "Мимо цели",
        prompt:
          "Шары проходят друг сквозь друга, а далёкие считаются столкнувшимися. Найдите ошибку и выберите исправление.",
        code: [
          "function hits(a, b) {",
          "  const dx = a.x - b.x;",
          "  const dy = a.y - b.y;",
          "  return Math.hypot(dx, dy) > a.r + b.r;",
          "}",
        ],
        bug: 3,
        fixes: [
          "  return Math.hypot(dx, dy) < a.r + b.r;",
          "  return Math.hypot(dx, dy) > a.r - b.r;",
          "  return dx + dy < a.r + b.r;",
        ],
        fix: 0,
        explanation:
          "Два круга касаются, когда расстояние между центрами меньше суммы радиусов. Знак > проверял обратное.",
      },
      {
        kind: "order",
        id: "island-game-dev-boss-2",
        title: "Состояние меню",
        prompt: "Соберите код: из меню по нажатию игра переходит в состояние игры.",
        lines: [
          "switch (state) {",
          '  case "menu":',
          '    if (pressed) state = "play";',
          "    break;",
          "}",
        ],
        explanation:
          "switch выбирает ветку по состоянию. Внутри case стоит проверка, а break заканчивает ветку, чтобы код не провалился в следующую.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-game-dev-1-1",
        title: "Игровой цикл",
        prompt: "Расставьте по порядку, что игра делает в каждом кадре.",
        slots: [
          { label: "Шаг 1", part: "Прочитать ввод игрока" },
          { label: "Шаг 2", part: "Обновить мир" },
          { label: "Шаг 3", part: "Нарисовать кадр" },
        ],
        extras: ["Перезапустить игру"],
        explanation:
          "Сначала узнаём, что нажал игрок, потом двигаем мир с учётом этого, и только потом рисуем то, что получилось. Так кадр всегда показывает свежий мир.",
      },
      {
        kind: "order",
        id: "island-game-dev-1-2",
        title: "Шаг времени",
        prompt: "Соберите игровой цикл: посчитать шаг времени, обновить мир, нарисовать.",
        lines: [
          "function loop(time) {",
          "  const dt = (time - last) / 1000;",
          "  last = time;",
          "  update(dt);",
          "  render();",
          "}",
        ],
        explanation:
          "Шаг времени считают от прошлого кадра, поэтому last обновляют только после этого. Мир обновляют до рисования, чтобы кадр не отставал.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-game-dev-2-1",
        title: "Быстрое падение",
        prompt:
          "На мощном компьютере герой падает быстрее, чем на слабом. Найдите ошибку и выберите исправление.",
        code: [
          "velocity.y -= gravity * dt;",
          "position.y += velocity.y;",
          "if (position.y < 0) position.y = 0;",
        ],
        bug: 1,
        fixes: [
          "position.y += velocity.y * dt;",
          "position.y = velocity.y;",
          "position.y -= velocity.y * dt;",
        ],
        fix: 0,
        explanation:
          "Скорость — это метры в секунду. Чтобы узнать, сколько пройдено за кадр, её умножают на шаг времени dt, иначе больше кадров значит больше пути.",
      },
      {
        kind: "scheme",
        id: "island-game-dev-2-2",
        title: "Три кита Three.js",
        prompt: "Подберите к каждой роли объект Three.js.",
        slots: [
          { label: "Что показываем", part: "Сцена" },
          { label: "Откуда смотрим", part: "Камера" },
          { label: "Кто рисует", part: "Рендерер" },
        ],
        extras: ["Таймер"],
        explanation:
          "Сцена хранит объекты, камера решает, какая их часть видна, а рендерер рисует сцену глазами камеры. Таймер только отсчитывает время.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-game-dev-3-1",
        title: "Вращение по таймеру",
        prompt: "Соберите функцию кадра, которая вращает куб с одной скоростью на любом экране.",
        lines: [
          "const timer = new THREE.Timer();",
          "function animate() {",
          "  timer.update();",
          "  cube.rotation.y += timer.getDelta();",
          "  renderer.render(scene, camera);",
          "}",
        ],
        explanation:
          "Таймер создают один раз. В каждом кадре его сначала обновляют, потом берут прошедшие секунды, поворачивают куб и рисуют кадр.",
      },
    ],
  ],
};
