import type { Lesson } from "@/content/schema";

const fire = `// Vaznli yigʻindi noldan kichik boʻlmasa, neyron 1 ni, aks holda 0 ni chiqaradi.
function fire(inputs, weights, bias) {
  let sum = bias;
  for (let i = 0; i < inputs.length; i++) {
    sum += inputs[i] * weights[i];
  }

  return sum >= 0 ? 1 : 0;
}
`;

export const perceptron: Lesson = {
  id: "ai-perceptron",
  slug: "perceptron",
  title: "Neyron va perseptron",
  summary: "Sunʼiy neyron qanday tuzilgan va u ikki sinfni farqlashni qanday oʻrganadi.",
  minutes: 45,
  tasks: [
    {
      id: "ai-perceptron-1",
      type: "code",
      language: "javascript",
      title: "Vaznli yigʻindi",
      prompt: `Sunʼiy neyron har bir kirishni oʻz vazniga koʻpaytiradi, natijalarni qoʻshadi va siljishni qoʻshib qoʻyadi.
\`neuron(inputs, weights, bias)\` funksiyasini yozing: u barcha \`i\` lar boʻyicha \`inputs[i] · weights[i]\` yigʻindisiga \`bias\` ni qoʻshib qaytaradi.`,
      hints: [
        "`let sum = bias;` dan boshlang, soʻng siklda `inputs[i] * weights[i]` ni qoʻshib boring.",
        "Kirishlar va vaznlar soni har doim bir xil.",
      ],
      starter: "function neuron(inputs, weights, bias) {\n  // Kodingiz\n}\n",
      solution: `function neuron(inputs, weights, bias) {
  let sum = bias;
  for (let i = 0; i < inputs.length; i++) {
    sum += inputs[i] * weights[i];
  }

  return sum;
}
`,
      tests: [
        { name: "Ikkita kirish", code: "expect(neuron([1, 2], [3, 4], 5)).toBe(16);" },
        {
          name: "Manfiy vaznlar signalni tormozlaydi",
          code: "expect(neuron([2, 3], [1, -1], 0)).toBe(-1);",
        },
        { name: "Kirishlarsiz faqat siljish qoladi", code: "expect(neuron([], [], 7)).toBe(7);" },
      ],
    },
    {
      id: "ai-perceptron-2",
      type: "code",
      language: "javascript",
      title: "Mantiqiy ventillarni qoʻlda sozlash",
      prompt: `Quyidagi koddagi neyron vaznli yigʻindi noldan kichik boʻlmaganda 1 ni chiqaradi. U mantiqiy elementlar kabi
ishlashi uchun sonlarni tanlang:
- \`andWeights\` va \`andBias\` — “VA”: faqat ikkala kirish ham 1 ga teng boʻlsa, javob 1;
- \`orWeights\` va \`orBias\` — “YOKI”: kirishlardan kamida bittasi 1 ga teng boʻlsa, javob 1.

Maslahat: 1 ga teng kirish vaznni “yoqadi”, siljish esa boʻsagʻani belgilaydi.`,
      hints: [
        "“VA” uchun ikkita birning yigʻindisi boʻsagʻadan oʻtishi, bitta birniki esa oʻtmasligi kerak. `[1, 1]` vaznlarini va −1.5 atrofidagi siljishni sinab koʻring.",
        "“YOKI” uchun boʻsagʻa pastroq: bitta bir yetarli. Vaznlar oʻsha-oʻsha, siljish esa −0.5 atrofida.",
      ],
      starter: `${fire}
const andWeights = [0, 0];
const andBias = 0;

const orWeights = [0, 0];
const orBias = 0;
`,
      solution: `${fire}
const andWeights = [1, 1];
const andBias = -1.5;

const orWeights = [1, 1];
const orBias = -0.5;
`,
      tests: [
        {
          name: "Neyron “VA” kabi ishlaydi",
          code: "for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { expect(fire([a, b], andWeights, andBias), `VA(${a}, ${b})`).toBe(a && b ? 1 : 0); }",
        },
        {
          name: "Neyron “YOKI” kabi ishlaydi",
          code: "for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { expect(fire([a, b], orWeights, orBias), `YOKI(${a}, ${b})`).toBe(a || b ? 1 : 0); }",
        },
      ],
    },
    {
      id: "ai-perceptron-3",
      type: "code",
      language: "javascript",
      title: "Perseptron oʻzi oʻrganadi",
      prompt: `Vaznlarni qoʻlda tanlash faqat oʻyinchoq misollarda mumkin. Haqiqiy perseptron buni quyidagi qoida boʻyicha oʻzi qiladi:
har bir misol uchun \`fire\` javobini hisoblaydi, \`error = target − javob\` xatosini topadi va parametrlarni suradi:
- \`weights[i] += learningRate · error · inputs[i]\`;
- \`bias += learningRate · error\`.

\`trainPerceptron(samples, epochs, learningRate)\` funksiyasini yozing. Nol vaznlar va nol siljishdan boshlang.
Misol — \`{ inputs: [0, 1], target: 0 }\` koʻrinishidagi obyekt. \`{ weights, bias }\` ni qaytaring.`,
      hints: [
        "`const weights = samples[0].inputs.map(() => 0);` va `let bias = 0;` ni yarating.",
        "Uchta ichma-ich sikl: epoxalar boʻyicha, misollar boʻyicha, kirishlar boʻyicha (vaznlarni yangilash uchun).",
        "Javob toʻgʻri boʻlsa, `error` nolga teng va parametrlar oʻz-oʻzidan oʻzgarmay qoladi.",
      ],
      starter: `${fire}
function trainPerceptron(samples, epochs, learningRate) {
  // { weights, bias } ni qaytaring
}
`,
      solution: `${fire}
function trainPerceptron(samples, epochs, learningRate) {
  const weights = samples[0].inputs.map(() => 0);
  let bias = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    for (const { inputs, target } of samples) {
      const error = target - fire(inputs, weights, bias);
      for (let i = 0; i < weights.length; i++) {
        weights[i] += learningRate * error * inputs[i];
      }
      bias += learningRate * error;
    }
  }

  return { weights, bias };
}
`,
      tests: [
        {
          name: "Perseptron “VA” ni oʻrgandi",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 0 }, { inputs: [1, 0], target: 0 }, { inputs: [1, 1], target: 1 }]; const { weights, bias } = trainPerceptron(samples, 20, 0.1); for (const { inputs, target } of samples) { expect(fire(inputs, weights, bias)).toBe(target); }",
        },
        {
          name: "Perseptron “YOKI” ni oʻrgandi",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 1 }, { inputs: [1, 0], target: 1 }, { inputs: [1, 1], target: 1 }]; const { weights, bias } = trainPerceptron(samples, 20, 0.1); for (const { inputs, target } of samples) { expect(fire(inputs, weights, bias)).toBe(target); }",
        },
        {
          name: "Istisno qiluvchi “YOKI” ga bitta neyronning kuchi yetmaydi",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 1 }, { inputs: [1, 0], target: 1 }, { inputs: [1, 1], target: 0 }]; const { weights, bias } = trainPerceptron(samples, 200, 0.1); const wrong = samples.filter(({ inputs, target }) => fire(inputs, weights, bias) !== target).length; expect(wrong).toBeGreaterThan(0);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Sunʼiy neyron oʻz kirishlari bilan nima qiladi?",
      options: [
        "Har bir kirishni vaznga koʻpaytiradi, qoʻshadi, siljishni qoʻshadi va funksiyadan oʻtkazadi",
        "Eng katta kirishni tanlaydi",
        "Kirishlarni saralaydi",
        "Ularni abadiy eslab qoladi",
      ],
      correct: 0,
      explanation:
        "Neyronning butun ishi shu: vaznli yigʻindi va siljish, soʻng faollashtirish funksiyasi keyinga qanday signal yuborishni hal qiladi.",
    },
    {
      prompt: "Kirishning katta musbat vazni nimani bildiradi?",
      options: [
        "Bu kirish neyron signalini kuchli oshiradi",
        "Bu kirish eʼtiborga olinmaydi",
        "Bu kirish signalni bostiradi",
        "Bu maʼlumotlardagi xato",
      ],
      correct: 0,
      explanation:
        "Vazn — kirishning “muhimligi”. Musbat vazn kuchaytiradi, manfiy vazn bostiradi, nolga yaqin vazn esa kirishni ahamiyatsiz qiladi.",
    },
    {
      prompt: "Neyronga siljish (bias) nima uchun kerak?",
      options: [
        "U kirishlarga bogʻliq boʻlmagan ishga tushish boʻsagʻasini suradi",
        "U kirishlar sonini koʻpaytiradi",
        "U hisoblashni tezlashtiradi",
        "U ortiqcha vaznlarni oʻchiradi",
      ],
      correct: 0,
      explanation:
        "Siljishsiz neyron barcha kirishlar nol boʻlganda ishga tusha olmas va boʻsagʻani oʻzgartira olmas edi. “VA” va “YOKI” misolida “toʻsiq balandligi” uchun aynan u javob beradi.",
    },
    {
      prompt: "Perseptron toʻgʻri javob bersa, vaznlar bilan nima boʻladi?",
      options: [
        "Ular avvalgidek qoladi: xato nolga teng",
        "Ular nolga aylanadi",
        "Ular ikki baravar ortadi",
        "Ular tasodifiy tanlanadi",
      ],
      correct: 0,
      explanation:
        "`vazn += tezlik · xato · kirish` qoidasida xato 0 ga teng, demak, qoʻshimcha ham nol. Oʻrganish faqat xatolarda sodir boʻladi.",
    },
    {
      prompt:
        "Nega bitta perseptron XOR masalasini (faqat kirishlar har xil boʻlganda 1) yecha olmaydi?",
      options: [
        "Bitta neyron sinflarni toʻgʻri chiziq bilan ajratadi, XOR ni esa toʻgʻri chiziq bilan ajratib boʻlmaydi",
        "Perseptronning xotirasi juda kam",
        "XOR ni hisoblash juda qiyin",
        "Perseptron nollar bilan ishlay olmaydi",
      ],
      correct: 0,
      explanation:
        "Neyron toʻgʻri chiziqli chegara oʻtkazadi. XOR nuqtalari “chalishtirib” joylashgan va hech qanday toʻgʻri chiziq birlarni nollardan ajrata olmaydi. Buning uchun neyronlar qatlami kerak, bu haqda keyin gaplashamiz.",
    },
  ],
};
