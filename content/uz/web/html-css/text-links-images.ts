import type { Lesson } from "@/content/schema";

export const textLinksImages: Lesson = {
  id: "web-text-links-images",
  slug: "text-links-images",
  title: "Matn, roʻyxatlar, havolalar va rasmlar",
  summary:
    "Soʻzlarni qanday ajratib koʻrsatish, roʻyxat tuzish hamda sahifaga havola va rasm qoʻshish.",
  minutes: 35,
  tasks: [
    {
      id: "web-text-links-images-1",
      type: "web",
      title: "Ikki roʻyxat",
      prompt: `“Dam olish kunlaridagi ishlar” sarlavhasi ostida kamida uch banddan iborat markerli \`ul\` roʻyxatini tuzing.
“Choy qanday damlanadi” sarlavhasi ostida esa kamida uch qadamdan iborat raqamlangan \`ol\` roʻyxatini yozing.
Har bir band — \`li\` elementi.`,
      hints: [
        "Bandlar shunday yoziladi: `<ul><li>Sayr</li><li>Kino</li></ul>`.",
        "`ol` roʻyxati `ul` dan faqat bir jihati bilan farq qiladi: raqamlarni brauzerning oʻzi qoʻyadi.",
      ],
      starter: {
        html: "<h2>Dam olish kunlaridagi ishlar</h2>\n\n<h2>Choy qanday damlanadi</h2>\n",
        css: "",
      },
      solution: {
        html: `<h2>Dam olish kunlaridagi ishlar</h2>
<ul>
  <li>Bogʻda sayr qilish</li>
  <li>Doʻstlar bilan kinoga borish</li>
  <li>Ayvonni yigʻishtirish</li>
</ul>

<h2>Choy qanday damlanadi</h2>
<ol>
  <li>Suvni qaynatish</li>
  <li>Choynakka quruq choy solish</li>
  <li>Qaynoq suv quyib, besh daqiqa kutish</li>
</ol>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Uch banddan iborat markerli roʻyxat",
          selector: "ul > li",
          min: 3,
        },
        {
          type: "element",
          label: "Uch qadamdan iborat raqamlangan roʻyxat",
          selector: "ol > li",
          min: 3,
        },
        { type: "element", label: "Sarlavhalar joyida qolgan", selector: "h2", count: 2 },
      ],
    },
    {
      id: "web-text-links-images-2",
      type: "web",
      title: "Maʼlumotnomaga havola",
      prompt: `“maʼlumotnomasiga” soʻzini MDN saytiga havolaga aylantiring:
\`https://developer.mozilla.org/en-US/\`. Havola xatboshi ichida qolishi kerak.`,
      hints: [
        'Havola — `href` atributli `a` tegi: `<a href="https://example.com">matn</a>`.',
        "`a` tegi bilan butun xatboshini emas, faqat “maʼlumotnomasiga” soʻzini oʻrang.",
      ],
      starter: {
        html: "<p>Teg qanday ishlashini unutgan boʻlsangiz, MDN maʼlumotnomasiga qarang.</p>\n",
        css: "",
      },
      solution: {
        html: '<p>Teg qanday ishlashini unutgan boʻlsangiz, MDN <a href="https://developer.mozilla.org/en-US/">maʼlumotnomasiga</a> qarang.</p>\n',
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Havola developer.mozilla.org saytiga olib boradi",
          selector: 'p a[href^="https://developer.mozilla.org"]',
        },
        {
          type: "text",
          label: "“maʼlumotnomasiga” soʻzi havolaga aylangan",
          selector: "p a",
          includes: "maʼlumotnomasiga",
        },
        {
          type: "text",
          label: "Xatboshining butun matni saqlangan",
          selector: "p",
          includes: "MDN maʼlumotnomasiga qarang",
        },
      ],
    },
    {
      id: "web-text-links-images-3",
      type: "web",
      title: "Izohli rasm",
      prompt: `\`/lessons/cat.svg\` rasmini koʻrsating. Buning uchun \`figure\` elementi kerak, uning ichida esa:
- manzili \`src\` da, tavsifi \`alt\` da yozilgan \`img\` (rasmda nima chizilganini tasvirlang);
- \`figcaption\` — rasm ostidagi izoh.`,
      hints: [
        'Rasm: `<img src="manzil" alt="tavsif">`. `img` tegining yopuvchi tegi boʻlmaydi.',
        "`figure` — umumiy oʻram. Uning ichida avval `img`, keyin `figcaption` turadi.",
      ],
      starter: { html: "<h2>Bizning timsolimiz</h2>\n", css: "" },
      solution: {
        html: `<h2>Bizning timsolimiz</h2>
<figure>
  <img src="/lessons/cat.svg" alt="Yashil koʻzli malla mushuk sizga qarab turibdi">
  <figcaption>Klubimiz timsoli — Mosh ismli mushuk</figcaption>
</figure>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Rasm figure ichida joylashgan",
          selector: 'figure > img[src="/lessons/cat.svg"]',
        },
        {
          type: "attribute",
          label: "Rasmning alt tavsifi bor",
          selector: "figure img",
          name: "alt",
        },
        {
          type: "element",
          label: "Rasm ostida figcaption izohi bor",
          selector: "figure > figcaption",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Raqamlangan `ol` roʻyxati markerli `ul` roʻyxatidan nimasi bilan farq qiladi?",
      options: [
        "Brauzer bandlar oldiga nuqta emas, raqam qoʻyadi",
        "`ol` ichida havola yozib boʻlmaydi",
        "`ol` bandlarni teskari tartibda koʻrsatadi",
        "Hech nimasi bilan: teg nomlarini almashtirib ishlatsa boʻladi",
      ],
      correct: 0,
      explanation:
        "Ikkala roʻyxat ham `li` elementlaridan iborat. Farq faqat brauzer ularni qanday bezashida: nuqta bilanmi yoki raqam bilan.",
    },
    {
      prompt: "Havola olib boradigan manzil qaysi atributda yoziladi?",
      options: ["`src`", "`href`", "`alt`", "`link`"],
      correct: 1,
      explanation:
        "`href` — *hypertext reference*, yaʼni “gipermatnli havola” soʻzlaridan olingan. `src` esa rasmning manbasini koʻrsatadi.",
    },
    {
      prompt: "Rasmdagi `alt` atributi nima uchun kerak?",
      options: [
        "Rasm tezroq yuklanishi uchun",
        "Rasm oʻlchamini oʻzgartirish uchun",
        "Rasmni soʻz bilan tasvirlash uchun: koʻzi ojizlar uchun va rasm yuklanmay qolgan hollar uchun",
        "Rasmni yuklab olishni taqiqlash uchun",
      ],
      correct: 2,
      explanation:
        "Ekrandan oʻqish dasturlari `alt` matnini ovoz chiqarib oʻqiydi, brauzer esa ochilmagan rasm oʻrnida shu matnni koʻrsatadi.",
    },
    {
      prompt: "Qaysi manzil nisbiy?",
      options: [
        "`https://example.com/cat.png`",
        "`//example.com/cat.png`",
        "`images/cat.png`",
        "`mailto:me@example.com`",
      ],
      correct: 2,
      explanation:
        "Nisbiy manzil sahifaning oʻzi turgan joydan hisoblanadi: “images papkasiga kir va cat.png faylini ol”.",
    },
    {
      prompt: "Qaysi parcha “narxlar” soʻzini havolaga aylantiradi?",
      options: [
        "`<a>https://shop.example/prices</a>`",
        '`<a href="https://shop.example/prices">narxlar</a>`',
        '`<link href="https://shop.example/prices">narxlar</link>`',
        '`<href="https://shop.example/prices">narxlar</href>`',
      ],
      correct: 1,
      explanation: "`href` atributli `a` tegi, teglar orasida esa havolaning koʻrinadigan matni.",
    },
  ],
};
