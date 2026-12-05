import type { Lesson } from "@/content/schema";

const distanceCode = `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
`;

const nearestCode = `function nearestCentroid(point, centroids) {
  let best = 0;
  for (let i = 1; i < centroids.length; i++) {
    if (distance(point, centroids[i]) < distance(point, centroids[best])) best = i;
  }

  return best;
}
`;

const moveCode = `function moveCentroids(points, assignments, centroids) {
  return centroids.map((old, index) => {
    const members = points.filter((_, i) => assignments[i] === index);
    if (members.length === 0) return old;

    return old.map((_, dimension) =>
      members.reduce((sum, point) => sum + point[dimension], 0) / members.length,
    );
  });
}
`;

export const clustering: Lesson = {
  id: "ai-clustering",
  slug: "clustering",
  title: "Loyiha: klasterlash",
  summary:
    "Toʻgʻri javoblarni hech kim aytib turmaganda oʻxshash obyektlar guruhlarini qanday topish mumkin.",
  minutes: 55,
  tasks: [
    {
      id: "ai-clustering-1",
      type: "code",
      language: "javascript",
      title: "Qaysi markazga yaqinroq",
      prompt: `Klasterlar oʻz “markazlari” (sentroidlari) — nuqtalar bilan tavsiflanadi. \`distance(a, b)\` funksiyasi tayyor.
\`nearestCentroid(point, centroids)\` funksiyasini yozing: u \`centroids\` roʻyxatidagi \`point\` nuqtasiga eng yaqin markazning
**raqamini** (indeksini) qaytaradi. Masofalar teng boʻlsa — raqami kichikroq markazni.`,
      hints: [
        "Eng yaxshi markazning indeksini eslab qoling: `let best = 0;` va masofalarni siklda solishtiring.",
      ],
      starter: `${distanceCode}
function nearestCentroid(point, centroids) {
  // Eng yaqin markazning indeksini qaytaring
}
`,
      solution: `${distanceCode}
${nearestCode}`,
      tests: [
        {
          name: "Ikkinchi markaz yonidagi nuqta",
          code: "expect(nearestCentroid([9, 9], [[0, 0], [10, 10]])).toBe(1);",
        },
        {
          name: "Birinchi markaz yonidagi nuqta",
          code: "expect(nearestCentroid([1, 2], [[0, 0], [10, 10], [5, 5]])).toBe(0);",
        },
        {
          name: "Markaz nuqta bilan ustma-ust tushadi",
          code: "expect(nearestCentroid([5, 5], [[0, 0], [10, 10], [5, 5]])).toBe(2);",
        },
        {
          name: "Teng boʻlsa — kichikroq raqam",
          code: "expect(nearestCentroid([5, 0], [[0, 0], [10, 0]])).toBe(0);",
        },
      ],
    },
    {
      id: "ai-clustering-2",
      type: "code",
      language: "javascript",
      title: "Markazlarni suramiz",
      prompt: `Nuqtalar klasterlarga taqsimlangach, klaster markazi oʻz nuqtalarining **oʻrtacha oʻrniga** koʻchadi.
\`moveCentroids(points, assignments, centroids)\` funksiyasini yozing: \`assignments[i]\` — \`points[i]\` tegishli boʻlgan markazning raqami.
Markazlarning **yangi** roʻyxatini qaytaring: har biri — shu klasterdagi barcha nuqtalarning har bir koordinata boʻyicha oʻrtachasi. Klasterda
nuqta boʻlmasa, markaz avvalgicha qoladi.`,
      hints: [
        "`index` markazi uchun nuqtalarni tanlang: `points.filter((_, i) => assignments[i] === index)`.",
        "Har bir koordinata (`dimension`) uchun oʻrtachani hisoblang: qiymatlar yigʻindisini nuqtalar soniga boʻling.",
      ],
      starter:
        "function moveCentroids(points, assignments, centroids) {\n  // Yangi markazlarni qaytaring\n}\n",
      solution: moveCode,
      tests: [
        {
          name: "Markazlar oʻrtacha nuqtalarga koʻchadi",
          code: "expect(moveCentroids([[0, 0], [2, 2], [10, 10], [12, 14]], [0, 0, 1, 1], [[5, 5], [5, 5]])).toEqual([[1, 1], [11, 12]]);",
        },
        {
          name: "Boʻsh klaster joyida qoladi",
          code: "expect(moveCentroids([[1, 1], [3, 3]], [0, 0], [[0, 0], [100, 100]])).toEqual([[2, 2], [100, 100]]);",
        },
        {
          name: "Markazlarning dastlabki roʻyxati oʻzgarmaydi",
          code: "const centroids = [[5, 5]]; moveCentroids([[1, 1]], [0], centroids); expect(centroids).toEqual([[5, 5]]);",
        },
      ],
    },
    {
      id: "ai-clustering-3",
      type: "code",
      language: "javascript",
      title: "k-oʻrtachalar algoritmi",
      prompt: `\`distance\`, \`nearestCentroid\` va \`moveCentroids\` funksiyalari tayyor. **k-oʻrtachalar** algoritmini yigʻing:
\`kMeans(points, centroids, iterations)\`. \`iterations\` marta takrorlang: 1) har bir nuqtani eng yaqin markazga biriktiring,
2) markazlarni oʻz guruhlarining oʻrtacha nuqtalariga koʻchiring. \`{ centroids, assignments }\` ni — yakuniy markazlarni va
har bir nuqta uchun markaz raqamlarini qaytaring.`,
      hints: [
        "`let current = centroids;` va `let assignments = [];` ni eʼlon qiling.",
        "Siklda: `assignments = points.map((point) => nearestCentroid(point, current));`, soʻng `current = moveCentroids(points, assignments, current);`.",
        "Markazlar oxirgi marta surilgach, nuqtalarning raqamlari eskirgan boʻlishi mumkin — ularni oxirida bitta `map` bilan qayta hisoblang.",
      ],
      starter: `${distanceCode}
${nearestCode}
${moveCode}
function kMeans(points, centroids, iterations) {
  // { centroids, assignments } ni qaytaring
}
`,
      solution: `${distanceCode}
${nearestCode}
${moveCode}
function kMeans(points, centroids, iterations) {
  let current = centroids;

  for (let step = 0; step < iterations; step++) {
    const assignments = points.map((point) => nearestCentroid(point, current));
    current = moveCentroids(points, assignments, current);
  }

  return {
    centroids: current,
    assignments: points.map((point) => nearestCentroid(point, current)),
  };
}
`,
      tests: [
        {
          name: "Nuqtalarning ikki guruhini topadi",
          code: "const points = [[1, 1], [1.5, 2], [1, 0.5], [8, 8], [9, 8.5], [8.5, 9]]; const result = kMeans(points, [[0, 0], [10, 10]], 5); expect(result.assignments).toEqual([0, 0, 0, 1, 1, 1]); expect(result.centroids[0][0]).toBeCloseTo(1.1667, 3); expect(result.centroids[1][1]).toBeCloseTo(8.5, 3);",
        },
        {
          name: "Yomon boshlangʻich markazlar ish davomida tuzaladi",
          code: "const points = [[0, 0], [1, 0], [0, 1], [20, 20], [21, 20], [20, 21]]; const result = kMeans(points, [[0, 0], [1, 1]], 10); expect(new Set(result.assignments.slice(0, 3)).size).toBe(1); expect(new Set(result.assignments.slice(3)).size).toBe(1); expect(result.assignments[0]).not.toBe(result.assignments[3]);",
        },
        {
          name: "Iteratsiyalarsiz markazlar qimirlamaydi",
          code: "const result = kMeans([[1, 1], [9, 9]], [[0, 0], [10, 10]], 0); expect(result.centroids).toEqual([[0, 0], [10, 10]]); expect(result.assignments).toEqual([0, 1]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Klasterlash tasniflashdan nimasi bilan farq qiladi?",
      options: [
        "Klasterlashda tayyor javoblar yoʻq: algoritm oʻxshash obyektlar guruhlarini oʻzi topadi",
        "Klasterlash sonlarni bashorat qiladi",
        "Klasterlashga maʼlumot kerak emas",
        "Bular bir xil narsa",
      ],
      correct: 0,
      explanation:
        "Tasniflash javobli misollardan oʻrganadi (oʻqituvchili oʻqitish), klasterlash esa javobsiz maʼlumotlardagi tuzilmani izlaydi (oʻqituvchisiz oʻqitish).",
    },
    {
      prompt: "k-oʻrtachalar algoritmi har bir qadamda nima qiladi?",
      options: [
        "Nuqtalarni eng yaqin markazlarga biriktiradi, soʻng markazlarni oʻz nuqtalarining oʻrtacha oʻrniga suradi",
        "Nuqtalarni uzunligi boʻyicha saralaydi",
        "Eng uzoqdagi nuqtalarni oʻchiradi",
        "Neyron tarmoqni oʻqitadi",
      ],
      correct: 0,
      explanation:
        "Ikki qadam takrorlanadi: nuqtalarni markazlarga taqsimlash va markazlarni qayta hisoblash. Markazlar asta-sekin guruhlarning oʻrtasiga “choʻkadi”.",
    },
    {
      prompt: "“k-oʻrtachalar”dagi k harfi nimani bildiradi?",
      options: [
        "Topilishi kerak boʻlgan klasterlar sonini — uni odam belgilaydi",
        "Nuqtalar sonini",
        "Oʻqitish tezligini",
        "Maʼlumotlarning oʻlchamlar sonini",
      ],
      correct: 0,
      explanation:
        "Algoritm maʼlumotlarda nechta guruh borligini bilmaydi. k soni oldindan tanlanadi: turli qiymatlar sinab koʻriladi va qaysi birida maʼnoli guruhlar chiqishiga qaraladi.",
    },
    {
      prompt: "Doʻkonga xaridorlarni klasterlash nima uchun kerak boʻlishi mumkin?",
      options: [
        "Xatti-harakati oʻxshash segmentlarni topib, ularga mos aksiyalarni taklif qilish uchun",
        "Ob-havoni bashorat qilish uchun",
        "Matnlarni tarjima qilish uchun",
        "Maʼlumotlarni arxivda saqlash uchun",
      ],
      correct: 0,
      explanation:
        "Klasterlar biz borligini xayolimizga ham keltirmagan guruhlarni koʻrsatadi: “dam olish kunlaridagi oilalar”, “tungi xaridorlar” va hokazo.",
    },
    {
      prompt: "k-oʻrtachalar natijasini nima buzishi mumkin?",
      options: [
        "Har xil masshtabdagi belgilar va omadsiz boshlangʻich markazlar",
        "Haddan tashqari chiroyli maʼlumotlar",
        "Nuqtalarning mavjudligi",
        "Haddan tashqari tez kompyuterlar",
      ],
      correct: 0,
      explanation:
        "Algoritm masofalardan foydalanadi, shuning uchun belgilarni normallashtirish kerak. Natija esa boshlangʻich markazlarga bogʻliq, shu sababli u odatda bir necha marta ishga tushiriladi.",
    },
  ],
};
