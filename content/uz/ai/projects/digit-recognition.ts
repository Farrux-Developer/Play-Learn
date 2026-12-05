import type { Lesson } from "@/content/schema";

const helpers = `// 5×5 rasm: “#” — boʻyalgan piksel, “.” — boʻsh piksel.
function toVector(bitmap) {
  return bitmap.join("").split("").map((symbol) => (symbol === "#" ? 1 : 0));
}

function hammingDistance(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) different += 1;
  }

  return different;
}
`;

const templates = `const templates = {
  "0": [".###.", "#...#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#.."],
};
`;

export const digitRecognition: Lesson = {
  id: "ai-digit-recognition",
  slug: "digit-recognition",
  title: "Loyiha: raqamlarni tanish",
  summary: "Kompyuter rasmni qanday “koʻradi” va undagi tanish raqamni qanday topadi.",
  minutes: 55,
  tasks: [
    {
      id: "ai-digit-recognition-1",
      type: "code",
      language: "javascript",
      title: "Rasmdan sonlarga",
      prompt: `Kompyuter rasmni sonlar jadvali sifatida koʻradi. Bizning rasm — 5×5 toʻr, u beshta belgidan iborat beshta satr bilan berilgan:
“\`#\`” — boʻyalgan piksel, “\`.\`” — boʻsh piksel. \`toVector(bitmap)\` funksiyasini yozing: u bunday satrlar roʻyxatini 25 ta sondan iborat **bitta
yassi massivga** aylantiradi (“#” uchun 1, “.” uchun 0) — satrma-satr.`,
      hints: [
        'Satrlarni bittaga ulang: `bitmap.join("")`.',
        'Belgilarga boʻling: `.split("")` va har birini `map` orqali songa aylantiring.',
      ],
      starter: "function toVector(bitmap) {\n  // Kodingiz\n}\n",
      solution: `function toVector(bitmap) {
  return bitmap.join("").split("").map((symbol) => (symbol === "#" ? 1 : 0));
}
`,
      tests: [
        {
          name: "3×3 rasm toʻqqizta songa aylanadi",
          code: 'expect(toVector(["#.#", ".#.", "#.#"])).toEqual([1, 0, 1, 0, 1, 0, 1, 0, 1]);',
        },
        {
          name: "Boʻsh rasm — faqat nollar",
          code: 'expect(toVector(["...", "..."])).toEqual([0, 0, 0, 0, 0, 0]);',
        },
        {
          name: "5×5 oʻlchamli rasm — 25 ta son",
          code: 'expect(toVector([".###.", "#...#", "#...#", "#...#", ".###."])).toHaveLength(25);',
        },
      ],
    },
    {
      id: "ai-digit-recognition-2",
      type: "code",
      language: "javascript",
      title: "Nechta piksel farq qiladi",
      prompt: `Ikki rasmni solishtirish uchun ular nechta pikselda **farq qilishi** sanaladi. Bu son
**Xemming masofasi** deb ataladi. \`hammingDistance(a, b)\` funksiyasini yozing: \`a\` va \`b\` — bir xil uzunlikdagi massivlar; qiymatlari
mos kelmaydigan oʻrinlar sonini qaytaring.`,
      hints: ["Indekslarni aylanib chiqing va `a[i] !== b[i]` boʻlganda hisoblagichni oshiring."],
      starter: "function hammingDistance(a, b) {\n  // Kodingiz\n}\n",
      solution: `function hammingDistance(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) different += 1;
  }

  return different;
}
`,
      tests: [
        {
          name: "Bir xil rasmlar: 0",
          code: "expect(hammingDistance([1, 0, 1], [1, 0, 1])).toBe(0);",
        },
        {
          name: "Ikkita piksel farq qiladi",
          code: "expect(hammingDistance([1, 0, 1, 1], [1, 1, 1, 0])).toBe(2);",
        },
        {
          name: "Butunlay qarama-qarshi",
          code: "expect(hammingDistance([0, 0, 0], [1, 1, 1])).toBe(3);",
        },
      ],
    },
    {
      id: "ai-digit-recognition-3",
      type: "code",
      language: "javascript",
      title: "Raqamni taniymiz",
      prompt: `\`toVector\` va \`hammingDistance\` funksiyalari tayyor, \`templates\` obyektida esa 0, 1 va 7 raqamlarining etalon rasmlari bor.
\`recognize(templates, bitmap)\` funksiyasini yozing: u \`bitmap\` rasmini har bir etalon bilan solishtiradi va eng oʻxshashining, yaʼni
masofasi eng kichik boʻlganining **nomini** (kalitini) qaytaradi. Teng boʻlsa — oldinroq turganini.`,
      hints: [
        "Etalonlarni aylanib chiqing: `for (const [digit, template] of Object.entries(templates))`.",
        "Har biri uchun `hammingDistance(toVector(template), toVector(bitmap))` ni toping va eng yaxshisini eslab qoling.",
      ],
      starter: `${helpers}
${templates}
function recognize(templates, bitmap) {
  // Eng oʻxshash etalonning kalitini qaytaring
}
`,
      solution: `${helpers}
${templates}
function recognize(templates, bitmap) {
  const drawing = toVector(bitmap);
  let best;
  let bestDistance = Infinity;

  for (const [digit, template] of Object.entries(templates)) {
    const distance = hammingDistance(toVector(template), drawing);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = digit;
    }
  }

  return best;
}
`,
      tests: [
        {
          name: "Nolda bitta piksel yetishmaydi — bu baribir nol",
          code: 'expect(recognize(templates, [".###.", "#...#", "#...#", "#....", ".###."])).toBe("0");',
        },
        {
          name: "Ortiqcha pikselli bir — bir",
          code: 'expect(recognize(templates, ["..#..", ".##..", "..#..", "..##.", ".###."])).toBe("1");',
        },
        {
          name: "Ortiqcha pikselli yetti — yetti",
          code: 'expect(recognize(templates, ["#####", "....#", "...#.", ".##..", "..#.."])).toBe("7");',
        },
        {
          name: "Mukammal etalonlar taniladi",
          code: "for (const digit of Object.keys(templates)) { expect(recognize(templates, templates[digit])).toBe(digit); }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Kompyuter oq-qora rasmni qanday ifodalaydi?",
      options: [
        "Sonlar jadvali bilan: har bir pikselning yorqinligi",
        "Rasmni tasvirlaydigan soʻzlar toʻplami bilan",
        "Bitta son — oʻrtacha yorqinlik bilan",
        "Ovoz yoʻlakchasi bilan",
      ],
      correct: 0,
      explanation:
        "Rasm — piksellar toʻri, har bir piksel esa — son. Shuning uchun rasmlarga ham har qanday sonlarga qoʻllanadigan algoritmlarni qoʻllash mumkin.",
    },
    {
      prompt: "Xemming masofasi boʻyicha etalon bilan solishtirish nima qiladi?",
      options: [
        "Rasm etalondan nechta pikselda farq qilishini sanaydi va eng kichigini tanlaydi",
        "Barcha piksellarni qoʻshadi",
        "Eng yorqin pikselni topadi",
        "Rasmning oʻlchamini aniqlaydi",
      ],
      correct: 0,
      explanation:
        "Qancha kam piksel farq qilsa, rasm etalonga shuncha oʻxshash. Bu eng yaqin qoʻshni gʻoyasining xususiy holi.",
    },
    {
      prompt:
        "Oʻsha raqamni ikki piksel oʻngga surib chizsak, tanigichimiz bilan nima boʻladi?",
      options: [
        "U xato qilishi mumkin: raqam oʻsha boʻlsa-da, piksellar etalon bilan mos kelmaydi",
        "U baribir uni bexato taniydi",
        "U “rasm surilgan” degan xabar chiqaradi",
        "U rasmni oʻzi orqaga suradi",
      ],
      correct: 0,
      explanation:
        "Pikselma-piksel solishtirish moʻrt: kichik surilish, burilish yoki boshqacha yozuv uslubi uni chalgʻitadi. Haqiqiy rasmlar uchun neyron tarmoqlar kerakligining sababi aynan shu.",
    },
    {
      prompt: "Konvolyutsion neyron tarmoq pikselma-piksel solishtirishdan nimasi bilan yaxshi?",
      options: [
        "U rasmdagi naqshlarni (chetlar, egilishlar) ular qayerda joylashganidan qatʼi nazar izlaydi",
        "U oʻqitishsiz ishlaydi",
        "U piksellarni tezroq solishtiradi",
        "Unga maʼlumot kerak emas",
      ],
      correct: 0,
      explanation:
        "Konvolyutsion qatlamlar rasm boʻylab kichik darchalar bilan “sirpanadi” va bir xil elementlarni turli joylardan topadi: rasmning surilishi ularni deyarli chalgʻitmaydi.",
    },
    {
      prompt: "Rasmlar uchun maʼlumotlar augmentatsiyasi nima?",
      options: [
        "Eski oʻquv misollaridan yangilarini yaratish: surish, burish, shovqin, yorqinlikni oʻzgartirish",
        "Yomon rasmlarni oʻchirish",
        "Rasmlarni arxivga siqish",
        "Oq-qora rasmlarni boʻyash",
      ],
      correct: 0,
      explanation:
        "Raqamni turli holatlarda koʻrgan model asosiy narsani tasodifiydan ajratishni oʻrganadi. Bu koʻproq xilma-xil maʼlumot olishning arzon usuli.",
    },
  ],
};
