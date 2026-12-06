import type { Lesson } from "@/content/schema";

const tokenizeCode = `function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^\\p{L}\\p{N}]+/u)
    .filter((word) => word !== "");
}
`;

const trainCode = `function trainModel(messages) {
  const counts = { spam: {}, ham: {} };
  const words = { spam: 0, ham: 0 };
  const count = { spam: 0, ham: 0 };
  const vocabulary = new Set();

  for (const { text, label } of messages) {
    count[label] += 1;
    for (const word of tokenize(text)) {
      counts[label][word] = (counts[label][word] ?? 0) + 1;
      words[label] += 1;
      vocabulary.add(word);
    }
  }

  return { counts, words, messages: count, vocabulary: vocabulary.size };
}
`;

const dataset = `const training = [
  { text: "bepul sovrin yuting", label: "spam" },
  { text: "hozir bepul pul oling", label: "spam" },
  { text: "shoshiling sovrin oling", label: "spam" },
  { text: "aksiya faqat bugun bepul", label: "spam" },
  { text: "ertaga ofisda uchrashuv", label: "ham" },
  { text: "salom ishlar qalay", label: "ham" },
  { text: "kechgacha hisobot yuboring", label: "ham" },
  { text: "ertaga ofisda tushlik", label: "ham" },
];
`;

