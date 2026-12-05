import type { Lesson } from "@/content/schema";

const nextWordCode = `function nextWord(bigrams, word, random) {
  const options = bigrams[word];
  if (!options || options.length === 0) return undefined;

  return options[Math.floor(random() * options.length)];
}
`;

const bigramsData = `const bigrams = {
  "salom": ["aziz", "aziz", "aziz"],
  "aziz": ["doʻst", "mehmon", "ustoz"],
  "doʻst": ["salom"],
  "mehmon": ["salom"],
};
`;

export const textGeneration: Lesson = {
  id: "ai-text-generation",
  slug: "text-generation",
  title: "Loyiha: matn generatori va katta modellarning tuzilishi",
  summary:
    "Dasturga iborani davom ettirishni oʻrgatamiz, yoʻl-yoʻlakay ChatGPT kabi tizimlar qanday ishlashini bilib olamiz.",
  minutes: 55,
  tasks: [
    {
      id: "ai-text-generation-1",
      type: "code",
      language: "javascript",
      title: "Kim kimdan keyin keladi",
      prompt: `Eng oddiy til modeli matnda **har bir soʻzdan keyin** qaysi soʻzlar kelishini eslab qoladi.
\`buildBigrams(words)\` funksiyasini yozing: u soʻzlar massivi boʻyicha obyekt qaytaradi; unda kalit — soʻz, qiymat esa — bevosita
undan keyin kelgan soʻzlar massivi (paydo boʻlish tartibida, **takrorlari bilan**). Matnda oʻzidan keyin hech narsa kelmagan soʻz uchun
kalit boʻlmaydi.`,
      hints: [
        "Indekslarni 0 dan `words.length - 2` gacha aylanib chiqing va `words[i]`, `words[i + 1]` juftligi uchun keyingi soʻzni roʻyxatga qoʻshing.",
        "Roʻyxat hali yoʻq boʻlsa, uni yarating: `bigrams[word] = bigrams[word] ?? [];`.",
      ],
      starter: "function buildBigrams(words) {\n  // Kodingiz\n}\n",
      solution: `function buildBigrams(words) {
  const bigrams = {};
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    bigrams[word] = bigrams[word] ?? [];
    bigrams[word].push(words[i + 1]);
  }

  return bigrams;
}
`,
      tests: [
        {
          name: "Soʻzlar va ularning davomlari",
          code: 'expect(buildBigrams(["a", "b", "a", "c"])).toEqual({ "a": ["b", "c"], "b": ["a"] });',
        },
        {
          name: "Takrorlar saqlanadi: davom tez-tez uchrashi shundan koʻrinadi",
          code: 'expect(buildBigrams(["salom", "aziz", "doʻst", "salom", "aziz", "mehmon"])).toEqual({ "salom": ["aziz", "aziz"], "aziz": ["doʻst", "mehmon"], "doʻst": ["salom"] });',
        },
        {
          name: "Bitta soʻz — juftliklar yoʻq",
          code: 'expect(buildBigrams(["bir"])).toEqual({});',
        },
        { name: "Boʻsh matn — juftliklar yoʻq", code: "expect(buildBigrams([])).toEqual({});" },
      ],
    },
    {
      id: "ai-text-generation-2",
      type: "code",
      language: "javascript",
      title: "Keyingi soʻzni tanlaymiz",
      prompt: `\`nextWord(bigrams, word, random)\` funksiyasini yozing: u \`word\` uchun davomlar roʻyxatidan tasodifiy soʻzni tanlaydi.
\`random\` — argumentsiz funksiya, u \`Math.random\` kabi 0 dan (0 ham kiradi) 1 gacha (1 kirmaydi) boʻlgan son qaytaradi.
Roʻyxatdagi oʻrinni \`Math.floor(random() · roʻyxat uzunligi)\` koʻrinishida oling. Soʻzning davomlari boʻlmasa, \`undefined\` qaytaring.`,
      hints: [
        "Avval roʻyxatni oling: `const options = bigrams[word];` va u borligini hamda boʻsh emasligini tekshiring.",
        "Indeks: `Math.floor(random() * options.length)`.",
      ],
      starter: "function nextWord(bigrams, word, random) {\n  // Kodingiz\n}\n",
      solution: nextWordCode,
      tests: [
        {
          name: "random = 0 birinchi davomni beradi",
          code: 'expect(nextWord({ "a": ["b", "c", "d"] }, "a", () => 0)).toBe("b");',
        },
        {
          name: "1 ga yaqin random oxirgisini beradi",
          code: 'expect(nextWord({ "a": ["b", "c", "d"] }, "a", () => 0.99)).toBe("d");',
        },
        {
          name: "Oraliqning oʻrtasi — oʻrtadagi davom",
          code: 'expect(nextWord({ "a": ["b", "c", "d"] }, "a", () => 0.5)).toBe("c");',
        },
        {
          name: "Davomlar yoʻq — undefined",
          code: 'expect(nextWord({ "a": ["b"] }, "z", () => 0)).toBeUndefined();',
        },
      ],
    },
    {
      id: "ai-text-generation-3",
      type: "code",
      language: "javascript",
      title: "Matn yozamiz",
      prompt: `\`nextWord\` funksiyasi va \`bigrams\` jadvali (salomlashuvlar haqidagi matndan) tayyor. \`generate(bigrams, start, length, random)\`
funksiyasini yozing: \`start\` soʻzidan boshlang va har birini oldingisiga qarab tanlagan holda soʻzlar qoʻshib boring —
ular \`length\` ta boʻlguncha yoki davomlar tugaguncha. Soʻzlarni boʻshliq bilan ajratilgan bitta satr qilib qaytaring.`,
      hints: [
        "`const result = [start];` va `let current = start;` ni eʼlon qiling.",
        "Siklda `const next = nextWord(bigrams, current, random);` ni oling. `next === undefined` boʻlsa, `break` buyrugʻi bilan sikldan chiqing.",
        'Oxirida yigʻing: `result.join(" ")`.',
      ],
      starter: `${nextWordCode}
${bigramsData}
function generate(bigrams, start, length, random) {
  // Satrni qaytaring
}
`,
      solution: `${nextWordCode}
${bigramsData}
function generate(bigrams, start, length, random) {
  const result = [start];
  let current = start;

  while (result.length < length) {
    const next = nextWord(bigrams, current, random);
    if (next === undefined) break;
    result.push(next);
    current = next;
  }

  return result.join(" ");
}
`,
      tests: [
        {
          name: "Har doim birinchi variant",
          code: 'expect(generate(bigrams, "salom", 5, () => 0)).toBe("salom aziz doʻst salom aziz");',
        },
        {
          name: "Boshqa tanlov — boshqa matn",
          code: 'expect(generate(bigrams, "salom", 3, () => 0.99)).toBe("salom aziz ustoz");',
        },
        {
          name: "Davomlar boʻlmasa, toʻxtaydi",
          code: 'expect(generate(bigrams, "salom", 10, () => 0.99)).toBe("salom aziz ustoz");',
        },
        {
          name: "Uzunlik bir — faqat boshlanish",
          code: 'expect(generate(bigrams, "mehmon", 1, () => 0)).toBe("mehmon");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Til modeli nima qiladi?",
      options: [
        "Berilgan matndan keyin qaysi soʻz (yoki token) kelishi ehtimoli eng yuqori ekanini baholaydi",
        "Soʻzlarni rasmlarga aylantiradi",
        "Imloni tekshiradi",
        "Gaplar maʼlumotlar bazasini saqlaydi",
      ],
      correct: 0,
      explanation:
        "Katta modellarning butun “sehri” — keyingi tokenni bashorat qilish. Javob bittadan boʻlakcha bilan quriladi: bashorat qilindi, matnga qoʻshildi, yana bashorat qilindi.",
    },
    {
      prompt:
        "Katta til modeli (LLM) bizning soʻz juftliklari jadvalimizdan tubdan nimasi bilan farq qiladi?",
      options: [
        "U oldingi butun matnni hisobga oladi va milliardlab parametrli ulkan neyron tarmoqdan foydalanadi",
        "U faqat bitta soʻzni eslab qoladi",
        "Unda matematika yoʻq",
        "U javobni shunchaki internetdan qidiradi",
      ],
      correct: 0,
      explanation:
        "Juftliklar jadvali faqat bitta oldingi soʻzga qaraydi va qolgan hammasini unutadi. Zamonaviy modellar (transformerlar) diqqat mexanizmi orqali minglab oldingi tokenlarni hisobga oladi.",
    },
    {
      prompt: "Token deganda nima tushuniladi?",
      options: [
        "Model ishlaydigan matn boʻlakchasi — soʻz yoki uning bir qismi",
        "Tizimga kirish uchun parol",
        "Bitta Unicode belgisi",
        "Bitta gap",
      ],
      correct: 0,
      explanation:
        "Modellar matnni tokenlarga boʻladi: tez-tez uchraydigan soʻzlar — bitta token, kam uchraydiganlari — bir nechta. Tokenlar soni soʻrovning narxini ham, modelning “xotirasi” uzunligini ham belgilaydi.",
    },
    {
      prompt: "Matn generatsiyasida “harorat” nimani bildiradi?",
      options: [
        "Keyingi soʻzni tanlashdagi tasodifiylik darajasini: past boʻlsa — oldindan bilsa boʻladigan, yuqori boʻlsa — xilma-xilroq va xavfliroq",
        "Ish paytida protsessorning qizishini",
        "Generatsiya tezligini",
        "Modelning hajmini",
      ],
      correct: 0,
      explanation:
        "Harorat nol boʻlganda doim ehtimoli eng yuqori soʻz olinadi va javoblar bir xil chiqadi. Harorat qancha yuqori boʻlsa, ehtimoli kamroq soʻzlar shuncha tez-tez tanlanadi va matn ijodiyroq boʻladi, lekin osonroq xato qiladi.",
    },
    {
      prompt:
        "Nega katta til modellari baʼzan “gallyutsinatsiya qiladi”, yaʼni notoʻgʻri narsani ishonch bilan aytadi?",
      options: [
        "Ular faktlarni tekshirmaydi, balki matnning haqiqatga oʻxshash davomini tanlaydi",
        "Ular ataylab aldaydi",
        "Ularning xotirasi bitta ibora uchun ham yetmaydi",
        "Ular matematikadan foydalanmaydi",
      ],
      correct: 0,
      explanation:
        "Modelning maqsadi — matnni odamlar odatda yozadigan tarzda davom ettirish. Bu haqiqatni aytish bilan bir xil narsa emas. Muhim faktlarni doim ishonchli manbalardan tekshirish kerak.",
    },
  ],
};
