import type { Lesson } from "@/content/schema";

export const search: Lesson = {
  id: "backend-search",
  slug: "search",
  title: "Qidiruv: chiziqli va ikkilik",
  summary:
    "Roʻyxatdan qiymatni qanday topish mumkin: birma-bir koʻrib chiqib va ikkiga boʻlib; ikkinchi usul nega beqiyos tezroq.",
  minutes: 50,
  tasks: [
    {
      id: "backend-search-1",
      type: "code",
      language: "javascript",
      title: "Chiziqli qidiruv",
      prompt: `\`linearSearch(items, target)\` funksiyasini yozing: massivni chapdan oʻngga aylanib chiqing va \`target\` ga qatʼiy teng boʻlgan
birinchi elementning **indeksini** qaytaring. Bunday element boʻlmasa, \`-1\` qaytaring.`,
      hints: [
        "Indekslar boʻyicha oddiy sikl: `for (let i = 0; i < items.length; i++)`.",
        "Topdingizmi — darhol `return i`. Sikl hech narsa topmay tugadimi — `return -1`.",
      ],
      starter: "function linearSearch(items, target) {\n  // Kodingiz\n}\n",
      solution: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) return i;
  }

  return -1;
}
`,
      tests: [
        {
          name: "Elementni topadi",
          code: 'expect(linearSearch(["mushuk", "it", "baliq"], "it")).toBe(1);',
        },
        { name: "Birinchi uchrashi", code: "expect(linearSearch([5, 7, 7, 9], 7)).toBe(1);" },
        {
          name: "Bunday element yoʻq — minus bir",
          code: "expect(linearSearch([1, 2, 3], 10)).toBe(-1);",
        },
        { name: "Boʻsh massiv", code: "expect(linearSearch([], 1)).toBe(-1);" },
      ],
    },
    {
      id: "backend-search-2",
      type: "code",
      language: "javascript",
      title: "Ikkilik qidiruv",
      prompt: `\`sorted\` massivi oʻsish tartibida **allaqachon saralangan**. \`binarySearch(sorted, target)\` funksiyasini yozing: u \`target\` ning
indeksini yoki \`-1\` ni qaytaradi. Har bir qadamda oraliqning oʻrtadagi elementiga qarang va izlanayotgan qiymat boʻlishi mumkin boʻlmagan yarmini tashlab yuboring.
Mingta element uchun test massivga koʻpi bilan 50 ta murojaatga ruxsat beradi.`,
      hints: [
        "Oraliq chegaralari: `let low = 0; let high = sorted.length - 1;`. `low <= high` ekan, izlaymiz.",
        "Oʻrta: `const middle = Math.floor((low + high) / 2);`. Agar `sorted[middle] < target` boʻlsa, izlanayotgan qiymat oʻngda: `low = middle + 1`. Katta boʻlsa — chapda: `high = middle - 1`.",
        "Oʻrtadagi element izlanayotganiga teng boʻlsa, `middle` ni qaytaring.",
      ],
      starter: "function binarySearch(sorted, target) {\n  // Kodingiz\n}\n",
      solution: `function binarySearch(sorted, target) {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const value = sorted[middle];
    if (value === target) return middle;
    if (value < target) low = middle + 1;
    else high = middle - 1;
  }

  return -1;
}
`,
      tests: [
        { name: "Oʻrtadan topadi", code: "expect(binarySearch([1, 3, 5, 7, 9], 5)).toBe(2);" },
        {
          name: "Birinchi va oxirgisini topadi",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 1)).toBe(0); expect(binarySearch([1, 3, 5, 7, 9], 9)).toBe(4);",
        },
        {
          name: "Bunday element yoʻq",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 4)).toBe(-1); expect(binarySearch([], 4)).toBe(-1);",
        },
        {
          name: "Butun massivni koʻrib chiqmaydi: mingta elementga oʻnga yaqin qadam",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i * 2); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(binarySearch(watched, 998)).toBe(499); expect(binarySearch(watched, 999)).toBe(-1); expect(reads, 'Murojaatlar juda koʻp: oraliqni ikkiga boʻling').toBeLessThan(100);",
        },
      ],
    },
    {
      id: "backend-search-3",
      type: "code",
      language: "javascript",
      title: "Sonni qayerga qoʻyish kerak",
      prompt: `Koʻpincha qiymatni shunchaki topish emas, u **qaysi joydan** boshlanishini yoki massiv saralanganicha qolishi uchun uni qayerga
qoʻyish kerakligini bilish kerak boʻladi. \`lowerBound(sorted, target)\` funksiyasini yozing: \`target\` dan kichik boʻlmagan
**birinchi** elementning indeksi. Barcha elementlar kichik boʻlsa, massiv uzunligini qaytaring. Algoritm ikkilik qidiruvniki bilan bir xil.`,
      hints: [
        "`low = 0`, `high = sorted.length` dan boshlang (chegara oraliqqa **kirmaydi**) va `low < high` ekan, takrorlang.",
        "Agar `sorted[middle] < target` boʻlsa, javob oʻngroqda: `low = middle + 1`; aks holda oʻrtadagi element javob boʻlishi mumkin: `high = middle`.",
        "Sikl tugaganda `low` — izlangan indeks.",
      ],
      starter: "function lowerBound(sorted, target) {\n  // Kodingiz\n}\n",
      solution: `function lowerBound(sorted, target) {
  let low = 0;
  let high = sorted.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < target) low = middle + 1;
    else high = middle;
  }

  return low;
}
`,
      tests: [
        {
          name: "Takrorlanuvchi qiymatlarning boshi",
          code: "expect(lowerBound([1, 2, 2, 2, 5], 2)).toBe(1);",
        },
        {
          name: "Qiymat yoʻq: qoʻyish uchun joy",
          code: "expect(lowerBound([1, 2, 2, 2, 5], 3)).toBe(4);",
        },
        {
          name: "Hammasidan kichik — boshiga",
          code: "expect(lowerBound([10, 20, 30], 5)).toBe(0);",
        },
        {
          name: "Hammasidan katta — oxiriga",
          code: "expect(lowerBound([10, 20, 30], 99)).toBe(3);",
        },
        { name: "Boʻsh massiv", code: "expect(lowerBound([], 1)).toBe(0);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Chiziqli qidiruvning eng yomon holatdagi murakkabligi qanday?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      explanation:
        "Izlanayotgan qiymat yoʻq boʻlsa yoki oxirida tursa, barcha n ta elementni koʻrib chiqishga toʻgʻri keladi.",
    },
    {
      prompt: "Ikkilik qidiruv uchun nima albatta kerak?",
      options: [
        "Maʼlumotlar saralangan boʻlishi",
        "Maʼlumotlarda takrorlar boʻlmasligi",
        "Maʼlumotlar mingtadan kam boʻlishi",
        "Barcha qiymatlar son boʻlishi",
      ],
      correct: 0,
      explanation:
        "Usul oʻrtadagi elementga qarab qaysi yarmida izlash kerakligini tushunish mumkinligiga asoslangan. Tartibsiz maʼlumotlarda bu ish bermaydi.",
    },
    {
      prompt:
        "Million elementli saralangan roʻyxatda ikkilik qidiruv taxminan nechta qadam talab qiladi?",
      options: ["20 ga yaqin", "1000 ga yaqin", "500 000 ga yaqin", "Million"],
      correct: 0,
      explanation:
        "Har bir qadam yarmini tashlab yuboradi: million → 500 ming → 250 ming… Jami yigirmaga yaqin boʻlish (2²⁰ ≈ million). O(log n) — shuning oʻzi.",
    },
    {
      prompt: "Izlanayotgan qiymat massivda boʻlmasa, ikkilik qidiruv nimani qaytaradi?",
      options: [
        "`-1` ni, bunday funksiyalarda qabul qilinganidek",
        "Tasodifiy indeksni",
        "`0`",
        "U cheksiz siklga tushib qoladi",
      ],
      correct: 0,
      explanation:
        "`-1` qiymati — “topilmadi” degan umumqabul qilingan belgi: haqiqiy indekslar manfiy boʻlmaydi.",
    },
    {
      prompt: "Qachon ikkilik emas, chiziqli qidiruvdan foydalanish foydaliroq?",
      options: [
        "Maʼlumotlar kam boʻlganda yoki saralanmagan boʻlib, siz bir marta izlayotganingizda",
        "Maʼlumotlar milliardlab boʻlganda",
        "Maʼlumotlar saralangan va qidiruv tez-tez takrorlanganda",
        "Hech qachon",
      ],
      correct: 0,
      explanation:
        "Saralash O(n log n) turadi. Bir marta izlash kerak boʻlsa, roʻyxatni shunchaki aylanib chiqish arzonroq. Qidiruv minglab marta takrorlansa, bir marta saralash oʻzini oqlaydi.",
    },
  ],
};
