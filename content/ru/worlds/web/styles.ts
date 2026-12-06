import type { Level } from "@/content/world-schema";

export const styles: Level = {
  id: "world-web-styles",
  slug: "styles",
  title: "Стили платформы",
  goal: "Менять вид элементов правилами CSS: их ширину, цвет и скругление углов.",
  lessonId: "web-css-basics",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Теги говорят, что лежит на странице, а CSS — как это выглядит. CSS — язык оформления: цвета, размеры, отступы, скругления.",
    },
    {
      type: "say",
      text: "Правило CSS — это селектор и свойства в фигурных скобках: `.platform { width: 64px; }`. Селектор `.platform` с точкой выбирает элементы с классом `platform`, то есть с такой меткой в разметке.",
    },
    {
      type: "try",
      text: "Свойство `width` задаёт ширину. Здесь 32 пикселя страницы — это метр мира. Нажмите и посмотрите, как платформа вытянется на шесть метров.",
      button: "width: 192px",
      scene: { platform: { width: 6, depth: 1, color: null, radius: 0 } },
    },
    {
      type: "say",
      text: "Свойство `background-color` красит фон, `border-radius` скругляет углы. Каждое свойство пишут как «имя: значение» и заканчивают точкой с запятой.",
    },
  ],
  challenges: [
    {
      id: "world-web-styles-1",
      kind: "web",
      editable: "css",
      title: "Платформа через обрыв",
      goal: "Сделайте платформу шириной `224px` (семь метров, чуть больше обрыва) и цвета `teal`, как просит наставник.",
      success: "Платформа шириной 224 пикселя и цвета teal перекрывает обрыв.",
      hints: [
        "Какое свойство отвечает за ширину и сколько пикселей нужно, если метр — это 32 пикселя, а платформа должна быть семь метров?",
        "Как по-английски называется цвет фона и как в CSS пишут свойство из двух слов: через пробел или через дефис?",
        "Посмотрите на строку `height: 32px;`: из каких трёх частей она состоит и чего не хватает в вашей строке, если платформа не изменилась?",
      ],
      starter: {
        html: '<div class="platform"></div>\n',
        css: ".platform {\n  width: 64px;\n  height: 32px;\n}\n",
      },
      solution: {
        html: '<div class="platform"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Ширина платформы 224px",
          selector: ".platform",
          property: "width",
          value: "224px",
        },
        {
          type: "style",
          label: "Платформа цвета teal",
          selector: ".platform",
          property: "background-color",
          value: "teal",
        },
      ],
      measure: { platform: ".platform" },
    },
    {
      id: "world-web-styles-2",
      kind: "web",
      editable: "css",
      title: "Только вторая платформа",
      goal: "Покрасьте в `orange` и скруглите на `16px` только вторую платформу: у неё есть ещё и класс `bridge`. Первая должна остаться цвета teal.",
      success: "Вторая платформа оранжевая и скруглённая, первая осталась прежней.",
      hints: [
        "Как в CSS выбрать элементы по классу: какой знак ставят перед его именем?",
        "Если написать правило для `.platform`, сколько платформ оно изменит? А какой класс есть только у второй?",
        "Когда два правила задают одному элементу один и тот же цвет, какое из них побеждает: верхнее или нижнее?",
      ],
      starter: {
        html: '<div class="platform"></div>\n<div class="platform bridge"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n\n/* Правило для второй платформы */\n",
      },
      solution: {
        html: '<div class="platform"></div>\n<div class="platform bridge"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n\n.bridge {\n  background-color: orange;\n  border-radius: 16px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Вторая платформа цвета orange",
          selector: ".bridge",
          property: "background-color",
          value: "orange",
        },
        {
          type: "style",
          label: "Углы второй платформы скруглены на 16px",
          selector: ".bridge",
          property: "border-top-left-radius",
          value: "16px",
        },
        {
          type: "style",
          label: "Первая платформа осталась цвета teal",
          selector: ".platform:not(.bridge)",
          property: "background-color",
          value: "teal",
        },
      ],
      measure: { platform: ".bridge" },
    },
  ],
};
