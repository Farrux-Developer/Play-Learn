import type { Lesson } from "@/content/schema";

export const randomness: Lesson = {
  id: "game-randomness",
  slug: "randomness",
  title: "Tasodif va ehtimolliklar",
  summary: "Kodda zarni qanday tashlash, oʻljani vaznlar boʻyicha tanlash va omadni halol qilish.",
  minutes: 50,
  tasks: [
    {
      id: "game-randomness-1",
      type: "code",
      language: "javascript",
      title: "Zar tashlash",
      prompt: `Kodda omad \`random()\` funksiyasidan olinadi, u 0 dan (0 ham kiradi) 1 gacha (1 kirmaydi) son qaytaradi.
\`rollDie(sides, random)\` funksiyasini yozing: u **1 dan \`sides\` gacha butun son** qaytaradi, har bir qiymatning ehtimoli teng. \`random\` funksiyasi
argument sifatida uzatiladi (oʻyinda — \`Math.random\`, testlarda — soxta funksiya).`,
      hints: [
        "Tasodifiy sonni yoqlar soniga koʻpaytirib, kasr qismini tashlang: `Math.floor(random() * sides)` 0 dan `sides - 1` gacha son beradi.",
        "1 dan `sides` gacha chiqishi uchun bir qoʻshing.",
      ],
      starter: "function rollDie(sides, random) {\n  // 1 dan sides gacha son qaytaring\n}\n",
      solution: `function rollDie(sides, random) {
  return Math.floor(random() * sides) + 1;
}
`,
      tests: [
        {
          name: "Eng kichik tasodifiy son — bir",
          code: "expect(rollDie(6, () => 0)).toBe(1);",
        },
        {
          name: "Deyarli bir — eng katta yoq",
          code: "expect(rollDie(6, () => 0.999)).toBe(6); expect(rollDie(20, () => 0.9999)).toBe(20);",
        },
        { name: "Oraliqning oʻrtasi", code: "expect(rollDie(6, () => 0.5)).toBe(4);" },
        {
          name: "Barcha yoqlar bir xil tez-tez tushadi",
          code: "const counts = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 600; i++) { counts[rollDie(6, () => (i + 0.5) / 600) - 1] += 1; } expect(counts).toEqual([100, 100, 100, 100, 100, 100]);",
        },
      ],
    },
    {
      id: "game-randomness-2",
      type: "code",
      language: "javascript",
      title: "Oʻlja jadvali",
      prompt: `Sandiqdan turli noyoblikdagi buyumlar tushadi: oddiylari tez-tez, noyoblari kamdan-kam. Har bir buyumga **vazn** berilgan.
\`weightedPick(items, random)\` funksiyasini yozing: \`items\` — \`{ name, weight }\` massivi, funksiya tanlangan buyumning \`name\` ini qaytaradi.
Buyumning imkoniyati — uning vaznini barcha vaznlar yigʻindisiga boʻlgani. Algoritm: vaznlar yigʻindisini toping, uni \`random()\` ga koʻpaytiring, soʻng buyumlar boʻylab
vaznni jamlab boring va jamlangan vazni shu sondan **katta** boʻlgan birinchi buyumni qaytaring.`,
      hints: [
        "Umumiy vazn: `items.reduce((sum, item) => sum + item.weight, 0)`.",
        "Tashlash: `const roll = random() * total;`. Soʻng `let passed = 0;` va har bir buyum uchun `passed += item.weight; if (roll < passed) return item.name;`.",
      ],
      starter: "function weightedPick(items, random) {\n  // Buyum nomini qaytaring\n}\n",
      solution: `function weightedPick(items, random) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const roll = random() * total;

  let passed = 0;
  for (const item of items) {
    passed += item.weight;
    if (roll < passed) return item.name;
  }

  return items[items.length - 1].name;
}
`,
      tests: [
        {
          name: "Buyumlar orasidagi chegaralar",
          code: 'const loot = [{ name: "oddiy", weight: 70 }, { name: "noyob", weight: 25 }, { name: "epik", weight: 5 }]; expect(weightedPick(loot, () => 0)).toBe("oddiy"); expect(weightedPick(loot, () => 0.69)).toBe("oddiy"); expect(weightedPick(loot, () => 0.7)).toBe("noyob"); expect(weightedPick(loot, () => 0.94)).toBe("noyob"); expect(weightedPick(loot, () => 0.95)).toBe("epik"); expect(weightedPick(loot, () => 0.999)).toBe("epik");',
        },
        {
          name: "Chastotalar vaznlarga mos keladi",
          code: 'const loot = [{ name: "a", weight: 3 }, { name: "b", weight: 1 }]; const counts = { a: 0, b: 0 }; for (let i = 0; i < 400; i++) { counts[weightedPick(loot, () => (i + 0.5) / 400)] += 1; } expect(counts).toEqual({ a: 300, b: 100 });',
        },
        {
          name: "Vazn butun boʻlishi yoki yigʻindisi 100 chiqishi shart emas",
          code: 'expect(weightedPick([{ name: "x", weight: 0.5 }, { name: "y", weight: 0.5 }], () => 0.6)).toBe("y");',
        },
      ],
    },
    {
      id: "game-randomness-3",
      type: "code",
      language: "javascript",
      title: "Omadsizlikdan himoya",
      prompt: `Oʻyinchini uzoq davom etgan omadsizlikdek hech narsa gʻazablantirmaydi: ketma-ket yuz urinish — va hech narsa. Shuning uchun dizaynerlar “omadsizlikdan himoya” qoʻshadi:
maʼlum sondagi muvaffaqiyatsizlikdan soʻng imkoniyat oʻsa boshlaydi. \`dropChance(failures, baseChance, pityStart, step)\` funksiyasini yozing — ketma-ket
\`failures\` ta muvaffaqiyatsizlikdan keyingi muvaffaqiyat imkoniyati:
- \`failures < pityStart\` boʻlguncha imkoniyat \`baseChance\` ga teng;
- \`pityStart\` dan boshlab imkoniyat har bir keyingi muvaffaqiyatsizlikda \`step\` ga oʻsadi: \`baseChance + (failures − pityStart + 1) × step\`;
- lekin 1 dan (yaʼni 100% dan) oshmaydi.`,
      hints: [
        "Avval `if (failures < pityStart) return baseChance;` ni tekshiring.",
        "Aks holda `(failures - pityStart + 1) * step` qoʻshimchasini hisoblang va natijani `Math.min(1, …)` bilan cheklang.",
      ],
      starter:
        "function dropChance(failures, baseChance, pityStart, step) {\n  // 0 dan 1 gacha imkoniyatni qaytaring\n}\n",
      solution: `function dropChance(failures, baseChance, pityStart, step) {
  if (failures < pityStart) return baseChance;

  return Math.min(1, baseChance + (failures - pityStart + 1) * step);
}
`,
      tests: [
        {
          name: "Chegaragacha imkoniyat odatdagidek",
          code: "expect(dropChance(0, 0.02, 50, 0.05)).toBeCloseTo(0.02, 10); expect(dropChance(49, 0.02, 50, 0.05)).toBeCloseTo(0.02, 10);",
        },
        {
          name: "Chegaradan boshlab imkoniyat oʻsa boshlaydi",
          code: "expect(dropChance(50, 0.02, 50, 0.05)).toBeCloseTo(0.07, 10); expect(dropChance(51, 0.02, 50, 0.05)).toBeCloseTo(0.12, 10); expect(dropChance(59, 0.02, 50, 0.05)).toBeCloseTo(0.52, 10);",
        },
        {
          name: "Imkoniyat 100% dan oshmaydi",
          code: "expect(dropChance(69, 0.02, 50, 0.05)).toBe(1); expect(dropChance(500, 0.02, 50, 0.05)).toBe(1);",
        },
      ],
    },
    {
      id: "game-randomness-4",
      type: "code",
      language: "javascript",
      title: "Takrorlanadigan tasodif",
      prompt: `Baʼzan takrorlash mumkin boʻlgan “tasodif” kerak: kundalik topshiriq barcha oʻyinchilarda bir xil, oʻyin yozuvi qayta ijro etiladi, xatoni
topish oson. Buning uchun **urugʻli generatorlar** (*seed*) bor: bir xil urugʻ-son boʻyicha ular bir xil ketma-ketlikni beradi.
\`createRng(seed)\` — chiziqli kongruent generatorni yozing: u \`state = seed\` holatini saqlaydi; har bir chaqiruvda
\`state = (state * 1664525 + 1013904223) % 4294967296\` ni hisoblaydi va \`state / 4294967296\` ni (0 dan 1 gacha son) qaytaradi.
U argumentsiz funksiya qaytaradi.`,
      hints: [
        "Holat `createRng` ichidagi oʻzgaruvchida saqlanadi, qaytariladigan funksiya esa uni yangilaydi (yopilma).",
        "Bu yerdagi sonlar `number` da aniq hisoblash uchun yetarlicha kichik: `state * 1664525` koʻpaytmasi `2⁵³` dan oshmaydi.",
      ],
      starter: "function createRng(seed) {\n  // Generator funksiyani qaytaring\n}\n",
      solution: `function createRng(seed) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
}
`,
      tests: [
        {
          name: "Birinchi son formulaga mos keladi",
          code: "const random = createRng(1); expect(random()).toBe(((1 * 1664525 + 1013904223) % 4294967296) / 4294967296);",
        },
        {
          name: "Bir xil urugʻ — bir xil ketma-ketlik",
          code: "const a = createRng(42); const b = createRng(42); const first = [a(), a(), a(), a()]; const second = [b(), b(), b(), b()]; expect(first).toEqual(second);",
        },
        {
          name: "Turli urugʻlar — turli ketma-ketliklar",
          code: "expect(createRng(1)()).not.toBe(createRng(2)());",
        },
        {
          name: "Sonlar 0 dan 1 gacha oraliqda yotadi va ketma-ket takrorlanmaydi",
          code: "const random = createRng(7); let previous = -1; for (let i = 0; i < 1000; i++) { const value = random(); expect(value >= 0 && value < 1).toBe(true); expect(value).not.toBe(previous); previous = value; }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "`Math.random()` dan 1 dan 6 gacha tasodifiy butun sonni qanday olish mumkin?",
      options: [
        "`Math.floor(Math.random() * 6) + 1`",
        "`Math.random() * 6`",
        "`Math.round(Math.random() + 6)`",
        "`Math.floor(Math.random() * 7)`",
      ],
      correct: 0,
      explanation:
        "`Math.random() * 6` 0 dan deyarli 6 gacha son beradi, `Math.floor` kasr qismini tashlaydi (0…5), `+ 1` esa oraliqni 1…6 ga suradi.",
    },
    {
      prompt:
        "Oʻyinchi zarni ketma-ket besh marta tashladi va har safar 6 tushdi. Oltinchi safar olti tushish imkoniyati qanday?",
      options: [
        "Har doimgidek: 1/6, zarning xotirasi yoʻq",
        "Kamroq: “sonni almashtirish vaqti keldi”",
        "Koʻproq: “oltilar ketma-ket kelyapti”",
        "Nol",
      ],
      correct: 0,
      explanation:
        "Mustaqil hodisalar oʻtmishni eslamaydi. “Endi aniq boshqasi tushadi” degan fikr — qimorboz xatosi; koʻpchilik unga ishonadi, shuning uchun dizaynerlar bunday idrokni hisobga oladi.",
    },
    {
      prompt: "“Omadsizlikdan himoya” (pity timer) nima?",
      options: [
        "Uzoq omadsizlik oʻyinchini xafa qilmasligi uchun ketma-ket muvaffaqiyatsizliklardan soʻng mukofot imkoniyatini oshiradigan mexanika",
        "Xaridni bekor qilish tugmasi",
        "Oʻyinni toʻxtatadigan taymer",
        "Oʻyinning tezlashtirilgan rejimi",
      ],
      correct: 0,
      explanation:
        "Tasodif “oʻrtacha olganda” halol, lekin alohida odamga ketma-ket muvaffaqiyatsizliklar adolatsiz tuyuladi. Himoya mukofotni maʼlum urinishdan kechikmay berishni kafolatlaydi.",
    },
    {
      prompt: "“Urugʻli” (seed) tasodifiy sonlar generatori nima uchun kerak?",
      options: [
        "Takrorlanadigan “tasodifiy” ketma-ketlik olish uchun: kundalik topshiriqlar, yozuvlar va xatolarni izlash uchun",
        "Sonlar yanada tasodifiy boʻlishi uchun",
        "Oʻyinni tezlashtirish uchun",
        "Parollarni saqlash uchun",
      ],
      correct: 0,
      explanation:
        "Kompyuter chinakam tasodifiy boʻla olmaydi: u formula boʻyicha hisoblaydi. Bu kamchilik emas, balki boshlangʻich sonni bilgan holda oʻyinni takrorlash imkoniyati.",
    },
    {
      prompt:
        "Oʻyinda tasodifiy oʻljali pullik “qutilar” boʻlsa, nima halol amaliyot hisoblanadi?",
      options: [
        "Tushish imkoniyatlarini ochiq koʻrsatish va oʻyinchiga, ayniqsa bolalarga bosim oʻtkazmaslik",
        "Koʻproq sotib olishlari uchun imkoniyatlarni yashirish",
        "Imkoniyatlarni oʻyinchiga sezdirmay oʻzgartirish",
        "Yutqazgandan soʻng darhol xarid taklif qilish",
      ],
      correct: 0,
      explanation:
        "Pullik tasodifiy mukofotlar qimor oʻyinlariga yaqin. Koʻp mamlakatlarda yashirin imkoniyatlar yoki voyaga yetmaganlarga bosim uchun allaqachon cheklovlar joriy etilmoqda; axloqli dizayner qonundan bir qadam oldinda yuradi.",
    },
  ],
};
