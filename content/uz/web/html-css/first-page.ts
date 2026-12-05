import type { Lesson } from "@/content/schema";

export const firstPage: Lesson = {
  id: "web-first-page",
  slug: "first-page",
  title: "Birinchi veb-sahifa",
  summary: "HTML nima, sahifa nimalardan iborat va birinchi sahifangizni qanday yozasiz.",
  minutes: 35,
  tasks: [
    {
      id: "web-first-page-1",
      type: "web",
      title: "Dunyo bilan salomlashing",
      prompt: `Ikki ishni bajaring:
- “Salom, dunyo!” matnli birinchi darajali \`h1\` sarlavhasini yozing;
- uning ostiga “oʻrganyapman” soʻzi qatnashgan \`p\` xatboshisini qoʻshing.`,
      hints: [
        "Sarlavha shunday yoziladi: `<h1>Matn</h1>`. Xatboshi ham xuddi shunday, faqat `p` tegi bilan.",
        "Har bir elementni yopish kerak: yopuvchi tegda qiya chiziq boʻladi, masalan `</p>`.",
      ],
      starter: { html: "<!-- Sarlavha va xatboshini shu yerga yozing -->\n", css: "" },
      solution: {
        html: "<h1>Salom, dunyo!</h1>\n<p>Bugun men veb-sahifa yasashni oʻrganyapman.</p>\n",
        css: "",
      },
      checks: [
        { type: "element", label: "Sahifada bitta h1 sarlavhasi bor", selector: "h1", count: 1 },
        {
          type: "text",
          label: "Sarlavhada “Salom, dunyo!” yozilgan",
          selector: "h1",
          includes: "Salom, dunyo!",
        },
        { type: "element", label: "Xatboshi bor", selector: "p" },
        {
          type: "text",
          label: "Xatboshida “oʻrganyapman” soʻzi bor",
          selector: "p",
          includes: "oʻrganyapman",
        },
      ],
    },
    {
      id: "web-first-page-2",
      type: "web",
      title: "Sevimli mashgʻulot haqida sahifa",
      prompt: `Qiziqishingiz haqida hikoya qiling. Kerak boʻladi:
- qiziqishingiz nomi yozilgan bitta \`h1\` sarlavhasi;
- ikkita \`h2\` kichik sarlavhasi, masalan “Nega menga yoqadi” va “Qanday boshlash kerak”;
- har bir \`h2\` dan keyin darhol hikoyali \`p\` xatboshisi.`,
      hints: [
        "Elementlar ketma-ket keladi: `h1`, keyin `h2`, keyin `p`, soʻng yana `h2` va `p`.",
        "Ikkinchi darajali sarlavha: `<h2>Qanday boshlash kerak</h2>`.",
      ],
      starter: { html: "<h1>Mening qiziqishim</h1>\n", css: "" },
      solution: {
        html: `<h1>Rasm chizish</h1>
<h2>Nega menga yoqadi</h2>
<p>Boʻsh qogʻozdan butun bir dunyo paydo boʻladi.</p>
<h2>Qanday boshlash kerak</h2>
<p>Qalam oling va kuniga oʻn daqiqadan chizing.</p>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "Bitta asosiy h1 sarlavhasi", selector: "h1", count: 1 },
        { type: "element", label: "Ikkita h2 kichik sarlavhasi", selector: "h2", count: 2 },
        {
          type: "element",
          label: "Har bir h2 dan keyin xatboshi keladi",
          selector: "h2 + p",
          count: 2,
        },
      ],
    },
    {
      id: "web-first-page-3",
      type: "web",
      title: "Sahifaning toʻliq skeleti",
      prompt: `Hujjatni toʻliq yozing:
- birinchi qatorda \`<!DOCTYPE html>\`;
- \`lang="uz"\` atributli \`html\` elementi;
- uning ichida \`<meta charset="utf-8">\` va “Mening birinchi sahifam” degan \`title\` joylashgan \`head\`;
- hamda \`h1\` sarlavhali \`body\`.`,
      hints: [
        'Tartib shunday: `<!DOCTYPE html>`, `<html lang="uz">`, `<head>…</head>`, `<body>…</body>`, `</html>`.',
        "`title` va `meta` teglari `head` ichida yoziladi, koʻrinadigan hamma narsa esa `body` ichida.",
      ],
      starter: { html: "<!DOCTYPE html>\n<html>\n\n</html>\n", css: "" },
      solution: {
        html: `<!DOCTYPE html>
<html lang="uz">
  <head>
    <meta charset="utf-8">
    <title>Mening birinchi sahifam</title>
  </head>
  <body>
    <h1>Bu mening sahifam</h1>
  </body>
</html>
`,
        css: "",
      },
      checks: [
        { type: "doctype", label: "Hujjat <!DOCTYPE html> bilan boshlanadi" },
        {
          type: "attribute",
          label: "Sahifa tili — oʻzbek tili",
          selector: "html",
          name: "lang",
          value: "uz",
        },
        {
          type: "element",
          label: "Kodirovka head ichida koʻrsatilgan",
          selector: "head meta[charset]",
        },
        {
          type: "text",
          label: "Varaq nomi head ichida berilgan",
          selector: "head title",
          includes: "Mening birinchi sahifam",
        },
        { type: "element", label: "body ichida h1 sarlavhasi bor", selector: "body h1" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "HTML nima uchun kerak?",
      options: [
        "Sahifa nimalardan iboratligini tasvirlash uchun: sarlavhalar, xatboshilar, rasmlar",
        "Hisob-kitob qilish va qaror qabul qilish uchun",
        "Foydalanuvchilar maʼlumotlarini serverda saqlash uchun",
        "Internet aloqasini tezlashtirish uchun",
      ],
      correct: 0,
      explanation:
        "HTML — belgilash tili. U kontentning tuzilishi va maʼnosini tasvirlaydi. Hisob-kitobni dasturlash tillari bajaradi, masalan JavaScript.",
    },
    {
      prompt: "Xatboshi qanday toʻgʻri yoziladi?",
      options: ["`<p>Matn<p>`", "`<p>Matn</p>`", "`<paragraph>Matn</paragraph>`", "`p{Matn}`"],
      correct: 1,
      explanation:
        "Avval ochuvchi `<p>` tegi, keyin kontent, soʻng qiya chiziqli yopuvchi `</p>` tegi keladi.",
    },
    {
      prompt: "Tashrif buyuruvchi brauzer oynasining oʻzida nimani koʻradi?",
      options: [
        "`head` elementining ichidagini",
        "`title` elementining ichidagini",
        "`body` elementining ichidagini",
        "Faqat izohlar matnini",
      ],
      correct: 2,
      explanation:
        "Koʻrinadigan hamma narsa `body` ichida turadi. `head` ichida esa xizmat maʼlumotlari boʻladi: kodirovka, varaq nomi, uslublarni ulash.",
    },
    {
      prompt: 'Nima uchun `head` ichiga `<meta charset="utf-8">` yoziladi?',
      options: [
        "Sahifa tezroq ochilishi uchun",
        "Harflar, jumladan oʻzbekcha harflar ham toʻgʻri koʻrinishi uchun",
        "Sahifa nomini koʻrsatish uchun",
        "Sahifani parol bilan himoyalash uchun",
      ],
      correct: 1,
      explanation:
        "Kodirovka brauzerga fayl baytlarini qanday qilib harflarga aylantirishni aytadi. UTF-8 barcha tillarning belgilarini oʻz ichiga oladi.",
    },
    {
      prompt: "Qaysi parcha toʻgʻri joylashtirilgan?",
      options: [
        "`<p><strong>Muhim</p></strong>`",
        "`<p><strong>Muhim</strong></p>`",
        "`<strong><p>Muhim</strong></p>`",
        "`<p>strong Muhim /strong</p>`",
      ],
      correct: 1,
      explanation:
        "Elementlar ichma-ich qoʻgʻirchoqlar kabi joylashadi: oxirida ochilgani birinchi boʻlib yopiladi.",
    },
  ],
};
