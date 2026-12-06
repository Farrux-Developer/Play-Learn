import type { Lesson } from "@/content/schema";

const helpers = `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

// Bitta qatlam: har bir neyron uchun — vaznli yigʻindi, siljish va faollashtirish.
function layerForward(weights, biases, inputs, activation) {
  return weights.map((row, i) => activation(dot(row, inputs) + biases[i]));
}
`;

export const layersForward: Lesson = {
  id: "ai-layers-forward",
  slug: "layers-forward",
  title: "Qatlamlar va toʻgʻri oʻtish",
  summary: "Neyronlar qatlamlarga qanday birlashadi va maʼlumotlar butun tarmoqdan qanday oʻtadi.",
  minutes: 50,
  tasks: [
    {
      id: "ai-layers-forward-1",
      type: "code",
      language: "javascript",
      title: "Skalyar koʻpaytma va matritsani vektorga koʻpaytirish",
      prompt: `Neyronlar qatlami matritsa amallari bilan hisoblanadi. Ikkita funksiya yozing:
- \`dot(a, b)\` — skalyar koʻpaytma: \`a[i] · b[i]\` larning yigʻindisi;
- \`matVec(matrix, vector)\` — matritsani (satrlar massivini) vektorga koʻpaytirish: matritsaning har bir satri uchun — uning vektor bilan skalyar koʻpaytmasi. Natija — massiv.`,
      hints: [
        "`dot` da indekslarni sikl bilan aylanib chiqing va koʻpaytmalar yigʻindisini toʻplang.",
        "`matVec` — bu `matrix.map((row) => dot(row, vector))`.",
      ],
      starter:
        "function dot(a, b) {\n  // Kodingiz\n}\n\nfunction matVec(matrix, vector) {\n  // Kodingiz\n}\n",
      solution: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function matVec(matrix, vector) {
  return matrix.map((row) => dot(row, vector));
}
`,
      tests: [
        { name: "Skalyar koʻpaytma", code: "expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);" },
        {
          name: "2×3 matritsani uchta sonli vektorga koʻpaytirish",
          code: "expect(matVec([[1, 0, 2], [0, 1, 1]], [3, 4, 5])).toEqual([13, 9]);",
        },
        {
          name: "Birlik matritsa hech narsani oʻzgartirmaydi",
          code: "expect(matVec([[1, 0], [0, 1]], [7, -2])).toEqual([7, -2]);",
        },
      ],
    },
    {
      id: "ai-layers-forward-2",
      type: "code",
      language: "javascript",
      title: "Neyronlarning bitta qatlami",
      prompt: `Qatlam — bir xil kirishlarni oladigan bir nechta neyron. Har bir neyronning oʻz vaznlar satri
va oʻz siljishi bor. \`dot\` funksiyasi tayyor. \`layerForward(weights, biases, inputs, activation)\` funksiyasini yozing:
har bir neyron uchun \`activation(dot(vaznlar satri, inputs) + siljish)\` ni hisoblang va qatlam chiqishlari massivini qaytaring.`,
      hints: [
        "Vaznlar satrlari va siljishlar juft-juft keladi: `weights[i]` va `biases[i]`.",
        "`weights.map((row, i) => …)` dan foydalanish qulay.",
      ],
      starter: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function layerForward(weights, biases, inputs, activation) {
  // Qatlam neyronlarining chiqishlari massivini qaytaring
}
`,
      solution: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function layerForward(weights, biases, inputs, activation) {
  return weights.map((row, i) => activation(dot(row, inputs) + biases[i]));
}
`,
      tests: [
        {
          name: "Ikkita neyron, faollashtirish yoʻq",
          code: "expect(layerForward([[1, 2], [3, -1]], [0.5, 0], [2, 1], (x) => x)).toEqual([4.5, 5]);",
        },
        {
          name: "ReLU manfiy neyronni nolga aylantiradi",
          code: "expect(layerForward([[1, 1], [-1, -1]], [0, 0], [2, 3], (x) => Math.max(0, x))).toEqual([5, 0]);",
        },
        {
          name: "Chiqishlar soni neyronlar soniga teng",
          code: "expect(layerForward([[1], [2], [3]], [0, 0, 0], [1], (x) => x)).toHaveLength(3);",
        },
      ],
    },
    {
      id: "ai-layers-forward-3",
      type: "code",
      language: "javascript",
      title: "Butun tarmoq boʻylab toʻgʻri oʻtish",
      prompt: `Tarmoq — qatlamlar roʻyxati. Har bir qatlam — \`{ weights, biases, activation }\` obyekti. \`dot\` va
\`layerForward\` funksiyalari tayyor. Quyidagilarni yozib tugating:
- \`forward(layers, inputs)\` — \`inputs\` ni barcha qatlamlardan navbat bilan oʻtkazing: bir qatlamning chiqishi keyingisining kirishi boʻladi.
Oxirgi qatlamning chiqishini qaytaring;
- \`countParameters(layers)\` — tarmoqni oʻqitishda jami nechta son (vaznlar va siljishlar) tanlanishi kerakligi.`,
      hints: [
        "`forward` da `let values = inputs;` ni eʼlon qiling va siklda uni qatlamning chiqishi bilan almashtiring.",
        "Qatlamdagi vaznlar soni — uning barcha satrlaridagi elementlarning umumiy soni, siljishlar soni — `biases` uzunligi.",
      ],
      starter: `${helpers}
function forward(layers, inputs) {
  // Oxirgi qatlamning chiqishini qaytaring
}

function countParameters(layers) {
  // Vaznlar va siljishlarning umumiy sonini qaytaring
}
`,
      solution: `${helpers}
function forward(layers, inputs) {
  let values = inputs;
  for (const layer of layers) {
    values = layerForward(layer.weights, layer.biases, values, layer.activation);
  }

  return values;
}

function countParameters(layers) {
  let total = 0;
  for (const layer of layers) {
    for (const row of layer.weights) total += row.length;
    total += layer.biases.length;
  }

  return total;
}
`,
      tests: [
        {
          name: "2 → 2 → 1 tarmogʻi javobni hisoblaydi",
          code: "const network = [{ weights: [[1, 1], [1, -1]], biases: [0, 0], activation: (x) => Math.max(0, x) }, { weights: [[1, 1]], biases: [-1], activation: (x) => x }]; expect(forward(network, [2, 1])).toEqual([3]);",
        },
        {
          name: "Kirishni uchta qatlamdan oʻtkazadi",
          code: "const double = { weights: [[2]], biases: [0], activation: (x) => x }; expect(forward([double, double, double], [1.5])).toEqual([12]);",
        },
        {
          name: "Qatlamlarsiz chiqish kirishga teng",
          code: "expect(forward([], [4, 5])).toEqual([4, 5]);",
        },
        {
          name: "Parametrlarni sanaydi: 3 ta kirish → 4 ta neyron → 2 ta neyron",
          code: "const row = (n) => Array.from({ length: n }, () => 0); const network = [{ weights: [row(3), row(3), row(3), row(3)], biases: row(4) }, { weights: [row(4), row(4)], biases: row(2) }]; expect(countParameters(network)).toBe(3 * 4 + 4 + 4 * 2 + 2);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Neyron tarmoqning qatlami nima?",
      options: [
        "Bir xil kirishlarni oladigan neyronlar toʻplami, har birining oʻz vaznlari bor",
        "Vaznlari juda katta boʻlgan bitta neyron",
        "Faollashtirish funksiyasining nomi",
        "Tarmoq chizilgan sahifa",
      ],
      correct: 0,
      explanation:
        "Qatlam bir xil maʼlumotlarga koʻp “nigoh” bilan qaraydi: har bir neyron oʻz savoliga javob beradi.",
    },
    {
      prompt: "Toʻgʻri oʻtish (forward pass) nima qiladi?",
      options: [
        "Tarmoqni oʻqitadi",
        "Kirish maʼlumotlarini barcha qatlamlardan oʻtkazib, bashorat oladi",
        "Keraksiz neyronlarni oʻchiradi",
        "Oʻqitish tezligini tanlaydi",
      ],
      correct: 1,
      explanation:
        "Bu shunchaki javobni hisoblash: qatlamma-qatlam, kirishdan chiqishga qarab. Bunda parametrlar oʻzgarmaydi.",
    },
    {
      prompt: "4 ta neyronli qatlam 3 ta kirish oladi. Unda vaznlar va siljishlar birga nechta?",
      options: ["7", "12", "16", "4"],
      correct: 2,
      explanation:
        "4 ta neyronning har birida 3 tadan vazn (12) va bittadan siljish (4) bor: jami 16 ta parametr.",
    },
    {
      prompt: "Kirish va chiqish orasidagi qatlamlar qanday ataladi?",
      options: ["Yashirin", "Koʻrinmas", "Xizmatchi", "Ortiqcha"],
      correct: 0,
      explanation:
        "Kirish qatlami — maʼlumotlarning oʻzi, chiqish qatlami — tarmoqning javobi, oʻrtadagi hamma narsa esa yashirin qatlamlar deb ataladi. Ular qancha koʻp boʻlsa, tarmoq shuncha “chuqur”.",
    },
    {
      prompt: "Oʻlchamlar haqida nima deyish mumkin: vaznlar matritsasi 5×3 boʻlgan qatlam…",
      options: [
        "5 ta kirish oladi va 3 ta chiqish beradi",
        "3 ta kirish oladi va 5 ta chiqish beradi",
        "Istalgan sondagi kirishni oladi va 15 ta chiqish beradi",
        "Faqat 15 ta kirish oladi",
      ],
      correct: 1,
      explanation:
        "Matritsada satrlar soni neyronlar (chiqishlar) soniga, ustunlar soni esa kirishlar soniga teng. Qoʻshni qatlamlarning oʻlchamlari mos kelishini kuzatib boring.",
    },
  ],
};
