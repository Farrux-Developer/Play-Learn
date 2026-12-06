import type { Lesson } from "@/content/schema";

const cosine = `function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  if (normA === 0 || normB === 0) return 0;

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
`;

export const recommendations: Lesson = {
  id: "ai-recommendations",
  slug: "recommendations",
  title: "Loyiha: tavsiyalar",
  summary: "Xizmatlar sizga nima yoqishini qanday topadi: didlar oʻxshashligi va kosinus oʻlchovi.",
  minutes: 55,
  tasks: [
    {
      id: "ai-recommendations-1",
      type: "code",
      language: "javascript",
      title: "Yoʻnalishlar oʻxshashligi",
      prompt: `Odamning didini baholar roʻyxati — **vektor** bilan yozish mumkin. Ikki odamni solishtirish uchun ularning vektorlari
orasidagi burchakka qaraladi: “yoʻnalishlar” mos kelsa, didlar oʻxshash. Bu oʻlchov **kosinus oʻxshashligi** deb ataladi:

\`skalyar koʻpaytma / (a uzunligi · b uzunligi)\`.

Vektorning uzunligi — sonlari kvadratlari yigʻindisining ildizi. Natija −1 dan (qarama-qarshi didlar) 1 gacha (mos keladi). Vektorlardan
birining uzunligi nol boʻlsa, 0 qaytaring. \`cosineSimilarity(a, b)\` funksiyasini yozing.`,
      hints: [
        "Siklning bitta oʻtishida uchta yigʻindini toʻplang: `dot`, `normA` va `normB`.",
        "Oxirida: `dot / (Math.sqrt(normA) * Math.sqrt(normB))`, lekin avval nol uzunliklarni tekshiring.",
      ],
      starter: "function cosineSimilarity(a, b) {\n  // Kodingiz\n}\n",
      solution: cosine,
      tests: [
        {
          name: "Mos yoʻnalishlar — 1",
          code: "expect(cosineSimilarity([1, 2], [2, 4])).toBeCloseTo(1, 10);",
        },
        {
          name: "Perpendikulyar vektorlar — 0",
          code: "expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 10);",
        },
        {
          name: "Qarama-qarshi yoʻnalishlar — −1",
          code: "expect(cosineSimilarity([1, 2, 3], [-1, -2, -3])).toBeCloseTo(-1, 10);",
        },
        {
          name: "Nol vektor — 0, NaN siz",
          code: "expect(cosineSimilarity([0, 0], [3, 4])).toBe(0);",
        },
      ],
    },
    {
      id: "ai-recommendations-2",
      type: "code",
      language: "javascript",
      title: "Eng oʻxshashi",
      prompt: `\`cosineSimilarity\` funksiyasi tayyor. \`mostSimilar(target, candidates)\` funksiyasini yozing: \`target\` — vektor,
\`candidates\` — “ism → vektor” obyekti. Vektori \`target\` ga eng oʻxshash boʻlgan nomzodning **ismini** qaytaring.`,
      hints: [
        "“Ism — vektor” juftliklarini shunday aylanib chiqish mumkin: `for (const [name, vector] of Object.entries(candidates))`.",
        "Eng yaxshi natijani kuzatib boring: `let bestName`, `let bestScore = -Infinity`.",
      ],
      starter: `${cosine}
function mostSimilar(target, candidates) {
  // Eng oʻxshash nomzodning ismini qaytaring
}
`,
      solution: `${cosine}
function mostSimilar(target, candidates) {
  let bestName;
  let bestScore = -Infinity;
  for (const [name, vector] of Object.entries(candidates)) {
    const score = cosineSimilarity(target, vector);
    if (score > bestScore) {
      bestScore = score;
      bestName = name;
    }
  }

  return bestName;
}
`,
      tests: [
        {
          name: "Berilgan didga yaqin didni topadi",
          code: 'expect(mostSimilar([5, 1, 0], { Lola: [4, 2, 0], Bobur: [0, 1, 5], Malika: [1, 5, 1] })).toBe("Lola");',
        },
        {
          name: "Vektorning uzunligi emas, yoʻnalishi muhim",
          code: 'expect(mostSimilar([1, 1], { kichik: [1, 1.1], katta: [100, 100] })).toBe("katta");',
        },
      ],
    },
    {
      id: "ai-recommendations-3",
      type: "code",
      language: "javascript",
      title: "Film tavsiya qilamiz",
      prompt: `Tavsiya tizimini yigʻamiz. Baholar shunday saqlanadi: \`{ ism: { film: 1 dan 5 gacha baho } }\`,
koʻrilmagan film esa shunchaki yoʻq boʻladi. \`cosineSimilarity\` funksiyasi yozilgan. \`recommend(ratings, user, limit)\`
funksiyasini yozib tugating:
1. barcha filmlarning umumiy roʻyxatini (takrorlarsiz) va har bir odam uchun shu roʻyxat boʻyicha baholar vektorini tuzing
(baho yoʻq boʻlsa — 0);
2. \`user\` ga eng oʻxshash **boshqa** odamni toping;
3. \`user\` hali baholamagan, bu “egizak” esa 4 va undan yuqori baho qoʻygan filmlardan koʻpi bilan \`limit\` tasini qaytaring —
egizakning bahosi kamayishi tartibida (baholar teng boʻlsa — alifbo tartibida).`,
      hints: [
        "Filmlar roʻyxati: `[...new Set(Object.values(ratings).flatMap((film) => Object.keys(film)))]`.",
        "Odamning vektori: `films.map((title) => ratings[name][title] ?? 0)`.",
        "Saralab olish va tartiblash: `filter`, soʻng `sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title))`.",
      ],
      starter: `${cosine}
function recommend(ratings, user, limit) {
  // Nomlar massivini qaytaring
}
`,
      solution: `${cosine}
function recommend(ratings, user, limit) {
  const films = [...new Set(Object.values(ratings).flatMap((own) => Object.keys(own)))];
  const vectorOf = (name) => films.map((title) => ratings[name][title] ?? 0);
  const mine = vectorOf(user);

  let twin;
  let bestScore = -Infinity;
  for (const name of Object.keys(ratings)) {
    if (name === user) continue;
    const score = cosineSimilarity(mine, vectorOf(name));
    if (score > bestScore) {
      bestScore = score;
      twin = name;
    }
  }
  if (twin === undefined) return [];

  return Object.entries(ratings[twin])
    .filter(([title, rating]) => rating >= 4 && ratings[user][title] === undefined)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([title]) => title);
}
`,
      tests: [
        {
          name: "Egizakka yoqqan narsani tavsiya qiladi",
          code: 'const ratings = { Lola: { "Yulduzlar yoʻli": 5, "Sokin uy": 1, "Yozgi shabada": 4 }, Bobur: { "Yulduzlar yoʻli": 5, "Sokin uy": 1, "Oy-9": 5, "Minora siri": 4 }, Malika: { "Sokin uy": 5, "Yozgi shabada": 2, "Minora siri": 1 } }; expect(recommend(ratings, "Lola", 5)).toEqual(["Oy-9", "Minora siri"]);',
        },
        {
          name: "Sonini cheklaydi",
          code: 'const ratings = { Lola: { "Yulduzlar yoʻli": 5, "Sokin uy": 1, "Yozgi shabada": 4 }, Bobur: { "Yulduzlar yoʻli": 5, "Sokin uy": 1, "Oy-9": 5, "Minora siri": 4 }, Malika: { "Sokin uy": 5, "Yozgi shabada": 2, "Minora siri": 1 } }; expect(recommend(ratings, "Lola", 1)).toEqual(["Oy-9"]);',
        },
        {
          name: "Allaqachon baholangan va past baholangan filmlarni tavsiya qilmaydi",
          code: 'const ratings = { Lola: { a: 5, b: 4 }, Bobur: { a: 5, b: 5, c: 3, d: 4 } }; expect(recommend(ratings, "Lola", 5)).toEqual(["d"]);',
        },
        {
          name: "Yagona foydalanuvchi: tavsiya beradigan hech kim yoʻq",
          code: 'expect(recommend({ Lola: { a: 5 } }, "Lola", 3)).toEqual([]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "“Didi oʻxshash odamlarga yoqqan” tavsiyasi qanday ishlaydi?",
      options: [
        "Baholari siznikiga oʻxshash foydalanuvchilar topiladi va ularga yoqqan narsa tavsiya qilinadi",
        "Hammaga eng ommabop narsa tavsiya qilinadi",
        "Tasodifiy mahsulot tanlanadi",
        "Fikrlaringiz oʻqiladi",
      ],
      correct: 0,
      explanation:
        "Bu yondashuv hamkorlikdagi filtrlash deb ataladi: tavsiyalar filmlarning mazmuniga emas, odamlar didining mos kelishiga asoslanadi.",
    },
    {
      prompt: "Kosinus oʻxshashligi nimani oʻlchaydi?",
      options: [
        "Vektorlar orasidagi burchakni: uzunliklarning emas, yoʻnalishlarning mos kelishini",
        "Vektorlar qiymatlarining yigʻindisini",
        "Umumiy elementlar sonini",
        "Xaritadagi nuqtalar orasidagi masofani",
      ],
      correct: 0,
      explanation:
        "Bir odam boshqasidan qattiqroq baho qoʻysa-yu, lekin “oʻsha tomonga” qoʻysa, burchak kichik boʻladi va didlar oʻxshash deb topiladi.",
    },
    {
      prompt: "[1, 0] va [0, 1] vektorlarining kosinus oʻxshashligi nechaga teng?",
      options: ["1", "0", "−1", "0.5"],
      correct: 1,
      explanation:
        "Vektorlar perpendikulyar: ularda umumiy hech narsa yoʻq. 1 natijasi yoʻnalishlar toʻliq mos kelishini, −1 esa qarama-qarshi ekanini bildiradi.",
    },
    {
      prompt: "Tavsiyalardagi “sovuq start” muammosi nima?",
      options: [
        "Yangi foydalanuvchi yoki mahsulotda baholar yoʻq, shuning uchun solishtiradigan narsa yoʻq",
        "Tizim qishda juda sekin ishga tushadi",
        "Baholar haddan tashqari koʻp",
        "Tizim faqat sovuq ichimliklarni tavsiya qiladi",
      ],
      correct: 0,
      explanation:
        "Yangi kelgan odam haqida maʼlumot yoʻq. Bunday holda ommabop narsalarning umumiy toʻplamlari ishlatiladi yoki boshida afzalliklari soʻraladi.",
    },
    {
      prompt: "Doim “oʻxshashini” taklif qiladigan tavsiyalarning qanday xavfi bor?",
      options: [
        "“Filtrlar pufagi”: odam yangi va boshqacha narsalarni tobora kam koʻradi",
        "Ular juda tez ishlaydi",
        "Ular vektorlardan foydalanmay qoʻyadi",
        "Ular internet aloqasini talab qiladi",
      ],
      correct: 0,
      explanation:
        "Tizim faqat sizga allaqachon yoqadigan narsani koʻrsatsa, qiziqishlar doirasi torayadi. Yaxshi xizmatlar ataylab kutilmagan variantlarni aralashtirib turadi.",
    },
  ],
};