export const spamFilter: Lesson = {
  id: "ai-spam-filter",
  slug: "spam-filter",
  title: "Loyiha: spam filtri",
  summary: "Haqiqiy matn tasniflagichini yigʻamiz: sodda Bayes algoritmi noldan.",
  minutes: 55,
  tasks: [
    {
      id: "ai-spam-filter-1",
      type: "code",
      language: "javascript",
      title: "Matnni soʻzlarga ajratamiz",
      prompt: `Matnni har qanday qayta ishlashning birinchi qadami — **tokenizatsiya**: satrni soʻzlar roʻyxatiga aylantirish.
\`tokenize(text)\` funksiyasini yozing: matnni kichik harflarga oʻtkazing va soʻzlar massivini qaytaring; soʻz — harflar va
raqamlar ketma-ketligi. Tinish belgilari va boʻshliqlar — ajratuvchilar; javobda boʻsh soʻzlar boʻlmasligi kerak.`,
      hints: [
        "Satrni ajratuvchilar boʻyicha `split` boʻla oladi. `/[^\\p{L}\\p{N}]+/u` regulyar ifodasi mos keladi — “harf ham, raqam ham boʻlmagan hamma narsa”.",
        '`split` dan keyin chetlarda boʻsh satrlar qolishi mumkin: ularni `.filter((word) => word !== "")` bilan olib tashlang.',
      ],
      starter: "function tokenize(text) {\n  // Kodingiz\n}\n",
      solution: tokenizeCode,
      tests: [
        {
          name: "Soʻzlar kichik harflarda, tinish belgilarisiz",
          code: 'expect(tokenize("Salom, Dunyo! 2 marta")).toEqual(["salom", "dunyo", "2", "marta"]);',
        },
        {
          name: "Chetlardagi ortiqcha boʻshliqlar va belgilar",
          code: 'expect(tokenize("  ...Sovrin   yuting!!!  ")).toEqual(["sovrin", "yuting"]);',
        },
        { name: "Boʻsh satr — soʻzlar yoʻq", code: 'expect(tokenize("")).toEqual([]);' },
      ],
    },
    {
      id: "ai-spam-filter-2",
      type: "code",
      language: "javascript",
      title: "Oʻqitish: soʻzlarni sanaymiz",
      prompt: `\`tokenize\` funksiyasi tayyor. \`trainModel(messages)\` funksiyasini yozing. Xabar — \`{ text, label }\` obyekti,
bu yerda \`label\` — \`"spam"\` yoki \`"ham"\` (spam emas). Funksiya “model”ni — toʻrt qismli obyektni qaytaradi:
- \`counts\` — har bir sinf uchun “soʻz → u shu sinf xabarlarida necha marta uchragani” obyekti;
- \`words\` — har bir sinf xabarlarida jami nechta soʻz (takrorlari bilan) borligi;
- \`messages\` — har bir sinfda nechta xabar borligi;
- \`vocabulary\` — barcha xabarlarda birgalikda nechta har xil soʻz borligi.

Shakli: \`{ counts: { spam: {…}, ham: {…} }, words: { spam, ham }, messages: { spam, ham }, vocabulary }\`.`,
      hints: [
        "Boʻsh hisoblagichlardan boshlang: `counts = { spam: {}, ham: {} }`, `words = { spam: 0, ham: 0 }` va hokazo.",
        "Har xil soʻzlarni `new Set()` ga yigʻib, oxirida `set.size` ni olish qulay.",
      ],
      starter: `${tokenizeCode}
function trainModel(messages) {
  // { counts, words, messages, vocabulary } ni qaytaring
}
`,
      solution: `${tokenizeCode}
${trainCode}`,
      tests: [
        {
          name: "Ikkita qisqa xabardagi model",
          code: 'const model = trainModel([{ text: "Bepul sovrin", label: "spam" }, { text: "Salom, sovrin", label: "ham" }]); expect(model).toEqual({ counts: { spam: { "bepul": 1, "sovrin": 1 }, ham: { "salom": 1, "sovrin": 1 } }, words: { spam: 2, ham: 2 }, messages: { spam: 1, ham: 1 }, vocabulary: 3 });',
        },
        {
          name: "Takrorlangan soʻzlar sanaladi",
          code: 'const model = trainModel([{ text: "ura ura ura", label: "ham" }]); expect(model.counts.ham["ura"]).toBe(3); expect(model.words.ham).toBe(3); expect(model.vocabulary).toBe(1);',
        },
      ],
    },
    {
      id: "ai-spam-filter-3",
      type: "code",
      language: "javascript",
      title: "Bayes boʻyicha tasniflash",
      prompt: `\`tokenize\` va \`trainModel\` funksiyalari tayyor, \`training\` oʻzgaruvchisida esa oʻquv xatlari bor. \`"spam"\` yoki \`"ham"\` ni
qaytaradigan \`classify(model, text)\` funksiyasini yozing.

Har bir sinf uchun “baho”ni — logarifmlar yigʻindisini hisoblang:
- \`ln(shu sinf xabarlarining barcha xabarlar ichidagi ulushi)\`;
- bunga matnning **har bir soʻzi** uchun qoʻshiladi: \`ln((soʻz sinfda necha marta uchragani + 1) / (sinfdagi jami soʻzlar + vocabulary))\`.

Birni qoʻshish (Laplas tekislashi) notanish soʻz hammasini nolga aylantirmasligi uchun kerak. Bahosi kattaroq sinfni qaytaring;
teng boʻlsa — \`"ham"\`.`,
      hints: [
        "Har bir `label` sinfi uchun `let score = Math.log(model.messages[label] / (model.messages.spam + model.messages.ham));` ni eʼlon qiling.",
        "Soʻzning sinfdagi soni: `model.counts[label][word] ?? 0`.",
        "Ehtimolliklarni koʻpaytirish oʻrniga logarifmlar qoʻshiladi: shunda sonlar haddan tashqari kichrayib ketmaydi.",
      ],
      starter: `${tokenizeCode}
${trainCode}
${dataset}
const model = trainModel(training);

function classify(model, text) {
  // "spam" yoki "ham" ni qaytaring
}
`,
      solution: `${tokenizeCode}
${trainCode}
${dataset}
const model = trainModel(training);

function classify(model, text) {
  const total = model.messages.spam + model.messages.ham;
  const scores = {};

  for (const label of ["spam", "ham"]) {
    let score = Math.log(model.messages[label] / total);
    for (const word of tokenize(text)) {
      const seen = model.counts[label][word] ?? 0;
      score += Math.log((seen + 1) / (model.words[label] + model.vocabulary));
    }
    scores[label] = score;
  }

  return scores.spam > scores.ham ? "spam" : "ham";
}
`,
      tests: [
        {
          name: "Sovrin haqidagi xat — spam",
          code: 'expect(classify(model, "bepul sovrin oling")).toBe("spam");',
        },
        {
          name: "Ish yuzasidan yozilgan xat — spam emas",
          code: 'expect(classify(model, "hisobot ertaga ofisda")).toBe("ham");',
        },
        {
          name: "Soʻzlari koʻproq uchraydigan sinf yutadi",
          code: 'expect(classify(model, "aksiya bugun sovrin")).toBe("spam"); expect(classify(model, "salom tushlik")).toBe("ham");',
        },
        {
          name: "Notanish soʻzlar xalaqit bermaydi: tanish soʻzlar hal qiladi",
          code: 'expect(classify(model, "abrakadabra bepul sovrin")).toBe("spam"); expect(classify(model, "abrakadabra salom ofisda")).toBe("ham");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "“Soʻzlar xaltasi” matnni qanday ifodalaydi?",
      options: [
        "Tartibni hisobga olmagan holda, soʻzlar va ularning sonlari toʻplami sifatida",
        "Tartibni hisobga olgan holda, harflar ketma-ketligi sifatida",
        "Bitta son — matn uzunligi sifatida",
        "Rasm sifatida",
      ],
      correct: 0,
      explanation:
        "“Soʻzlar xaltasi” modeli tartibni unutadi va faqat qaysi soʻzlar borligiga hamda necha marta uchrashiga qaraydi. Bu qoʻpol, lekin matnlarni tasniflash uchun koʻpincha yetarli.",
    },
    {
      prompt: "Sodda Bayes algoritmining “soddaligi” nimada?",
      options: [
        "U soʻzlarni bir-biriga bogʻliq emas deb hisoblaydi, aslida esa bunday emas",
        "U ehtimolliklarni hisoblay olmaydi",
        "U faqat juda kichik matnlarda ishlaydi",
        "U hech narsani oʻrganmaydi",
      ],
      correct: 0,
      explanation:
        "Aslida soʻzlar bogʻliq (“bepul” va “sovrin” koʻpincha birga keladi), lekin bu soddalashtirish ehtimolliklarni juda tez hisoblash imkonini beradi — va, ajablanarlisi, yaxshi ishlaydi.",
    },
    {
      prompt: "Nega soʻzning soniga bir qoʻshiladi (Laplas tekislashi)?",
      options: [
        "Sinfda uchramagan soʻz butun ehtimollikni nolga aylantirmasligi uchun",
        "Barcha soʻzlar roppa-rosa bir martadan uchrashi uchun",
        "Oʻqitishni tezlashtirish uchun",
        "Logarifmlardan foydalanmaslik uchun",
      ],
      correct: 0,
      explanation:
        "Xatning ehtimolligi — soʻzlar ehtimolliklarining koʻpaytmasi. Bitta nol koʻpaytuvchi hammasini nolga aylantirardi, vaholanki notanish soʻz hali xat boshqa sinfga tegishli degani emas.",
    },
    {
      prompt: "Nega soʻzlarning ehtimolliklari koʻpaytirilmaydi, balki logarifmlarda qoʻshiladi?",
      options: [
        "Koʻp kichik sonlarning koʻpaytmasi shunchalik kichrayadiki, kompyuter uni nolgacha yaxlitlaydi",
        "Logarifmlar koʻpaytirishdan aniqroq",
        "Bu shunchaki chiroyliroq",
        "Bayes teoremasi shuni talab qiladi",
      ],
      correct: 0,
      explanation:
        "0.001 kabi yuzta sonni koʻpaytiring — kompyuter noldan farqlay olmaydigan qiymat chiqadi. Logarifm koʻpaytmani yigʻindiga aylantiradi, yigʻindi esa xavfsiz.",
    },
    {
      prompt:
        "Filtr faqat ingliz tilidagi xatlarda oʻqitilib, soʻng unga oʻzbekcha xat berilsa, nima boʻladi?",
      options: [
        "U deyarli hammasini bitta sinfga kiritadi: soʻzlarni bilmaydi va faqat xatlarning dastlabki ulushi hal qiladi",
        "U xatni avtomatik tarjima qiladi",
        "U xato chiqarib, toʻxtab qoladi",
        "U aniqroq boʻlib qoladi",
      ],
      correct: 0,
      explanation:
        "Model faqat oʻziga oʻrgatilgan narsani biladi. Notanish maʼlumotlarda uning tanlash uchun asosi yoʻq va u sinflarning umumiy ulushlariga tayanadi.",
    },
  ],
};
