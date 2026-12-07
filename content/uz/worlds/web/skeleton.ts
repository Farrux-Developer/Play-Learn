import type { Level } from "@/content/world-schema";

export const skeleton: Level = {
  id: "world-web-skeleton",
  slug: "skeleton",
  title: "Sahifa skeleti",
  goal: "Teglardan veb-sahifa skeletini yigʻish va unga birinchi sarlavhani yozish.",
  lessonId: "web-first-page",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Salom! Men Chiroqcha, Veb arxipelagidagi ustozingizman. Internetdagi har bir sahifa — brauzer uchun belgilar qoʻyilgan matn. Brauzer — saytlarni ochadigan dastur. Bu belgilar teg deb ataladi.",
    },
    {
      type: "say",
      text: "Teg burchakli qavslarda yoziladi: `<h1>` — “bu yerda asosiy sarlavha boshlanadi”. Teglarning deyarli hammasi juft: ochuvchi `<h1>` va qiya chiziqli yopuvchi `</h1>`.",
    },
    {
      type: "say",
      text: "Teglar bir-birining ichiga quti kabi joylashadi. Katta `<html>` qutisida ikkitasi bor: brauzer uchun maʼlumotli `<head>` va sahifada koʻrinadigan hamma narsa joylashgan `<body>`.",
    },
    {
      type: "try",
      text: "Jarlikni koʻryapsizmi? Oʻz joyidagi har bir teg koʻprikning taxtasiga aylanadi. Bosing, birinchisini men qoʻyaman.",
      button: "Taxta qoʻyish",
      scene: { planks: ["solid", "missing", "missing", "missing", "missing", "missing"] },
    },
    {
      type: "say",
      text: "Faylning eng birinchi qatorida `<!DOCTYPE html>` turadi: “bu zamonaviy sahifa” degan belgi. U hech narsaning ichida emas va ichida hech narsa yoʻq.",
    },
  ],
  challenges: [
    {
      id: "world-web-skeleton-1",
      kind: "blocks",
      title: "Teglardan koʻprik",
      goal: "Teglarni tartib bilan qoʻying va ularni quti kabi bir-birining ichiga joylang. Ikkita blok ortiqcha: ular haqiqiy teg emas.",
      success: "Oltita taxtaning hammasi tekis yotdi va koʻprik narigi orolga yetdi.",
      hints: [
        "Qaysi blok brauzerga zamonaviy sahifa ekanini aytadi va nega u hech narsaning ichiga joylanmaydi?",
        "Bir qutida brauzer uchun maʼlumot, boshqasida oʻquvchi koʻradigan narsa boʻlsa, katta sarlavha qaysi biriga tushadi?",
        "Brauzer varagʻining nomi sahifaning oʻzida koʻrinmaydi. U qaysi qutiga tushadi va necha qadam oʻngga suriladi?",
      ],
      blocks: [
        { id: "doctype", html: "<!DOCTYPE html>" },
        { id: "body", html: "<body>" },
        { id: "title", html: "<title>" },
        { id: "titel", html: "<titel>" },
        { id: "html", html: "<html>" },
        { id: "h1", html: "<h1>" },
        { id: "head", html: "<head>" },
        { id: "html5", html: "<html5>" },
      ],
      accepted: [
        [
          { block: "doctype", depth: 0 },
          { block: "html", depth: 0 },
          { block: "head", depth: 1 },
          { block: "title", depth: 2 },
          { block: "body", depth: 1 },
          { block: "h1", depth: 2 },
        ],
      ],
    },
    {
      id: "world-web-skeleton-2",
      kind: "web",
      editable: "html",
      title: "Oroldagi lavha",
      goal: "`<body>` ichida “Salom, orol!” matnli asosiy sarlavha `<h1>` yozing. U narigi oroldagi lavhada paydo boʻladi.",
      success: "Sahifada aynan bitta `h1` sarlavha bor va unda “Salom” soʻzi bor.",
      hints: [
        "Brauzerga “bu asosiy sarlavha” deyish uchun qaysi teg ishlatiladi? Koʻprikka oxirgi boʻlib u qoʻyilmaganmidi?",
        "Sarlavha koʻrinishi uchun sahifaning qayerida turishi kerak: qaysi ochuvchi va yopuvchi teglar orasida?",
        "Juft teg ikki yarimdan iborat. Brauzer sarlavha qayerda tugashini bilishi uchun matndan keyin nima yozish kerak?",
      ],
      starter: {
        html: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>Arxipelag</title>\n  </head>\n  <body>\n    <!-- Sarlavhani shu yerga yozing -->\n  </body>\n</html>\n",
        css: "",
      },
      solution: {
        html: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>Arxipelag</title>\n  </head>\n  <body>\n    <h1>Salom, orol!</h1>\n  </body>\n</html>\n",
        css: "",
      },
      checks: [
        { type: "element", label: "Sahifada bitta h1 sarlavha", selector: "h1", count: 1 },
        { type: "text", label: "Sarlavhada “Salom” bor", selector: "h1", includes: "Salom" },
      ],
      measure: { sign: "h1" },
    },
  ],
};
