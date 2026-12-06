import type { Lesson } from "@/content/schema";

export const dataFeatures: Lesson = {
  id: "ai-data-features",
  slug: "data-features",
  title: "Maʼlumotlar va belgilar",
  summary:
    "Maʼlumotlar toʻplami nimalardan iborat, sonlar qanday tartibga keltiriladi va model qanday halol tekshiriladi.",
  minutes: 45,
  tasks: [
    {
      id: "ai-data-features-1",
      type: "code",
      language: "javascript",
      title: "Oʻrtacha qiymat va mediana",
      prompt: `Sonlar massivi uchun ikkita funksiya yozing:
- \`mean(values)\` — oʻrta arifmetik qiymat;
- \`median(values)\` — mediana: saralangan massivning oʻrtadagi elementi (elementlar soni juft boʻlsa — ikkita oʻrtadagi elementning oʻrtachasi).

Dastlabki massivni oʻzgartirib boʻlmaydi.`,
      hints: [
        "Oʻrtacha qiymat: yigʻindining songa boʻlinmasi. Yigʻindini `reduce` orqali topish qulay.",
        "Nusxani saralash: `[...values].sort((a, b) => a - b)`. Taqqoslash funksiyasi berilmasa, `sort` qiymatlarni satr sifatida saralaydi.",
      ],
      starter:
        "function mean(values) {\n  // Kodingiz\n}\n\nfunction median(values) {\n  // Kodingiz\n}\n",
      solution: `function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
`,
      tests: [
        { name: "Oʻrtacha qiymat", code: "expect(mean([2, 4, 9])).toBe(5);" },
        { name: "Toq sondagi elementlar medianasi", code: "expect(median([9, 1, 5])).toBe(5);" },
        {
          name: "Juft sondagi elementlar medianasi",
          code: "expect(median([8, 1, 4, 2])).toBe(3);",
        },
        {
          name: "Mediana keskin farq qiluvchi qiymatdan zarar koʻrmaydi, oʻrtacha qiymat esa zarar koʻradi",
          code: "const salaries = [40, 45, 50, 55, 1000]; expect(median(salaries)).toBe(50); expect(mean(salaries)).toBe(238);",
        },
        {
          name: "Dastlabki massiv oʻzgarmagan",
          code: "const data = [3, 1, 2]; median(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "ai-data-features-2",
      type: "code",
      language: "javascript",
      title: "Yagona masshtabga keltirish",
      prompt: `Masshtabi har xil belgilar (santimetrdagi boʻy va tonnadagi vazn) modellarga xalaqit beradi.
\`minMaxScale(values)\` funksiyasini yozing: u sonlarni \`(x − min) / (max − min)\` formulasi boʻyicha
0 dan 1 gacha boʻlgan oraliqqa keltiradi. Barcha sonlar bir xil boʻlsa (nolga boʻlib boʻlmaydi), nollarni qaytaring.`,
      hints: [
        "Chegaralarni toping: `Math.min(...values)` va `Math.max(...values)`.",
        "Avval `max === min` holatini tekshiring va nollardan iborat massivni qaytaring: `values.map(() => 0)`.",
      ],
      starter: "function minMaxScale(values) {\n  // Kodingiz\n}\n",
      solution: `function minMaxScale(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 0);

  return values.map((value) => (value - min) / (max - min));
}
`,
      tests: [
        {
          name: "10, 20, 30 sonlari 0, 0.5, 1 ga aylanadi",
          code: "expect(minMaxScale([10, 20, 30])).toEqual([0, 0.5, 1]);",
        },
        {
          name: "Tartib saqlanadi",
          code: "expect(minMaxScale([5, 1, 3])).toEqual([1, 0, 0.5]);",
        },
        {
          name: "Bir xil sonlar nollarni beradi",
          code: "expect(minMaxScale([7, 7, 7])).toEqual([0, 0, 0]);",
        },
      ],
    },
    {
      id: "ai-data-features-3",
      type: "code",
      language: "javascript",
      title: "Oʻquv va tekshiruv qismlari",
      prompt: `Modelni u oʻrgangan misollarning oʻzida tekshirib boʻlmaydi: bu oldindan maʼlum biletlar boʻyicha
imtihon olishga oʻxshaydi. \`trainTestSplit(items, testShare)\` funksiyasini yozing: u
\`{ train, test }\` obyektini qaytaradi. \`test\` ga **oxirgi** elementlarning \`testShare\` ulushi (pastga yaxlitlangan) tushadi,
qolganlari — \`train\` ga. Tartib saqlanadi. (Amalda massiv avval aralashtiriladi.)`,
      hints: [
        "Tekshiruv qismining oʻlchami: `Math.floor(items.length * testShare)`.",
        "Massivni ikki qismga `slice` ajrata oladi: `items.slice(0, boundary)` va `items.slice(boundary)`.",
      ],
      starter: "function trainTestSplit(items, testShare) {\n  // Kodingiz\n}\n",
      solution: `function trainTestSplit(items, testShare) {
  const testSize = Math.floor(items.length * testShare);
  const boundary = items.length - testSize;

  return { train: items.slice(0, boundary), test: items.slice(boundary) };
}
`,
      tests: [
        {
          name: "Oʻnta misol, yigirma foizi tekshiruvga",
          code: "const { train, test } = trainTestSplit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.2); expect(train).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); expect(test).toEqual([9, 10]);",
        },
        {
          name: "Qismlar kesishmaydi va birgalikda barcha misollarni beradi",
          code: "const items = [1, 2, 3, 4, 5, 6, 7]; const { train, test } = trainTestSplit(items, 0.3); expect([...train, ...test]).toEqual(items);",
        },
        {
          name: "Ulush nol boʻlsa — hammasi oʻqitishga ketadi",
          code: "const { train, test } = trainTestSplit([1, 2, 3], 0); expect(train).toEqual([1, 2, 3]); expect(test).toEqual([]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Maʼlumotlar toʻplamida belgilar (features) deb nimaga aytiladi?",
      options: [
        "Model bashorat qilishda tayanadigan obyekt xususiyatlariga: maydon, yosh, havolalar soni",
        "Misollarning toʻgʻri javoblariga",
        "Modellarning nomlariga",
        "Maʼlumotlardagi xatolarga",
      ],
      correct: 0,
      explanation:
        "Belgilar — modelning kirish maʼlumotlari, toʻgʻri javob esa yorliq (*label*) yoki maqsad oʻzgaruvchisi deb ataladi.",
    },
    {
      prompt: "Maʼlumotlar nima uchun oʻquv va tekshiruv qismlariga boʻlinadi?",
      options: [
        "Oʻqitishni ikki barobar tezlashtirish uchun",
        "Modelni u koʻrmagan misollarda halol tekshirish uchun",
        "Takrorlanadigan misollarni oʻchirish uchun",
        "Bu maʼnosiz rasmiyatchilik",
      ],
      correct: 1,
      explanation:
        "Model oʻquv misollarida tekshirilsa, u ularni shunchaki “yodlab olishi” mumkin. Yangi maʼlumotlardagi tekshiruv uning hayotda oʻzini qanday tutishini koʻrsatadi.",
    },
    {
      prompt:
        "“Shahar” belgisini (Toshkent, Buxoro, Xiva) sonli modelda ishlatish uchun qaysi usul kerak?",
      options: [
        "Shaharlarni 1, 2, 3 raqamlari bilan almashtirib, Xivani Toshkentdan “katta” deb hisoblash",
        "Har bir shahar uchun 0/1 ustunini ochish: “shu shaharmi yoki yoʻq” (one-hot kodlash)",
        "Belgini butunlay oʻchirib tashlash",
        "Shaharni matn koʻrinishida yozib, modelga oʻz holicha berish",
      ],
      correct: 1,
      explanation:
        "Raqamlar aslida yoʻq tartibni oʻylab chiqaradi. One-hot ustunlari toifani halol tasvirlaydi: Buxoro — bu `[0, 1, 0]`.",
    },
    {
      prompt:
        "[40, 45, 50, 55, 1000] maoshlarida qaysi koʻrsatkich “odatiy” maoshni yaxshiroq tasvirlaydi?",
      options: ["Oʻrtacha qiymat: 238", "Mediana: 50", "Eng kattasi: 1000", "Yigʻindi: 1190"],
      correct: 1,
      explanation:
        "Bitta keskin farq qiluvchi qiymat oʻrtachani kuchli yuqoriga tortadi, mediana esa barqaror qoladi.",
    },
    {
      prompt: "Belgilar min-max usulida masshtablanganda nima sodir boʻladi?",
      options: [
        "Barcha qiymatlar nolga aylanadi",
        "Sonlar chiziqli ravishda 0 dan 1 gacha boʻlgan oraliqqa koʻchiriladi",
        "Maʼlumotlardan eng katta qiymatlar oʻchiriladi",
        "Sonlar butungacha yaxlitlanadi",
      ],
      correct: 1,
      explanation:
        "Eng kichik qiymat 0 ga, eng kattasi 1 ga aylanadi, qolganlari ular orasida joylashadi. Shu tariqa masshtabi har xil belgilarni taqqoslash mumkin boʻladi.",
    },
  ],
};
