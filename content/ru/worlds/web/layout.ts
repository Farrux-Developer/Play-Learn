import type { Level } from "@/content/world-schema";

const html =
  '<div class="path">\n  <div class="stone"></div>\n  <div class="stone"></div>\n  <div class="stone"></div>\n</div>\n';

export const layout: Level = {
  id: "world-web-layout",
  slug: "layout",
  title: "Тропа из камней",
  goal: "Выстраивать элементы в ряд с Flexbox и распределять между ними свободное место.",
  lessonId: "web-flexbox-grid",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Через этот пролив ведут камни, но они свалены в кучу. Расставить элементы в ряд помогает Flexbox — способ раскладки в CSS.",
    },
    {
      type: "say",
      text: "Свойство `display: flex` пишут у контейнера — элемента, внутри которого лежат другие. Тогда его дети, вложенные элементы, встают в одну строку.",
    },
    {
      type: "try",
      text: "Нажмите, и камни встанут в ряд вплотную друг к другу. Допрыгнуть пока можно только до третьего.",
      button: "display: flex",
      scene: { stones: [0.5, 1.5, 2.5] },
    },
    {
      type: "say",
      text: "Свойство `gap` задаёт расстояние между детьми, а `justify-content` решает, куда девать свободное место в строке: прижать детей к началу, к середине или разложить поровну.",
    },
  ],
  challenges: [
    {
      id: "world-web-layout-1",
      kind: "web",
      editable: "css",
      title: "Ряд с промежутками",
      goal: "Выстройте камни в ряд и раздвиньте их: между соседними камнями должно быть `48px`, полтора метра.",
      success: "Камни стоят в одну строку, между ними по 48 пикселей, и тропа доходит до края.",
      hints: [
        "Какое свойство включает Flexbox и у кого его писать: у камня или у элемента, в котором камни лежат?",
        "Камни встали в ряд, но стоят вплотную. Какое свойство задаёт расстояние между детьми контейнера?",
        "Полтора метра — это сколько пикселей, если метр равен 32 пикселям?",
      ],
      starter: {
        html,
        css: ".path {\n  width: 192px;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      solution: {
        html,
        css: ".path {\n  width: 192px;\n  display: flex;\n  gap: 48px;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Тропа — flex-контейнер",
          selector: ".path",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "Между камнями 48px",
          selector: ".path",
          property: "column-gap",
          value: "48px",
        },
      ],
      measure: { stones: ".stone" },
    },
    {
      id: "world-web-layout-2",
      kind: "web",
      editable: "css",
      title: "Камни по краям",
      goal: "Обойдитесь без `gap`: пусть крайние камни встанут к краям тропы, а средний — посередине. Для этого есть `justify-content`.",
      success: "Первый камень у левого края, последний у правого, средний ровно посередине.",
      hints: [
        "Какое свойство решает, как распределить детей вдоль строки?",
        "Где сейчас всё свободное место на тропе? Как сделать, чтобы оно поделилось между камнями поровну?",
        "Значения `justify-content` описывают, куда девать свободное место. Какое из них кладёт его «между» (по-английски between) камнями?",
      ],
      starter: {
        html,
        css: ".path {\n  width: 192px;\n  display: flex;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      solution: {
        html,
        css: ".path {\n  width: 192px;\n  display: flex;\n  justify-content: space-between;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Тропа — flex-контейнер",
          selector: ".path",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "Место разложено между камнями",
          selector: ".path",
          property: "justify-content",
          value: "space-between",
        },
      ],
      measure: { stones: ".stone" },
    },
  ],
};
