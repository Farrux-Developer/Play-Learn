import type { Level } from "@/content/world-schema";

export const styles: Level = {
  id: "world-web-styles",
  slug: "styles",
  title: "Platforma uslublari",
  goal: "CSS qoidalari bilan elementlarning koʻrinishini oʻzgartirish: eni, rangi va burchaklarining yumaloqligi.",
  lessonId: "web-css-basics",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Teglar sahifada nima borligini aytadi, CSS esa uning qanday koʻrinishini. CSS — bezash tili: ranglar, oʻlchamlar, oraliqlar, yumaloq burchaklar.",
    },
    {
      type: "say",
      text: "CSS qoidasi — selektor va jingalak qavs ichidagi xossalar: `.platform { width: 64px; }`. Nuqtali `.platform` selektori `platform` klassli, yaʼni belgilashda shunday yorligʻi bor elementlarni tanlaydi.",
    },
    {
      type: "try",
      text: "`width` xossasi enni belgilaydi. Bu yerda sahifaning 32 pikseli — olamning bir metri. Bosing va platforma olti metrga choʻzilishini koʻring.",
      button: "width: 192px",
      scene: { platform: { width: 6, depth: 1, color: null, radius: 0 } },
    },
    {
      type: "say",
      text: "`background-color` fonni boʻyaydi, `border-radius` burchaklarni yumaloqlaydi. Har bir xossa “nom: qiymat” koʻrinishida yoziladi va nuqtali vergul bilan tugaydi.",
    },
  ],
  challenges: [
    {
      id: "world-web-styles-1",
      kind: "web",
      editable: "css",
      title: "Jarlik ustidan platforma",
      goal: "Ustoz soʻraganidek, platformaning enini `224px` (yetti metr, jarlikdan sal kattaroq) va rangini `teal` qiling.",
      success: "Eni 224 piksel boʻlgan teal rangli platforma jarlikni yopdi.",
      hints: [
        "Qaysi xossa enni bildiradi va bir metr 32 piksel boʻlsa, yetti metrlik platforma uchun necha piksel kerak?",
        "Fon rangi inglizcha qanday ataladi va CSS da ikki soʻzli xossa qanday yoziladi: boʻsh joy bilanmi yoki chiziqcha bilanmi?",
        "`height: 32px;` qatoriga qarang: u qaysi uch qismdan iborat va platforma oʻzgarmagan boʻlsa, sizning qatoringizda nima yetishmayapti?",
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
          label: "Platformaning eni 224px",
          selector: ".platform",
          property: "width",
          value: "224px",
        },
        {
          type: "style",
          label: "Platforma teal rangida",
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
      title: "Faqat ikkinchi platforma",
      goal: "Faqat ikkinchi platformani `orange` rangga boʻyang va `16px` ga yumaloqlang: unda `bridge` klassi ham bor. Birinchisi teal rangida qolishi kerak.",
      success: "Ikkinchi platforma toʻq sariq va yumaloq, birinchisi esa oʻzgarmadi.",
      hints: [
        "CSS da elementlar klassi boʻyicha qanday tanlanadi: klass nomidan oldin qaysi belgi qoʻyiladi?",
        "`.platform` uchun qoida yozsangiz, u nechta platformani oʻzgartiradi? Qaysi klass faqat ikkinchisida bor?",
        "Ikki qoida bitta elementga bir xil rang bersa, qaysi biri yutadi: yuqoridagimi yoki pastdagimi?",
      ],
      starter: {
        html: '<div class="platform"></div>\n<div class="platform bridge"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n\n/* Ikkinchi platforma uchun qoida */\n",
      },
      solution: {
        html: '<div class="platform"></div>\n<div class="platform bridge"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n\n.bridge {\n  background-color: orange;\n  border-radius: 16px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Ikkinchi platforma orange rangida",
          selector: ".bridge",
          property: "background-color",
          value: "orange",
        },
        {
          type: "style",
          label: "Ikkinchi platformaning burchaklari 16px ga yumaloq",
          selector: ".bridge",
          property: "border-top-left-radius",
          value: "16px",
        },
        {
          type: "style",
          label: "Birinchi platforma teal rangida qoldi",
          selector: ".platform:not(.bridge)",
          property: "background-color",
          value: "teal",
        },
      ],
      measure: { platform: ".bridge" },
    },
  ],
};
