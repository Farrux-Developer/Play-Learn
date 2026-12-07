import type { Level } from "@/content/world-schema";

const html =
  '<div class="path">\n  <div class="stone"></div>\n  <div class="stone"></div>\n  <div class="stone"></div>\n</div>\n';

export const layout: Level = {
  id: "world-web-layout",
  slug: "layout",
  title: "Toshlar yoʻlagi",
  goal: "Flexbox yordamida elementlarni qatorga terish va boʻsh joyni ular orasida taqsimlash.",
  lessonId: "web-flexbox-grid",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Bu boʻgʻozdan toshlar orqali oʻtiladi, lekin ular uyulib yotibdi. Elementlarni qatorga terishga Flexbox yordam beradi — bu CSS dagi joylashtirish usuli.",
    },
    {
      type: "say",
      text: "`display: flex` konteynerga yoziladi — ichida boshqa elementlar joylashgan elementga. Shunda uning bolalari, yaʼni ichidagi elementlar, bitta qatorga turadi.",
    },
    {
      type: "try",
      text: "Bosing, toshlar bir-biriga yopishib qatorga turadi. Hozircha faqat uchinchisigacha sakrash mumkin.",
      button: "display: flex",
      scene: { stones: [0.5, 1.5, 2.5] },
    },
    {
      type: "say",
      text: "`gap` bolalar orasidagi masofani belgilaydi, `justify-content` esa qatordagi boʻsh joyni qayerga qoʻyishni hal qiladi: bolalarni boshiga, oʻrtasiga surish yoki joyni teng boʻlish.",
    },
  ],
  challenges: [
    {
      id: "world-web-layout-1",
      kind: "web",
      editable: "css",
      title: "Oraliqli qator",
      goal: "Toshlarni qatorga tering va ularni bir-biridan uzoqlashtiring: qoʻshni toshlar orasida `48px`, yaʼni bir yarim metr boʻlishi kerak.",
      success: "Toshlar bitta qatorda, oralari 48 piksel, yoʻlak esa chetga yetadi.",
      hints: [
        "Flexbox qaysi xossa bilan yoqiladi va u qayerga yoziladi: toshgami yoki toshlar joylashgan elementgami?",
        "Toshlar qatorga turdi, lekin bir-biriga yopishgan. Konteyner bolalari orasidagi masofani qaysi xossa belgilaydi?",
        "Bir metr 32 piksel boʻlsa, bir yarim metr necha piksel boʻladi?",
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
          label: "Yoʻlak — flex konteyner",
          selector: ".path",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "Toshlar orasida 48px",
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
      title: "Chetlardagi toshlar",
      goal: "`gap` siz ishlang: chetki toshlar yoʻlakning chetlariga, oʻrtadagisi esa oʻrtaga tursin. Buning uchun `justify-content` bor.",
      success: "Birinchi tosh chap chetda, oxirgisi oʻng chetda, oʻrtadagisi aynan oʻrtada.",
      hints: [
        "Bolalarni qator boʻylab qanday taqsimlashni qaysi xossa hal qiladi?",
        "Hozir yoʻlakdagi butun boʻsh joy qayerda? Uni toshlar orasida teng boʻlish uchun nima qilish kerak?",
        "`justify-content` qiymatlari boʻsh joy qayerga ketishini aytadi. Qaysi biri uni toshlar “orasiga” (inglizcha between) qoʻyadi?",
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
          label: "Yoʻlak — flex konteyner",
          selector: ".path",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "Boʻsh joy toshlar orasida",
          selector: ".path",
          property: "justify-content",
          value: "space-between",
        },
      ],
      measure: { stones: ".stone" },
    },
  ],
};
