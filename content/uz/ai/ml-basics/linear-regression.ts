import type { Lesson } from "@/content/schema";

export const linearRegression: Lesson = {
  id: "ai-linear-regression",
  slug: "linear-regression",
  title: "Birinchi model: chiziqli regressiya",
  summary:
    "Nuqtalar orqali toʻgʻri chiziq qanday oʻtkaziladi, xato qanday oʻlchanadi va eng yaxshi chiziq qanday topiladi.",
  minutes: 45,
  tasks: [
    {
      id: "ai-linear-regression-1",
      type: "code",
      language: "javascript",
      title: "Toʻgʻri chiziq boʻyicha bashoratlar",
      prompt: `Toʻgʻri chiziqli model ikki son bilan beriladi: \`w\` qiyaligi va \`b\` siljishi, \`x\` uchun bashorat esa —
\`w * x + b\`. Ikkita funksiya yozing:
- \`predict(w, b, x)\` — bitta son uchun bashorat;
- \`predictAll(w, b, xs)\` — \`xs\` massivi uchun bashoratlar massivi.`,
      hints: [
        "`predict` — bitta formula: `return w * x + b;`.",
        "`predictAll` — bu `xs.map(...)`, ichida esa `predict` ni chaqirish mumkin.",
      ],
      starter:
        "function predict(w, b, x) {\n  // Kodingiz\n}\n\nfunction predictAll(w, b, xs) {\n  // Kodingiz\n}\n",
      solution: `function predict(w, b, x) {
  return w * x + b;
}

function predictAll(w, b, xs) {
  return xs.map((x) => predict(w, b, x));
}
`,
      tests: [
        { name: "Bitta bashorat", code: "expect(predict(2, 1, 5)).toBe(11);" },
        {
          name: "Qiyalik nol boʻlsa — har doim siljish",
          code: "expect(predict(0, 7, 100)).toBe(7);",
        },
        {
          name: "Massiv uchun bashoratlar",
          code: "expect(predictAll(3, -1, [0, 1, 2])).toEqual([-1, 2, 5]);",
        },
      ],
    },
    {
      id: "ai-linear-regression-2",
      type: "code",
      language: "javascript",
      title: "Xatoni oʻlchaymiz",
      prompt: `Toʻgʻri chiziq yaxshi yoki yomonligini qanday bilish mumkin? Bashoratlar haqiqatdan qanchalik farq qilishini oʻlchash kerak.
\`mse(actual, predicted)\` funksiyasini — **oʻrtacha kvadratik xatoni** yozing: har bir juftlik uchun ayirmani hisoblang,
uni kvadratga koʻtaring va shu kvadratlarning oʻrtachasini qaytaring.`,
      hints: [
        "Har bir `i` oʻrin uchun: `(actual[i] - predicted[i]) ** 2`.",
        "Kvadratlarni qoʻshing (sikl yoki `reduce` orqali) va juftliklar soniga boʻling.",
      ],
      starter: "function mse(actual, predicted) {\n  // Kodingiz\n}\n",
      solution: `function mse(actual, predicted) {
  let sum = 0;
  for (let i = 0; i < actual.length; i++) {
    sum += (actual[i] - predicted[i]) ** 2;
  }

  return sum / actual.length;
}
`,
      tests: [
        {
          name: "1 va −2 xatolari (1 + 4) / 2 oʻrtachasini beradi",
          code: "expect(mse([3, 5], [2, 7])).toBe(2.5);",
        },
        {
          name: "Mukammal bashoratlar — xato 0",
          code: "expect(mse([1, 2, 3], [1, 2, 3])).toBe(0);",
        },
        {
          name: "Xatoning ishorasi muhim emas",
          code: "expect(mse([10], [13])).toBe(mse([10], [7]));",
        },
      ],
    },
    {
      id: "ai-linear-regression-3",
      type: "code",
      language: "javascript",
      title: "Formula boʻyicha eng yaxshi chiziq",
      prompt: `Bitta belgi uchun eng yaxshi toʻgʻri chiziqni tayyor formula bilan topish mumkin (eng kichik kvadratlar usuli):
- \`w = Σ((x − mx) · (y − my)) / Σ((x − mx)²)\`, bu yerda \`mx\` va \`my\` — \`xs\` va \`ys\` ning oʻrtachalari;
- \`b = my − w · mx\`.

\`{ w, b }\` obyektini qaytaradigan \`fitLine(xs, ys)\` funksiyasini yozing.`,
      hints: [
        "Avval `mx` va `my` oʻrtachalarini toping.",
        "Siklda ikkita yigʻindini toʻplab boring: `top += (xs[i] - mx) * (ys[i] - my)` va `bottom += (xs[i] - mx) ** 2`.",
        "Soʻng `w = top / bottom`, `b = my - w * mx`.",
      ],
      starter: "function fitLine(xs, ys) {\n  // { w, b } ni qaytaring\n}\n",
      solution: `function fitLine(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((sum, x) => sum + x, 0) / n;
  const my = ys.reduce((sum, y) => sum + y, 0) / n;

  let top = 0;
  let bottom = 0;
  for (let i = 0; i < n; i++) {
    top += (xs[i] - mx) * (ys[i] - my);
    bottom += (xs[i] - mx) ** 2;
  }

  const w = top / bottom;
  return { w, b: my - w * mx };
}
`,
      tests: [
        {
          name: "Nuqtalar y = 2x + 1 toʻgʻri chizigʻida yotadi",
          code: "const { w, b } = fitLine([1, 2, 3, 4], [3, 5, 7, 9]); expect(w).toBeCloseTo(2, 5); expect(b).toBeCloseTo(1, 5);",
        },
        {
          name: "Kamayuvchi y = −x + 10 toʻgʻri chizigʻi",
          code: "const { w, b } = fitLine([0, 5, 10], [10, 5, 0]); expect(w).toBeCloseTo(-1, 5); expect(b).toBeCloseTo(10, 5);",
        },
        {
          name: "Shovqinli nuqtalar: chiziq ularning orasidan oʻtadi",
          code: "const { w, b } = fitLine([1, 2, 3, 4, 5], [2.2, 3.9, 6.1, 8.0, 9.9]); expect(w).toBeCloseTo(1.95, 3); expect(b).toBeCloseTo(0.17, 3);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "`y = w·x + b` modelidagi `w` va `b` sonlari nimani anglatadi?",
      options: [
        "`w` — chiziqning qiyaligi (x 1 ga oshganda y qanchaga oʻsishi), `b` — x = 0 boʻlgandagi y qiymati",
        "`w` — grafikning eni, `b` — uning balandligi",
        "`w` — misollar soni, `b` — belgilar soni",
        "Bu algoritmning nomi",
      ],
      correct: 0,
      explanation:
        "Qiyalik bogʻlanish kuchini, siljish esa boshlangʻich qiymatni koʻrsatadi. Oʻqitish aynan shu ikki sonni tanlaydi.",
    },
    {
      prompt: "MSE da bashorat bilan haqiqat orasidagi ayirmalar nima uchun kvadratga koʻtariladi?",
      options: [
        "Musbat va manfiy xatolar bir-birini yoʻqqa chiqarmasligi, katta xatolar esa qattiqroq jazolanishi uchun",
        "Sonlar butun boʻlishi uchun",
        "Hisob-kitobni tezlashtirish uchun",
        "Bu shunchaki sababsiz anʼana",
      ],
      correct: 0,
      explanation:
        "Kvadrat boʻlmasa, +5 va −5 xatolari yigʻindida 0 berardi va yomon model mukammal koʻrinardi. Kvadrat ishorani yoʻqotadi va yirik xatolar uchun jazoni kuchaytiradi.",
    },
    {
      prompt: "Oʻquv maʼlumotlarida MSE = 0 boʻlgan toʻgʻri chiziq — bu…",
      options: [
        "Barcha oʻquv nuqtalaridan aniq oʻtadigan chiziq",
        "Yangi maʼlumotlarda hech qachon xato qilmaydigan chiziq",
        "Qiyaligi nol boʻlgan chiziq",
        "Maʼlumotsiz topilgan chiziq",
      ],
      correct: 0,
      explanation:
        "Oʻqitishdagi nol xato faqat nuqtalar bitta toʻgʻri chiziqda yotishini bildiradi. Model yangi maʼlumotlarda oʻzini qanday tutishini alohida tekshirish kerak.",
    },
    {
      prompt:
        "Toʻgʻri chiziq maydoni 30 dan 80 m² gacha boʻlgan kvartiralar maʼlumotlarida oʻqitilgan. 500 m² uchun narx soʻralsa, nima boʻladi?",
      options: [
        "Javob 50 m² uchun berilgandek ishonchli boʻladi",
        "Javob juda notoʻgʻri chiqishi mumkin: model oʻzi koʻrgan chegaradan tashqariga chiqdi",
        "Dastur xato beradi",
        "Model oʻz-oʻzidan qayta quriladi",
      ],
      correct: 1,
      explanation:
        "Maʼlumotlar oraligʻidan tashqaridagi bashoratlar ekstrapolyatsiya deb ataladi. U yerda qonuniyat butunlay boshqacha boʻlishi mumkin.",
    },
    {
      prompt:
        "Qaysi usul bitta belgili regressiyani koʻp marta urinmasdan, tayyor formula bilan hisoblaydi?",
      options: [
        "Eng kichik kvadratlar usuli",
        "Tasodifiy topish usuli",
        "Eng yaqin qoʻshnilar usuli",
        "k-oʻrtachalar usuli",
      ],
      correct: 0,
      explanation:
        "Eng kichik kvadratlar usulining formulasi oʻrtacha kvadratik xatosi eng kichik boʻlgan chiziqni darhol beradi. Murakkab modellar uchun formula yoʻq, parametrlar qadam-baqadam izlanadi: keyingi dars shu haqda.",
    },
  ],
};
