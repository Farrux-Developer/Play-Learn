import type { Lesson } from "@/content/schema";

export const componentsJsx: Lesson = {
  id: "web-components-jsx",
  slug: "components-jsx",
  title: "Komponentlar va JSX",
  summary:
    "React nima uchun kerak, interfeys funksiya bilan qanday tasvirlanadi va qismlardan qanday yigʻiladi.",
  minutes: 40,
  tasks: [
    {
      id: "web-components-jsx-1",
      type: "code",
      language: "jsx",
      title: "Birinchi komponent",
      prompt: `“Xush kelibsiz!” matnli \`h1\` sarlavhasini koʻrsatadigan
\`Welcome\` komponentini yozing.`,
      hints: [
        "Komponent — nomi katta harf bilan boshlanadigan va belgilashni `return` orqali qaytaradigan funksiya.",
        "Belgilash toʻgʻridan-toʻgʻri kod ichida yoziladi: `return <h1>Matn</h1>;`.",
      ],
      starter: "function Welcome() {\n  // Belgilashni qaytaring\n}\n",
      solution: "function Welcome() {\n  return <h1>Xush kelibsiz!</h1>;\n}\n",
      tests: [
        {
          name: "Welcome “Xush kelibsiz!” sarlavhasini koʻrsatadi",
          code: 'const view = await render(Welcome); expect(view.text("h1")).toBe("Xush kelibsiz!");',
        },
      ],
    },
    {
      id: "web-components-jsx-2",
      type: "code",
      language: "jsx",
      title: "Belgilash ichidagi qiymatlar",
      prompt: `\`Receipt\` komponenti “Jami: 360 soʻm” matnli xatboshini koʻrsatishi kerak.
Summani \`price\` va \`count\` oʻzgaruvchilaridan toʻgʻridan-toʻgʻri komponent ichida hisoblang va
belgilashga jingalak qavslar yordamida qoʻying.`,
      hints: [
        "Belgilash ichida ifoda jingalak qavsda yoziladi: `<p>Summa: {price * count}</p>`.",
        "Boʻsh joylarga eʼtibor bering: matn toʻliq mos kelishi kerak.",
      ],
      starter: "const price = 120;\nconst count = 3;\n\nfunction Receipt() {\n  // Kodingiz\n}\n",
      solution:
        "const price = 120;\nconst count = 3;\n\nfunction Receipt() {\n  const total = price * count;\n\n  return <p>Jami: {total} soʻm</p>;\n}\n",
      tests: [
        {
          name: "“Jami: 360 soʻm” summasi koʻrsatilgan",
          code: 'const view = await render(Receipt); expect(view.text("p")).toBe("Jami: 360 soʻm");',
        },
      ],
    },
    {
      id: "web-components-jsx-3",
      type: "code",
      language: "jsx",
      title: "Qismlardan yigʻish",
      prompt: `\`Star\` komponenti bor. \`rating\` klassli \`div\` blokini, uning ichida esa
uchta \`Star\` komponentini chiqaradigan \`Rating\` komponentini yozing.`,
      hints: [
        "Oʻz komponentingiz teg kabi ishlatiladi: `<Star />`.",
        "JSXda `class` oʻrniga `className` yoziladi.",
        "Komponent bitta umumiy elementni qaytaradi, qolgan hammasi uning ichiga joylanadi.",
      ],
      starter:
        'function Star() {\n  return <span className="star">★</span>;\n}\n\nfunction Rating() {\n  // Kodingiz\n}\n',
      solution:
        'function Star() {\n  return <span className="star">★</span>;\n}\n\nfunction Rating() {\n  return (\n    <div className="rating">\n      <Star />\n      <Star />\n      <Star />\n    </div>\n  );\n}\n',
      tests: [
        {
          name: "rating klassli blok bor",
          code: 'const view = await render(Rating); expect(view.findAll("div.rating")).toHaveLength(1);',
        },
        {
          name: "Ichida uchta yulduz bor",
          code: 'const view = await render(Rating); expect(view.findAll(".rating .star")).toHaveLength(3);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Reactda komponent nima?",
      options: [
        "Interfeys qismining tavsifini qaytaradigan funksiya",
        "Sayt ichidagi alohida sayt",
        "Uslublar yozilgan fayl",
        "Maʼlumotlar bazasidagi jadval",
      ],
      correct: 0,
      explanation:
        "Komponent — oddiy funksiya: maʼlumot oladi va React sahifada koʻrsatadigan belgilashni qaytaradi.",
    },
    {
      prompt: "Nima uchun komponent nomi katta harf bilan yoziladi?",
      options: [
        "Shunday chiroyliroq, ishlashiga taʼsir qilmaydi",
        "Aks holda React `<welcome />` ni oddiy HTML-teg deb qabul qiladi",
        "JavaScriptda kichik harfli funksiyalar taqiqlangan",
        "Komponent tezroq yuklanishi uchun",
      ],
      correct: 1,
      explanation:
        "JSXda kichik harfli teg HTML elementi, katta harflisi esa sizning komponentingiz hisoblanadi.",
    },
    {
      prompt: "`title` oʻzgaruvchisining qiymati belgilashga qanday qoʻyiladi?",
      options: [
        "`<h1>$title</h1>`",
        "`<h1>{{title}}</h1>`",
        "`<h1>{title}</h1>`",
        "`<h1>title</h1>`",
      ],
      correct: 2,
      explanation: "Jingalak qavslar belgilash ichida JavaScriptga “deraza” ochadi.",
    },
    {
      prompt: "JSXda CSS-klassni qaysi atribut beradi?",
      options: ["`class`", "`className`", "`cssClass`", "`styleName`"],
      correct: 1,
      explanation:
        "`class` — JavaScriptning band qilingan soʻzi, shuning uchun JSXda `className` yoziladi.",
    },
    {
      prompt:
        "Bu komponentda nima notoʻgʻri?\n```\nfunction Info() {\n  return (\n    <h1>Ism</h1>\n    <p>Tavsif</p>\n  );\n}\n```",
      options: [
        "`h1` va `p` ni birga ishlatib boʻlmaydi",
        "Komponent bitta ildiz elementni qaytarishi kerak",
        "`h1` dan keyin nuqtali vergul yetishmayapti",
        "Funksiya nomi uzunroq boʻlishi kerak",
      ],
      correct: 1,
      explanation:
        "Yonma-yon elementlarni umumiy elementga oʻrash kerak: `div` ga yoki boʻsh fragment `<>…</>` ga.",
    },
  ],
};
