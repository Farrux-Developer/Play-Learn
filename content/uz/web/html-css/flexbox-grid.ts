import type { Lesson } from "@/content/schema";

export const flexboxGrid: Lesson = {
  id: "web-flexbox-grid",
  slug: "flexbox-grid",
  title: "Flexbox, Grid va moslashuvchanlik",
  summary:
    "Bloklarni qatorga va toʻrga qanday joylash kerakki, sahifa telefonda ham yaxshi koʻrinsin.",
  minutes: 45,
  tasks: [
    {
      id: "web-flexbox-grid-1",
      type: "web",
      title: "Bir qatorli menyu",
      prompt: `\`.menu\` blokini moslashuvchan konteynerga aylantiring:
- \`display: flex\`, shunda havolalar bir qatorga turadi;
- ular orasidagi masofa \`gap: 16px\`;
- \`justify-content: space-between\`, shunda boʻsh joy havolalar orasiga taqsimlanadi.`,
      hints: [
        "Uchala xossa ham `.menu` uchun bitta qoidada yoziladi.",
        "`display: flex` boʻlmasa, qolgan ikki xossa ishlamaydi: ular faqat flex-konteynerni boshqaradi.",
      ],
      starter: {
        html: '<nav class="menu">\n  <a href="#">Bosh sahifa</a>\n  <a href="#">Katalog</a>\n  <a href="#">Aloqa</a>\n</nav>\n',
        css: "",
      },
      solution: {
        html: '<nav class="menu">\n  <a href="#">Bosh sahifa</a>\n  <a href="#">Katalog</a>\n  <a href="#">Aloqa</a>\n</nav>\n',
        css: ".menu {\n  display: flex;\n  gap: 16px;\n  justify-content: space-between;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Menyu — flex-konteyner",
          selector: ".menu",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "Havolalar orasidagi masofa 16px",
          selector: ".menu",
          property: "column-gap",
          value: "16px",
        },
        {
          type: "style",
          label: "Havolalar kenglik boʻylab taqsimlangan",
          selector: ".menu",
          property: "justify-content",
          value: "space-between",
        },
      ],
    },
    {
      id: "web-flexbox-grid-2",
      type: "web",
      title: "Uch ustunli galereya",
      prompt: `\`.gallery\` blokidan toʻr yasang: \`display: grid\`, kengligi bir xil uchta ustun
(\`grid-template-columns: repeat(3, 1fr)\`) va \`gap: 12px\` oraliqlari.`,
      hints: [
        "`1fr` — boʻsh joyning bir ulushi. Uchta bir xil ulush uchta teng ustun beradi.",
        "`repeat(3, 1fr)` — `1fr 1fr 1fr` ning qisqa yozuvi.",
      ],
      starter: {
        html: '<div class="gallery">\n  <div class="item">1</div>\n  <div class="item">2</div>\n  <div class="item">3</div>\n  <div class="item">4</div>\n  <div class="item">5</div>\n  <div class="item">6</div>\n</div>\n',
        css: ".item {\n  background: #dbeafe;\n  padding: 24px;\n  text-align: center;\n}\n",
      },
      solution: {
        html: '<div class="gallery">\n  <div class="item">1</div>\n  <div class="item">2</div>\n  <div class="item">3</div>\n  <div class="item">4</div>\n  <div class="item">5</div>\n  <div class="item">6</div>\n</div>\n',
        css: ".item {\n  background: #dbeafe;\n  padding: 24px;\n  text-align: center;\n}\n\n.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}\n",
      },
      checks: [
        { type: "columns", label: "Toʻrda uchta ustun bor", selector: ".gallery", count: 3 },
        {
          type: "style",
          label: "Ustunlar orasidagi masofa 12px",
          selector: ".gallery",
          property: "column-gap",
          value: "12px",
        },
        {
          type: "style",
          label: "Qatorlar orasidagi masofa 12px",
          selector: ".gallery",
          property: "row-gap",
          value: "12px",
        },
      ],
    },
    {
      id: "web-flexbox-grid-3",
      type: "web",
      title: "Moslashuvchan kartochkalar",
      prompt: `\`.cards\` toʻri tayyor, lekin ustunlari berilmagan. Shunday qilingki:
- tor ekranda (odatiy holat) **bitta** ustun boʻlsin: \`grid-template-columns: 1fr\`;
- kengligi \`700px\` dan boshlanadigan ekranlarda **ikkita** ustun boʻlsin (\`@media (min-width: 700px)\` orqali).`,
      hints: [
        "Avval kichik ekranlar uchun qoidani yozing, keyin uni oʻzgartiradigan media-soʻrovni qoʻshing.",
        "Media-soʻrov — shartli qoida: `@media (min-width: 700px) { .cards { … } }`.",
      ],
      starter: {
        html: '<div class="cards">\n  <div class="card">Bir</div>\n  <div class="card">Ikki</div>\n  <div class="card">Uch</div>\n  <div class="card">Toʻrt</div>\n</div>\n',
        css: ".cards {\n  display: grid;\n  gap: 16px;\n}\n\n.card {\n  background: #dcfce7;\n  padding: 24px;\n}\n",
      },
      solution: {
        html: '<div class="cards">\n  <div class="card">Bir</div>\n  <div class="card">Ikki</div>\n  <div class="card">Uch</div>\n  <div class="card">Toʻrt</div>\n</div>\n',
        css: ".cards {\n  display: grid;\n  gap: 16px;\n  grid-template-columns: 1fr;\n}\n\n@media (min-width: 700px) {\n  .cards {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n\n.card {\n  background: #dcfce7;\n  padding: 24px;\n}\n",
      },
      checks: [
        {
          type: "columns",
          label: "400px ekranda — bitta ustun",
          selector: ".cards",
          count: 1,
          width: 400,
        },
        {
          type: "columns",
          label: "900px ekranda — ikkita ustun",
          selector: ".cards",
          count: 2,
          width: 900,
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Ota elementga `display: flex` berilsa, uning bola elementlari bilan nima boʻladi?",
      options: [
        "Ular asosiy oʻq boʻylab bir qatorga tiziladi",
        "Ular yoʻqoladi",
        "Ular bir xil rangga kiradi",
        "Ular uch ustunli toʻrga tiziladi",
      ],
      correct: 0,
      explanation:
        "Odatda flex-elementlar bir qatorda turadi. Yoʻnalishni `flex-direction` xossasi bilan oʻzgartirish mumkin.",
    },
    {
      prompt: "Flex- va grid-konteyner elementlari orasidagi masofani qaysi xossa belgilaydi?",
      options: ["`margin-between`", "`space`", "`gap`", "`padding-gap`"],
      correct: 2,
      explanation:
        "`gap` flexboxda ham, gridda ham ishlaydi va har bir elementning tashqi oraligʻi bilan ovora boʻlishdan qutqaradi.",
    },
    {
      prompt: "`grid-template-columns: 1fr 2fr` yozuvi nimani anglatadi?",
      options: [
        "Ikkita ustun: ikkinchisi birinchisidan ikki barobar keng",
        "Kengligi 3px boʻlgan bitta ustun",
        "Kengligi bir xil ikkita ustun",
        "Kengligi 1 va 2 piksel boʻlgan ustunlar",
      ],
      correct: 0,
      explanation:
        "`fr` — boʻsh joyning ulushi: jami uch ulush, shundan biri birinchi ustunga, ikkitasi ikkinchisiga tegadi.",
    },
    {
      prompt: "`@media (min-width: 700px)` media-soʻrovi nima uchun kerak?",
      options: [
        "Ichidagi qoidalar faqat kengligi 700 pikseldan kam boʻlmagan ekranlarda ishlashi uchun",
        "Sahifa kengligini cheklash uchun",
        "700 ga 700 oʻlchamli rasmni koʻrsatish uchun",
        "Sahifani kattalashtirishni taqiqlash uchun",
      ],
      correct: 0,
      explanation:
        "Bu shart: qavs ichidagi qoidalar faqat oyna yetarlicha keng boʻlgandagina qoʻllanadi. Sahifa telefonga va kompyuterga shu tarzda moslanadi.",
    },
    {
      prompt: "Moslashuvchan sahifa tuzishda koʻpincha nima maslahat beriladi?",
      options: [
        "Avval katta ekranlar uchun bezab, keyin telefonlar uchun hammasini buzish",
        "Avval telefon uchun bezab, keng ekranlar uchun qoidalarni media-soʻrovlarda qoʻshish",
        "Ikkita alohida sahifa qilish: telefon uchun va kompyuter uchun",
        "Barcha oʻlchamlarni pikselda berish",
      ],
      correct: 1,
      explanation:
        "“Avval mobil” yondashuvi osonroq: asosiy qoidalar tor ekran uchun yoziladi, keng ekranda kerak boʻladigani esa `min-width` orqali qoʻshiladi.",
    },
  ],
};
