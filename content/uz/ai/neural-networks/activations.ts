import type { Lesson } from "@/content/schema";

export const activations: Lesson = {
  id: "ai-activations",
  slug: "activations",
  title: "Faollashtirish funksiyalari",
  summary:
    "Neyronga “egilish” nima uchun kerak va yigʻindi qanday qilib signalga yoki ehtimolliklarga aylanadi.",
  minutes: 45,
  tasks: [
    {
      id: "ai-activations-1",
      type: "code",
      language: "javascript",
      title: "Sigmoida va ReLU",
      prompt: `Eng mashhur ikkita faollashtirish funksiyasini yozing:
- \`sigmoid(x)\` = 1 / (1 + e^(−x)): istalgan sonni 0 dan 1 gacha boʻlgan oraliqqa ravon oʻtkazadi (eksponenta — \`Math.exp\`);
- \`relu(x)\`: manfiy sonlar uchun 0 ni, qolganlari uchun sonning oʻzini qaytaradi.`,
      hints: [
        "`Math.exp(-x)` — bu e ning −x darajasi.",
        "`relu` ni `Math.max(0, x)` koʻrinishida yozish mumkin.",
      ],
      starter: "function sigmoid(x) {\n  // Kodingiz\n}\n\nfunction relu(x) {\n  // Kodingiz\n}\n",
      solution: `function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

function relu(x) {
  return Math.max(0, x);
}
`,
      tests: [
        { name: "Sigmoida nolda 0.5 ga teng", code: "expect(sigmoid(0)).toBe(0.5);" },
        {
          name: "Katta son deyarli 1 ni, juda manfiy son deyarli 0 ni beradi",
          code: "expect(sigmoid(10)).toBeCloseTo(1, 3); expect(sigmoid(-10)).toBeCloseTo(0, 3);",
        },
        {
          name: "Sigmoida simmetrik",
          code: "expect(sigmoid(2) + sigmoid(-2)).toBeCloseTo(1, 10);",
        },
        {
          name: "ReLU manfiy sonlarni nolga aylantiradi",
          code: "expect(relu(-3)).toBe(0); expect(relu(0)).toBe(0);",
        },
        { name: "ReLU musbat sonlarni oʻtkazib yuboradi", code: "expect(relu(4.5)).toBe(4.5);" },
      ],
    },
    {
      id: "ai-activations-2",
      type: "code",
      language: "javascript",
      title: "Softmax: ballardan ehtimolliklarga",
      prompt: `Tarmoq bir nechta sinfdan birini tanlayotganda har biri uchun “ball” chiqaradi. Softmax funksiyasi ularni
ehtimolliklarga aylantiradi: yigʻindisi 1 ga teng boʻlgan musbat sonlarga. Har bir ball uchun formula: \`e^ball / barcha e^ball yigʻindisi\`.

\`softmax(scores)\` funksiyasini yozing. Juda katta sonlar hosil boʻlmasligi uchun avval har bir balldan eng kattasini ayiring (natija
bundan oʻzgarmaydi, toʻlib ketish esa boʻlmaydi).`,
      hints: [
        "`const max = Math.max(...scores);` ni toping va har bir ball uchun `Math.exp(score - max)` ni hisoblang.",
        "Shu qiymatlarning yigʻindisini maxraj sifatida ishlating.",
      ],
      starter: "function softmax(scores) {\n  // Ehtimolliklar massivini qaytaring\n}\n",
      solution: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);

  return exps.map((value) => value / total);
}
`,
      tests: [
        {
          name: "Bir xil ballar — bir xil ehtimolliklar",
          code: "expect(softmax([1, 1])).toEqual([0.5, 0.5]);",
        },
        {
          name: "Ball qancha katta boʻlsa, ehtimollik shuncha katta",
          code: "const [a, b, c] = softmax([2, 1, 0.1]); expect(a).toBeCloseTo(0.659, 3); expect(b).toBeCloseTo(0.2424, 3); expect(c).toBeCloseTo(0.0986, 3);",
        },
        {
          name: "Ehtimolliklar yigʻindisi 1 ga teng",
          code: "expect(softmax([3, -1, 0.5, 8]).reduce((sum, p) => sum + p, 0)).toBeCloseTo(1, 10);",
        },
        {
          name: "Ulkan ballar hisobni buzmaydi",
          code: "const [a, b] = softmax([1000, 1000]); expect(a).toBeCloseTo(0.5, 10); expect(b).toBeCloseTo(0.5, 10);",
        },
      ],
    },
    {
      id: "ai-activations-3",
      type: "code",
      language: "javascript",
      title: "Tarmoq qaysi javobni tanladi",
      prompt: `\`softmax\` funksiyasi tayyor. \`predictLabel(scores, labels)\` funksiyasini yozing: u ballarni ehtimolliklarga oʻtkazadi, eng kattasining
oʻrnini topadi va \`{ label, confidence }\` obyektini qaytaradi; bu yerda \`label\` — \`labels\` dagi shu oʻrinda turgan sinf nomi,
\`confidence\` esa — uning ehtimolligi.`,
      hints: [
        "Eng katta qiymatning oʻrnini sikl bilan toping: eng katta ehtimollikning indeksini eslab qoling.",
        "Nomi — `labels[index]`, ehtimolligi — `probabilities[index]`.",
      ],
      starter: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function predictLabel(scores, labels) {
  // { label, confidence } ni qaytaring
}
`,
      solution: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function predictLabel(scores, labels) {
  const probabilities = softmax(scores);
  let best = 0;
  for (let i = 1; i < probabilities.length; i++) {
    if (probabilities[i] > probabilities[best]) best = i;
  }

  return { label: labels[best], confidence: probabilities[best] };
}
`,
      tests: [
        {
          name: "Eng koʻp ball olgan sinfni tanlaydi",
          code: 'const result = predictLabel([1, 3, 2], ["mushuk", "it", "qush"]); expect(result.label).toBe("it"); expect(result.confidence).toBeCloseTo(0.6652, 3);',
        },
        {
          name: "Birinchi sinf ham yutishi mumkin",
          code: 'expect(predictLabel([5, 0, 0], ["a", "b", "c"]).label).toBe("a");',
        },
        {
          name: "Ballar teng boʻlsa, ishonch teng boʻlinadi",
          code: 'const result = predictLabel([2, 2, 2, 2], ["a", "b", "c", "d"]); expect(result.confidence).toBeCloseTo(0.25, 10);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt:
        "Vaznli yigʻindini shunchaki keyinga uzatish mumkin boʻlsa, faollashtirish funksiyasi nima uchun kerak?",
      options: [
        "Usiz qancha qatlam boʻlmasin, butun tarmoq bitta chiziqli formula boʻlib qolaverardi",
        "Neyron butun sonlar chiqarishi uchun",
        "Neyron tarmoq tezroq ishlashi uchun",
        "Maʼlumotlar kamroq joy egallashi uchun",
      ],
      correct: 0,
      explanation:
        "Chiziqli funksiyalar yigʻindisi — yana chiziqli funksiya. Faqat nochiziqli faollashtirish qatlamlarga chegaralarni “egish” va murakkab qonuniyatlarni oʻrganish imkonini beradi.",
    },
    {
      prompt: "Sigmoida istalgan sonni qaysi oraliqqa oʻtkazadi?",
      options: ["−1 dan 1 gacha", "0 dan 1 gacha", "0 dan cheksizlikkacha", "−∞ dan +∞ gacha"],
      correct: 1,
      explanation:
        "Sigmoidaning natijasi har doim 0 bilan 1 orasida, shuning uchun uni ehtimollik yoki neyronning “yoqilganlik darajasi” deb hisoblash qulay.",
    },
    {
      prompt: "ReLU −7 soni bilan nima qiladi?",
      options: ["−7 ni qaytaradi", "7 ni qaytaradi", "0 ni qaytaradi", "−1 ni qaytaradi"],
      correct: 2,
      explanation:
        "ReLU (*rectified linear unit*) manfiy qiymatlarni nolga aylantiradi, musbatlarini esa oʻzgarishsiz oʻtkazadi. U sodda va chuqur tarmoqlarda yaxshi ishlaydi.",
    },
    {
      prompt: "Tasniflagichning oxirgi qatlamida softmax koʻpincha nima uchun qoʻllanadi?",
      options: [
        "Sinflarning ballarini yigʻindisi 1 ga teng ehtimolliklarga aylantirish uchun",
        "Yomon sinflarni oʻchirish uchun",
        "Oʻqitish tezligini oshirish uchun",
        "Belgilarni normallashtirish uchun",
      ],
      correct: 0,
      explanation:
        "Softmax chiqishni ehtimolliklar taqsimotiga oʻxshatadi: “mushuk 70%, it 25%, qush 5%”.",
    },
    {
      prompt:
        "Eng katta ballni ayirmasdan, formulani toʻgʻridan toʻgʻri hisoblasak, softmax([1000, 1000]) da nima boʻladi?",
      options: [
        "[0.5, 0.5] chiqadi",
        "NaN chiqadi, chunki e¹⁰⁰⁰ kompyuter uchun haddan tashqari katta",
        "[1, 1] chiqadi",
        "[0, 0] chiqadi",
      ],
      correct: 1,
      explanation:
        "e ning 1000-darajasi cheksizlikka aylanadi, cheksizlikni cheksizlikka boʻlish esa NaN beradi. Eng katta ballni ayirish natijani oʻzgartirmaydi, lekin sonlarni xavfsiz qiladi.",
    },
  ],
};
