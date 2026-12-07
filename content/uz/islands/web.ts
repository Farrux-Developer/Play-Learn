import type { Island } from "@/content/island-schema";

export const webIsland: Island = {
  track: "web",
  name: "Veb oroli",
  boss: {
    name: "Yopilmagan teg bagi",
    phases: [
      {
        kind: "debug",
        id: "island-web-boss-1",
        title: "Yopilmagan teg",
        prompt: "Roʻyxat gʻalati koʻrinmoqda. Xato qatorni toping va tuzatishni tanlang.",
        code: ["<ul>", "  <li>HTML</li>", "  <li>CSS", "  <li>JavaScript</li>", "</ul>"],
        bug: 2,
        fixes: ["  <li>CSS</li>", "  <li>CSS<li>", "  </li>CSS"],
        fix: 0,
        explanation:
          "Roʻyxat bandida ochuvchi <li> va yopuvchi </li> teglari boʻladi. Yopuvchi teg boʻlmasa, band qayerda tugashini brauzer taxmin qilishga majbur.",
      },
      {
        kind: "order",
        id: "island-web-boss-2",
        title: "Kirish formasi",
        prompt: "Formani yigʻing: avval yozuv, keyin u tegishli maydon, soʻng tugma.",
        lines: [
          "<form>",
          '  <label for="name">Ism</label>',
          '  <input id="name">',
          "  <button>Kirish</button>",
          "</form>",
        ],
        explanation:
          "Formadagi hamma narsa <form> va </form> orasida turadi. Yozuv maydonga for va id orqali bogʻlanadi, oxiridagi tugma esa formani yuboradi.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "order",
        id: "island-web-1-1",
        title: "Sahifa skeleti",
        prompt: "Qatorlarni toʻgʻri HTML sahifa hosil boʻladigan qilib joylashtiring.",
        lines: [
          "<!DOCTYPE html>",
          "<html>",
          "  <head>",
          "    <title>Mening saytim</title>",
          "  </head>",
          "  <body>",
          "    <h1>Salom!</h1>",
          "  </body>",
          "</html>",
        ],
        explanation:
          "Sahifa <!DOCTYPE html> bilan boshlanadi. <html> ichida avval xizmat maʼlumotlari bilan <head>, keyin ekranda koʻrinadigan narsalar bilan <body> keladi.",
      },
      {
        kind: "scheme",
        id: "island-web-1-2",
        title: "Saytning uch qatlami",
        prompt:
          "Saytning har bir qatlami oʻz ishiga javob beradi. Har bir tilni oʻz ishi ostiga qoʻying.",
        slots: [
          { label: "Tuzilma", part: "HTML" },
          { label: "Koʻrinish", part: "CSS" },
          { label: "Xatti-harakat", part: "JavaScript" },
        ],
        extras: ["SQL"],
        explanation:
          "HTML sahifada nima borligini, CSS uning qanday koʻrinishini, JavaScript esa odam biror ish qilganda nima boʻlishini aytadi. SQL sahifa bilan emas, maʼlumotlar bazasi bilan ishlaydi.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-web-2-1",
        title: "Buzilgan havola",
        prompt: "Havola ishlamayapti. Xato qatorni toping va tuzatishni tanlang.",
        code: ["<p>", "  Bizning blog:", '  <a href=blog.html">oʻqish</a>', "</p>"],
        bug: 2,
        fixes: [
          '  <a href="blog.html">oʻqish</a>',
          '  <a link="blog.html">oʻqish</a>',
          '  <a href="blog.html">oʻqish<a>',
        ],
        fix: 0,
        explanation:
          'Atribut qiymati ikki tomondan qoʻshtirnoqqa olinadi: href="blog.html". Havolaning manzil atributi href deb ataladi, yopuvchi tegi esa </a>.',
      },
      {
        kind: "order",
        id: "island-web-2-2",
        title: "Bosish ishlovchisi",
        prompt: "Tugma bosilganda salom koʻrsatadigan kodni yigʻing.",
        lines: [
          'const btn = document.querySelector("button");',
          'btn.addEventListener("click", () => {',
          '  alert("Salom!");',
          "});",
        ],
        explanation:
          "Avval tugmani topib, oʻzgaruvchiga solamiz, keyin unga ishlovchi ilamiz. Strelkali funksiya ichidagi kod har bir bosishda bajariladi.",
      },
    ],
    [
      {
        kind: "scheme",
        id: "island-web-3-1",
        title: "Sahifa qanday ochiladi",
        prompt: "Qadamlarni tartib bilan joylang: saytni ochganingizda nima sodir boʻladi.",
        slots: [
          { label: "1-qadam", part: "Siz manzilni yozasiz" },
          { label: "2-qadam", part: "Brauzer soʻrov yuboradi" },
          { label: "3-qadam", part: "Server HTML yuboradi" },
          { label: "4-qadam", part: "Brauzer sahifani chizadi" },
        ],
        extras: ["Server ekranni chizadi"],
        explanation:
          "Brauzer sahifani serverdan soʻraydi, server HTML matni bilan javob beradi, bu matnni ekrandagi tasvirga esa brauzer aylantiradi. Server hech narsa chizmaydi.",
      },
    ],
  ],
};
