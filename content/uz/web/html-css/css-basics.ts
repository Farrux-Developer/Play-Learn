import type { Lesson } from "@/content/schema";

export const cssBasics: Lesson = {
  id: "web-css-basics",
  slug: "css-basics",
  title: "CSS: selektorlar, ranglar va quti modeli",
  summary:
    "Sahifa qanday bezatiladi: elementlarni tanlash, rang, shrift va oraliqlarni belgilash.",
  minutes: 45,
  tasks: [
    {
      id: "web-css-basics-1",
      type: "web",
      title: "Rang va tekislash",
      prompt: `CSS oynasida tayyor belgilash uchun qoidalar yozing:
- \`h1\` sarlavhasi \`tomato\` rangida va markazda boʻlsin (\`text-align: center\`);
- \`p\` xatboshisining shrift oʻlchami \`20px\` boʻlsin.`,
      hints: [
        "Qoida shunday koʻrinadi: `h1 { color: tomato; }`. Bir nechta xossa ketma-ket yoziladi, har biri nuqtali vergul bilan tugaydi.",
        "Matnni tekislashni `text-align` xossasi, harflar oʻlchamini esa `font-size` belgilaydi.",
      ],
      starter: {
        html: "<h1>“Don” qahvaxonasi</h1>\n<p>Har kuni yangi qovurilgan qahva.</p>\n",
        css: "/* Qoidalar shu yerga yoziladi */\n",
      },
      solution: {
        html: "<h1>“Don” qahvaxonasi</h1>\n<p>Har kuni yangi qovurilgan qahva.</p>\n",
        css: "h1 {\n  color: tomato;\n  text-align: center;\n}\n\np {\n  font-size: 20px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Sarlavha tomato rangida",
          selector: "h1",
          property: "color",
          value: "tomato",
        },
        {
          type: "style",
          label: "Sarlavha markazda",
          selector: "h1",
          property: "text-align",
          value: "center",
        },
        {
          type: "style",
          label: "Xatboshi shrifti 20px",
          selector: "p",
          property: "font-size",
          value: "20px",
        },
      ],
    },
    {
      id: "web-css-basics-2",
      type: "web",
      title: "Klassli eslatma",
      prompt: `Faqat \`note\` klassli xatboshini bezang (CSSda klass nuqta bilan yoziladi: \`.note\`):
- foni \`#fef3c7\`;
- ichki oraligʻi \`16px\`;
- chap chegarasi \`4px\` qalinlikda, uzluksiz (\`solid\`).

Oddiy xatboshi fonsiz qolishi kerak.`,
      hints: [
        "Klass selektori — nuqta va nom: `.note { … }`.",
        "Chegarani bir qatorda berish mumkin: `border-left: 4px solid #f59e0b;`.",
      ],
      starter: {
        html: '<p>Oddiy xatboshi.</p>\n<p class="note">Dars jadvali haqida muhim eslatma.</p>\n',
        css: "",
      },
      solution: {
        html: '<p>Oddiy xatboshi.</p>\n<p class="note">Dars jadvali haqida muhim eslatma.</p>\n',
        css: ".note {\n  background-color: #fef3c7;\n  padding: 16px;\n  border-left: 4px solid #f59e0b;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Eslatmaning foni #fef3c7",
          selector: ".note",
          property: "background-color",
          value: "#fef3c7",
        },
        {
          type: "style",
          label: "Ichki oraliq 16px",
          selector: ".note",
          property: "padding-top",
          value: "16px",
        },
        {
          type: "style",
          label: "Chap chegara 4px",
          selector: ".note",
          property: "border-left-width",
          value: "4px",
        },
        {
          type: "style",
          label: "Chegara uzluksiz",
          selector: ".note",
          property: "border-left-style",
          value: "solid",
        },
        {
          type: "style",
          label: "Oddiy xatboshi fonsiz qolgan",
          selector: "p:not(.note)",
          property: "background-color",
          value: "transparent",
        },
      ],
    },
    {
      id: "web-css-basics-3",
      type: "web",
      title: "Oʻlchamli kartochka",
      prompt: `\`.card\` blokini bezang:
- \`box-sizing: border-box\`, shunda kenglik oraliqlar va ramkani ham oʻz ichiga oladi;
- kengligi \`280px\`;
- ichki oraligʻi \`20px\`;
- ramkasi \`2px solid #1f2937\`;
- burchaklari \`12px\` ga yumaloqlangan;
- tashqi oraligʻi \`24px\`.`,
      hints: [
        "Ramkaning umumiy yozuvi: `border: 2px solid #1f2937;`.",
        "`padding` ramkaning ichida, `margin` esa tashqarisida, bloklar orasida boʻladi.",
      ],
      starter: {
        html: '<div class="card">\n  <h2>Abonement</h2>\n  <p>Bir oyda oʻnta mashgʻulot.</p>\n</div>\n',
        css: "",
      },
      solution: {
        html: '<div class="card">\n  <h2>Abonement</h2>\n  <p>Bir oyda oʻnta mashgʻulot.</p>\n</div>\n',
        css: ".card {\n  box-sizing: border-box;\n  width: 280px;\n  padding: 20px;\n  border: 2px solid #1f2937;\n  border-radius: 12px;\n  margin: 24px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Kenglik oraliqlar va ramkani oʻz ichiga oladi",
          selector: ".card",
          property: "box-sizing",
          value: "border-box",
        },
        {
          type: "style",
          label: "Kenglik 280px",
          selector: ".card",
          property: "width",
          value: "280px",
        },
        {
          type: "style",
          label: "Ichki oraliq 20px",
          selector: ".card",
          property: "padding-top",
          value: "20px",
        },
        {
          type: "style",
          label: "Ramka 2px",
          selector: ".card",
          property: "border-top-width",
          value: "2px",
        },
        {
          type: "style",
          label: "Ramka uzluksiz",
          selector: ".card",
          property: "border-top-style",
          value: "solid",
        },
        {
          type: "style",
          label: "Yumaloqlash 12px",
          selector: ".card",
          property: "border-top-left-radius",
          value: "12px",
        },
        {
          type: "style",
          label: "Tashqi oraliq 24px",
          selector: ".card",
          property: "margin-top",
          value: "24px",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "`p { color: green; }` qoidasi nima qiladi?",
      options: [
        "Barcha xatboshilarning matnini yashil qiladi",
        "Yashil rangli yangi xatboshi yaratadi",
        "Butun sahifani yashilga boʻyaydi",
        "Hech narsa: rang faqat HTMLda beriladi",
      ],
      correct: 0,
      explanation:
        "`p` selektori barcha xatboshilarni tanlaydi, jingalak qavs ichida esa ularga qoʻllanadigan xossalar sanab oʻtilgan.",
    },
    {
      prompt: "`menu` klassining selektori qanday yoziladi?",
      options: ["`menu { … }`", "`#menu { … }`", "`.menu { … }`", "`class menu { … }`"],
      correct: 2,
      explanation:
        "Klass nuqta orqali, `id` panjara `#` belgisi orqali tanlanadi, teg nomi esa oʻz holicha yoziladi.",
    },
    {
      prompt: "`box-sizing: content-box` boʻlganda blokning toʻliq kengligi nimalardan yigʻiladi?",
      options: [
        "Faqat `width` dan",
        "`width`, `padding` ichki oraliqlari va `border` ramkasidan",
        "`margin` va `padding` dan",
        "`width` va `margin` dan",
      ],
      correct: 1,
      explanation:
        "Odatda `width` faqat kontent oʻlchamini belgilaydi, oraliqlar va ramka esa ustiga qoʻshiladi. `border-box` bilan ular berilgan kenglikning ichiga kiradi.",
    },
    {
      prompt: "`padding` va `margin` nimasi bilan farq qiladi?",
      options: [
        "Hech nimasi bilan",
        "`padding` — blok tashqarisidagi oraliq, `margin` — ichkarisidagi",
        "`padding` — ramka bilan kontent orasidagi oraliq, `margin` — qoʻshni bloklargacha boʻlgan masofa",
        "`padding` faqat gorizontal yoʻnalishda ishlaydi",
      ],
      correct: 2,
      explanation:
        "Qutini tasavvur qilsak, `padding` — quti ichidagi yumshoq toʻldirgich, `margin` esa javondagi quti atrofidagi boʻsh joy.",
    },
    {
      prompt: "Ikki qoidaning kuchi teng, ular bitta rang uchun bahslashyapti. Qaysi biri ishlaydi?",
      options: [
        "Oldin yozilgani",
        "Keyin yozilgani",
        "Qisqarogʻi",
        "Brauzer tasodifiy tanlaydi",
      ],
      correct: 1,
      explanation:
        "Aniqlik darajasi teng boʻlsa, pastda turgan qoida yutadi. CSS nomidagi “kaskad” soʻzi shundan kelib chiqqan.",
    },
  ],
};
