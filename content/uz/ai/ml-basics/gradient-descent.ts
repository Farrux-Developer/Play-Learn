import type { Lesson } from "@/content/schema";

export const gradientDescent: Lesson = {
  id: "ai-gradient-descent",
  slug: "gradient-descent",
  title: "Gradiyent tushish",
  summary:
    "Xato yon bagʻri boʻylab pastga kichik qadamlar tashlab, eng yaxshi parametrlarni topish.",
  minutes: 50,
  tasks: [
    {
      id: "ai-gradient-descent-1",
      type: "code",
      language: "javascript",
      title: "Chuqurga tushamiz",
      prompt: `\`f(x) = (x − 3)²\` funksiyasining eng kichik qiymatini topamiz. Uning hosilasi — \`2 · (x − 3)\`: u funksiya
qaysi tomonga oʻsishini koʻrsatadi. \`descend(start, learningRate, steps)\` funksiyasini yozing: \`x = start\` dan boshlang va \`steps\` marta
\`x = x − learningRate · hosila\` qadamini tashlang. Yakuniy \`x\` ni qaytaring.`,
      hints: [
        "Siklning har bir qadamida: `const slope = 2 * (x - 3); x = x - learningRate * slope;`.",
        "`x` oʻzgaruvchisi `let` bilan eʼlon qilinishi kerak, chunki u oʻzgaradi.",
      ],
      starter: "function descend(start, learningRate, steps) {\n  // Kodingiz\n}\n",
      solution: `function descend(start, learningRate, steps) {
  let x = start;
  for (let i = 0; i < steps; i++) {
    const slope = 2 * (x - 3);
    x = x - learningRate * slope;
  }

  return x;
}
`,
      tests: [
        {
          name: "0 dan boshlab 3 ga tushamiz",
          code: "expect(descend(0, 0.1, 100)).toBeCloseTo(3, 3);",
        },
        {
          name: "10 dan boshlasak ham 3 ga kelamiz",
          code: "expect(descend(10, 0.1, 100)).toBeCloseTo(3, 3);",
        },
        { name: "Nol qadam — joyimizda qolamiz", code: "expect(descend(7, 0.1, 0)).toBe(7);" },
        {
          name: "Juda katta qadam tobora uzoqlashtiradi",
          code: "expect(Math.abs(descend(0, 1.1, 10) - 3)).toBeGreaterThan(10);",
        },
      ],
    },
    {
      id: "ai-gradient-descent-2",
      type: "code",
      language: "javascript",
      title: "Toʻgʻri chiziq xatosining gradiyenti",
      prompt: `\`y = w · x + b\` modeli va oʻrtacha kvadratik xato uchun gradiyent (yaʼni “xato qaysi tomonga va qanchalik tik
oʻsadi”) quyidagi formulalar bilan hisoblanadi; bu yerda har bir nuqta uchun \`err = (w · x + b) − y\`, \`n\` esa — nuqtalar soni:
- \`dw = (2 / n) · Σ(err · x)\`;
- \`db = (2 / n) · Σ(err)\`.

\`{ dw, db }\` ni qaytaradigan \`gradients(w, b, xs, ys)\` funksiyasini yozing.`,
      hints: [
        "`sumW` va `sumB` degan ikkita yigʻindi oching va nuqtalarni sikl bilan aylanib chiqing.",
        "Har bir nuqtada: `const err = w * xs[i] + b - ys[i]; sumW += err * xs[i]; sumB += err;`.",
        "Oxirida ikkala yigʻindini `2 / n` ga koʻpaytiring.",
      ],
      starter: "function gradients(w, b, xs, ys) {\n  // { dw, db } ni qaytaring\n}\n",
      solution: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}
`,
      tests: [
        {
          name: "y = 2x ustidagi nuqtalar uchun y = 0 toʻgʻri chizigʻi",
          code: "const { dw, db } = gradients(0, 0, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(-18.6667, 3); expect(db).toBeCloseTo(-8, 5);",
        },
        {
          name: "Mukammal chiziqning gradiyenti nolga teng",
          code: "const { dw, db } = gradients(2, 0, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(0, 8); expect(db).toBeCloseTo(0, 8);",
        },
        {
          name: "Aralash holat",
          code: "const { dw, db } = gradients(1, 1, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(-5.3333, 3); expect(db).toBeCloseTo(-2, 5);",
        },
      ],
    },
    {
      id: "ai-gradient-descent-3",
      type: "code",
      language: "javascript",
      title: "Toʻgʻri chiziqni qadam-baqadam oʻqitish",
      prompt: `Hammasini birlashtiring. \`gradients\` funksiyasi tayyor. \`trainLine(xs, ys, learningRate, epochs)\` funksiyasini yozib tugating:
\`w = 0\`, \`b = 0\` dan boshlang va \`epochs\` marta qadam tashlang: gradiyentni hisoblang va parametrlarni unga qarshi tomonga suring
(\`w -= learningRate · dw\`, \`b -= learningRate · db\`). \`{ w, b }\` ni qaytaring.`,
      hints: [
        "Sikl ichida: `const { dw, db } = gradients(w, b, xs, ys);`.",
        "Yangilashdagi minus — eng muhimi: biz gradiyentga **qarshi**, xato yon bagʻri boʻylab pastga yuramiz.",
      ],
      starter: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}

function trainLine(xs, ys, learningRate, epochs) {
  // { w, b } ni qaytaring
}
`,
      solution: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}

function trainLine(xs, ys, learningRate, epochs) {
  let w = 0;
  let b = 0;
  for (let epoch = 0; epoch < epochs; epoch++) {
    const { dw, db } = gradients(w, b, xs, ys);
    w -= learningRate * dw;
    b -= learningRate * db;
  }

  return { w, b };
}
`,
      tests: [
        {
          name: "y = 2x + 1 toʻgʻri chizigʻini topadi",
          code: "const { w, b } = trainLine([0, 1, 2, 3, 4], [1, 3, 5, 7, 9], 0.05, 3000); expect(w).toBeCloseTo(2, 1); expect(b).toBeCloseTo(1, 1);",
        },
        {
          name: "Kamayuvchi y = −3x + 20 toʻgʻri chizigʻini topadi",
          code: "const { w, b } = trainLine([0, 1, 2, 3, 4], [20, 17, 14, 11, 8], 0.05, 4000); expect(w).toBeCloseTo(-3, 1); expect(b).toBeCloseTo(20, 1);",
        },
        {
          name: "Qadamlarsiz parametrlar nolligicha qoladi",
          code: "expect(trainLine([1, 2], [3, 4], 0.1, 0)).toEqual({ w: 0, b: 0 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Gradiyent nimani koʻrsatadi?",
      options: [
        "Parametrlar oʻzgarganda xato funksiyasi qaysi tomonga va qanchalik tik oʻsishini",
        "Nechta misol qolganini",
        "Maʼlumotlardagi xatolar sonini",
        "Eng yaxshi modelning nomini",
      ],
      correct: 0,
      explanation:
        "Gradiyent — “tepaga qarab yoʻnalish”. Qarama-qarshi tomonga yursak, pastga tushamiz, yaʼni xatoni kamaytiramiz.",
    },
    {
      prompt: "Gradiyent tushishning har bir qadamida qaysi formula ishlatiladi?",
      options: [
        "`parametr = parametr + tezlik · gradiyent`",
        "`parametr = parametr − tezlik · gradiyent`",
        "`parametr = gradiyent`",
        "`parametr = parametr · 2`",
      ],
      correct: 1,
      explanation:
        "Gradiyent xato qayerda oʻsishini koʻrsatadi, shuning uchun u parametrdan ayiriladi: biz yuqoriga emas, pastga yuramiz.",
    },
    {
      prompt: "Oʻqitish tezligi juda katta boʻlsa, nima boʻladi?",
      options: [
        "Model tezroq va aniqroq oʻrganadi",
        "Qadamlar eng past nuqtadan “sakrab oʻtib ketadi” va xato oʻsishi mumkin",
        "Hech narsa: tezlik natijaga taʼsir qilmaydi",
        "Gradiyent nolga aylanadi",
      ],
      correct: 1,
      explanation:
        "Bu yon bagʻirdan juda katta sakrashlar bilan pastga yugurishga oʻxshaydi: tubdan uchib oʻtib, qarshi yon bagʻirda boshlagan joyingizdan ham balandroqqa chiqib qolishingiz mumkin.",
    },
    {
      prompt: "Oʻqitish tezligi juda kichik boʻlsa, nima boʻladi?",
      options: [
        "Model eng past nuqtaga hech qachon yetib bormaydi: gradiyent yoʻqoladi",
        "Oʻqitish juda sekin boʻladi: koʻp qadam kerak",
        "Xato oʻsa boshlaydi",
        "Model buziladi",
      ],
      correct: 1,
      explanation:
        "Kichik qadamlar ishonchli, lekin pastga tushish yoʻli koʻp vaqt oladi. Tezlikni tanlash — asosiy amaliy vazifalardan biri.",
    },
    {
      prompt: "Oʻqitishda epoxa nima?",
      options: [
        "Barcha oʻquv misollari boʻyicha bitta toʻliq oʻtish",
        "Model yaratilgan yil",
        "Bitta qadamning kattaligi",
        "Parametrlar soni",
      ],
      correct: 0,
      explanation:
        "Model odatda oʻnlab va yuzlab epoxa davomida oʻqitiladi: har biridan keyin parametrlar biroz yaxshilanadi.",
    },
  ],
};
