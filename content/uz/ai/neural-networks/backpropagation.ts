import type { Lesson } from "@/content/schema";

const neuronCode = `function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

// Bitta kirishli neyronning xatosi: (javob − kerakli javob)².
function loss(x, y, w, b) {
  return (sigmoid(w * x + b) - y) ** 2;
}
`;

const gradientsCode = `// Xato w va b ga qanday bogʻliq (zanjir qoidasi).
function neuronGradients(x, y, w, b) {
  const out = sigmoid(w * x + b);
  const common = 2 * (out - y) * out * (1 - out);

  return { dw: common * x, db: common };
}
`;

export const backpropagation: Lesson = {
  id: "ai-backpropagation",
  slug: "backpropagation",
  title: "Xatoning teskari tarqalishi",
  summary:
    "Tarmoq xatoda aynan qaysi vaznlar aybdorligini qanday biladi va ularni qanday tuzatadi.",
  minutes: 55,
  tasks: [
    {
      id: "ai-backpropagation-1",
      type: "code",
      language: "javascript",
      title: "Hosilani paypaslab topish",
      prompt: `Hosila formulasini keltirib chiqarish qiyin boʻlsa, uni **baholash** mumkin: \`x\` ni ozgina oldinga va orqaga surib,
natija qanday oʻzgarganiga qaraladi. \`numericalGradient(f, x, h = 0.00001)\` funksiyasini yozing: u
\`(f(x + h) − f(x − h)) / (2 · h)\` ni qaytaradi.`,
      hints: [
        "`f` — bu funksiya: uni `f(x + h)` koʻrinishida chaqiring.",
        "`h` uchun standart qiymat qavs ichida yoziladi: `function numericalGradient(f, x, h = 0.00001)`.",
      ],
      starter: "function numericalGradient(f, x, h = 0.00001) {\n  // Kodingiz\n}\n",
      solution: `function numericalGradient(f, x, h = 0.00001) {
  return (f(x + h) - f(x - h)) / (2 * h);
}
`,
      tests: [
        {
          name: "x² ning 3 nuqtadagi hosilasi 6 ga teng",
          code: "expect(numericalGradient((x) => x * x, 3)).toBeCloseTo(6, 4);",
        },
        {
          name: "Sinusning noldagi hosilasi 1 ga teng",
          code: "expect(numericalGradient(Math.sin, 0)).toBeCloseTo(1, 4);",
        },
        {
          name: "Oʻzgarmas funksiyaning hosilasi nolga teng",
          code: "expect(numericalGradient(() => 5, 10)).toBeCloseTo(0, 6);",
        },
      ],
    },
    {
      id: "ai-backpropagation-2",
      type: "code",
      language: "javascript",
      title: "Xatoda kim aybdor",
      prompt: `Bitta neyron: \`out = sigmoid(w · x + b)\`, xato \`(out − y)²\`. Zanjir qoidasiga koʻra xatoning hosilalari:
- \`dw = 2 · (out − y) · out · (1 − out) · x\`;
- \`db = 2 · (out − y) · out · (1 − out)\`.

\`{ dw, db }\` ni qaytaradigan \`neuronGradients(x, y, w, b)\` funksiyasini yozing. \`sigmoid\` va \`loss\` funksiyalari tayyor: testlar
javobingizni sonli baho bilan solishtiradi.`,
      hints: [
        "Avval `out = sigmoid(w * x + b)` ni toping.",
        "`2 * (out - y) * out * (1 - out)` umumiy koʻpaytuvchisi ikkala formulada ham uchraydi: uni bir marta hisoblang.",
      ],
      starter: `${neuronCode}
function neuronGradients(x, y, w, b) {
  // { dw, db } ni qaytaring
}
`,
      solution: `${neuronCode}
${gradientsCode}`,
      tests: [
        {
          name: "w boʻyicha hosila sonli hosilaga mos keladi",
          code: "const h = 0.00001; const g = neuronGradients(1.5, 1, 0.4, -0.2); const numeric = (loss(1.5, 1, 0.4 + h, -0.2) - loss(1.5, 1, 0.4 - h, -0.2)) / (2 * h); expect(g.dw).toBeCloseTo(numeric, 6);",
        },
        {
          name: "b boʻyicha hosila sonli hosilaga mos keladi",
          code: "const h = 0.00001; const g = neuronGradients(-2, 0, 0.7, 0.3); const numeric = (loss(-2, 0, 0.7, 0.3 + h) - loss(-2, 0, 0.7, 0.3 - h)) / (2 * h); expect(g.db).toBeCloseTo(numeric, 6);",
        },
        {
          name: "Javob aniq boʻlsa, tuzatish yoʻq",
          code: "const w = 30; const g = neuronGradients(1, 1, w, 0); expect(Math.abs(g.dw)).toBeLessThan(1e-9); expect(Math.abs(g.db)).toBeLessThan(1e-9);",
        },
      ],
    },
    {
      id: "ai-backpropagation-3",
      type: "code",
      language: "javascript",
      title: "Neyronni oʻqitish",
      prompt: `Oʻqitishni yigʻing. \`sigmoid\` va \`neuronGradients\` funksiyalari tayyor. \`trainNeuron(data, epochs, learningRate)\`
funksiyasini yozib tugating: \`data\` — \`{ x, y }\` lar roʻyxati. \`w = 0\`, \`b = 0\` dan boshlang. Har bir epoxada:
har bir misol uchun gradiyentlarni hisoblang, ularning barcha misollar boʻyicha **oʻrtachasini** oling va \`w\` hamda \`b\` ni
gradiyentga qarshi tomonga suring. \`{ w, b }\` ni qaytaring.`,
      hints: [
        "Epoxa boshida `sumW = 0`, `sumB = 0` yigʻindilarini oching; har bir misol uchun ularga `dw` va `db` ni qoʻshing.",
        "Oʻrtacha — yigʻindining `data.length` ga boʻlinmasi; soʻng `w -= learningRate * averageW`.",
      ],
      starter: `${neuronCode}
${gradientsCode}
function trainNeuron(data, epochs, learningRate) {
  // { w, b } ni qaytaring
}
`,
      solution: `${neuronCode}
${gradientsCode}
function trainNeuron(data, epochs, learningRate) {
  let w = 0;
  let b = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    let sumW = 0;
    let sumB = 0;
    for (const { x, y } of data) {
      const { dw, db } = neuronGradients(x, y, w, b);
      sumW += dw;
      sumB += db;
    }
    w -= (learningRate * sumW) / data.length;
    b -= (learningRate * sumB) / data.length;
  }

  return { w, b };
}
`,
      tests: [
        {
          name: "Neyron kichik sonlarni kattalaridan ajratishni oʻrganadi",
          code: "const data = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 1 }]; const { w, b } = trainNeuron(data, 5000, 2); for (const { x, y } of data) { expect(sigmoid(w * x + b) > 0.5).toBe(y === 1); }",
        },
        {
          name: "Oʻqitishdan keyin xato oldingidan kichik",
          code: "const data = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 1 }]; const total = (w, b) => data.reduce((sum, p) => sum + loss(p.x, p.y, w, b), 0); const { w, b } = trainNeuron(data, 2000, 1); expect(total(w, b)).toBeLessThan(total(0, 0) / 2);",
        },
        {
          name: "Epoxalarsiz parametrlar nolga teng",
          code: "expect(trainNeuron([{ x: 1, y: 1 }], 0, 1)).toEqual({ w: 0, b: 0 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Xatoning teskari tarqalishi qaysi muammoni hal qiladi?",
      options: [
        "Tarmoqdagi har bir vazn yakuniy xatoga qanday taʼsir qilishini topadi, shunda uni qanday oʻzgartirish maʼlum boʻladi",
        "Maʼlumotlarni yuklashni tezlashtiradi",
        "Keraksiz qatlamlarni oʻchiradi",
        "Tarmoq oʻlchamini tanlaydi",
      ],
      correct: 0,
      explanation:
        "Tarmoqda millionlab vazn bor. Teskari tarqalish xatoning ularning har biri boʻyicha gradiyentini orqaga bitta oʻtishda samarali hisoblaydi.",
    },
    {
      prompt: "Teskari tarqalish qaysi matematik gʻoyadan foydalanadi?",
      options: [
        "Zanjir qoidasi: murakkab funksiyaning hosilasi",
        "Pifagor teoremasi",
        "Saralash",
        "Tub sonlar",
      ],
      correct: 0,
      explanation:
        "Tarmoq — ichma-ich joylashgan funksiyalar zanjiri. Ichki vazn yakunga qanday taʼsir qilishini bilish uchun zanjir halqalarining hosilalari koʻpaytiriladi.",
    },
    {
      prompt: "Xatoning teskari tarqalishi qaysi yoʻnalishda boradi?",
      options: [
        "Tarmoqning chiqishidan kirishiga",
        "Tarmoqning kirishidan chiqishiga",
        "Oʻrtadan chetlarga",
        "Tasodifiy",
      ],
      correct: 0,
      explanation:
        "Avval chiqishdagi xato hisoblanadi, soʻng u “orqaga uzatiladi”: har bir qatlam oʻz aybining ulushini aniqlaydi va qolganini oldingisiga uzatadi.",
    },
    {
      prompt: "Gradiyentni sonli baholash (“paypaslab” tekshirish) nima uchun kerak?",
      options: [
        "Hosila formulasini tekshirish uchun: baho hisoblangan qiymat bilan deyarli mos kelishi kerak",
        "Oʻqitishni minglab marta tezlashtirish uchun",
        "Oʻqitishning oʻrnini bosish uchun",
        "U faqat chiroy uchun kerak",
      ],
      correct: 0,
      explanation:
        "Hosila formulalaridagi xatolar — tez-tez uchraydigan balo. Sonli baho bilan solishtirish — ularni payqashning ishonchli usuli (u gradient checking deb ataladi).",
    },
    {
      prompt:
        "Nega oʻqitishda barcha misollar yoki paket boʻyicha oʻrtachalangan gradiyent ishlatiladi?",
      options: [
        "Tuzatish bitta tasodifiy misolni emas, umumiy manzarani aks ettirishi uchun",
        "Parametrlar sonini koʻpaytirish uchun",
        "Oʻqitish tezligidan foydalanmaslik uchun",
        "Buni matematika taqiqlaydi",
      ],
      correct: 0,
      explanation:
        "Bitta misol keskin farq qiluvchi qiymat boʻlishi va parametrlarni notoʻgʻri tomonga olib ketishi mumkin. Koʻp misol boʻyicha oʻrtacha ishonchliroq yoʻnalish beradi.",
    },
  ],
};
