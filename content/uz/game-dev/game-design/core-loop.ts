import type { Lesson } from "@/content/schema";

export const coreLoop: Lesson = {
  id: "game-core-loop",
  slug: "core-loop",
  title: "Asosiy sikl va motivatsiya",
  summary:
    "Oʻyinga qiziqish qanday takrorlanuvchi harakatlardan tashkil topadi va oʻyinchi nega qaytishni xohlaydi.",
  minutes: 45,
  tasks: [
    {
      id: "game-core-loop-1",
      type: "code",
      language: "javascript",
      title: "Oy gullari bogʻi",
      prompt: `Bizning “Oy gullari bogʻi” oʻyinimizda asosiy sikl shunday: **ekish → kutish → hosilni yigʻish → yana ekish**.
\`runLoop(actions, coins)\` funksiyasini yozing: u harakatlar roʻyxatini bajarib chiqadi va \`{ coins, planted, harvested }\` ni qaytaradi.
Qoidalar:
- \`"plant"\` — ekish 10 tanga turadi. Tangalar 10 tadan kam boʻlmasa, ularni ayiring va \`planted\` ni (oʻsayotgan gullar sonini) oshiring. Aks holda ekilmaydi;
- \`"harvest"\` — oʻsayotgan gul boʻlsa (\`planted > 0\`), \`planted\` ni kamaytiring, **15** tanga qoʻshing va \`harvested\` ni oshiring. Aks holda hech narsa boʻlmaydi;
- \`"wait"\` — hech narsa boʻlmaydi.
Boshida \`planted\` va \`harvested\` 0 ga teng.`,
      hints: [
        "`let planted = 0; let harvested = 0;` ni eʼlon qiling va harakatlarni `for (const action of actions)` sikli bilan aylanib chiqing.",
        'Har bir harakat uchun oʻz tarmogʻi bor: `if (action === "plant" && coins >= 10) { … }`.',
      ],
      starter:
        "function runLoop(actions, coins) {\n  // { coins, planted, harvested } ni qaytaring\n}\n",
      solution: `function runLoop(actions, coins) {
  let planted = 0;
  let harvested = 0;

  for (const action of actions) {
    if (action === "plant" && coins >= 10) {
      coins -= 10;
      planted += 1;
    } else if (action === "harvest" && planted > 0) {
      planted -= 1;
      coins += 15;
      harvested += 1;
    }
  }

  return { coins, planted, harvested };
}
`,
      tests: [
        {
          name: "Toʻliq sikl foyda keltiradi",
          code: 'expect(runLoop(["plant", "wait", "harvest"], 10)).toEqual({ coins: 15, planted: 0, harvested: 1 });',
        },
        {
          name: "Pulsiz ekib boʻlmaydi",
          code: 'expect(runLoop(["plant", "harvest"], 9)).toEqual({ coins: 9, planted: 0, harvested: 0 });',
        },
        {
          name: "Ekmasdan hosil yigʻish hech narsa bermaydi",
          code: 'expect(runLoop(["harvest", "harvest"], 5)).toEqual({ coins: 5, planted: 0, harvested: 0 });',
        },
        {
          name: "Oʻsayotgan gul yigʻilishini kutadi",
          code: 'expect(runLoop(["plant", "plant", "harvest"], 20)).toEqual({ coins: 15, planted: 1, harvested: 1 });',
        },
        {
          name: "Ketma-ket bir nechta sikl",
          code: 'expect(runLoop(["plant", "harvest", "plant", "harvest", "plant", "harvest"], 10)).toEqual({ coins: 25, planted: 0, harvested: 3 });',
        },
      ],
    },
    {
      id: "game-core-loop-2",
      type: "code",
      language: "javascript",
      title: "Tajriba boʻyicha daraja",
      prompt: `Oʻsish — oʻyinchini ushlab turadigan asosiy narsa: “yana ozgina va yangi daraja”. \`levelFromXp(xp, thresholds)\` funksiyasini yozing.
\`thresholds\` — har bir daraja boshlanadigan tajriba chegaralarining oʻsib boruvchi massivi: \`[0, 100, 250, 500]\` degani
1-daraja 0 tajribadan, 2-daraja 100 dan, 3-daraja 250 dan, 4-daraja 500 dan boshlanadi. Daraja raqamini qaytaring (birdan boshlab).
Oxirgi chegaradan keyin daraja oʻsmaydi.`,
      hints: [
        "Daraja — tajriba allaqachon yetgan chegaralar soni: `thresholds.filter((limit) => xp >= limit).length`.",
      ],
      starter: "function levelFromXp(xp, thresholds) {\n  // Daraja raqamini qaytaring\n}\n",
      solution: `function levelFromXp(xp, thresholds) {
  return thresholds.filter((limit) => xp >= limit).length;
}
`,
      tests: [
        {
          name: "Oʻyin boshi — birinchi daraja",
          code: "expect(levelFromXp(0, [0, 100, 250, 500])).toBe(1);",
        },
        {
          name: "Chegaraning oʻzi yangi darajaga kiradi",
          code: "expect(levelFromXp(99, [0, 100, 250, 500])).toBe(1); expect(levelFromXp(100, [0, 100, 250, 500])).toBe(2);",
        },
        {
          name: "Zinapoyaning oʻrtasi",
          code: "expect(levelFromXp(260, [0, 100, 250, 500])).toBe(3);",
        },
        {
          name: "Oxirgi chegaradan yuqorida daraja oʻsmaydi",
          code: "expect(levelFromXp(99999, [0, 100, 250, 500])).toBe(4);",
        },
      ],
    },
    {
      id: "game-core-loop-3",
      type: "code",
      language: "javascript",
      title: "Oqim holati",
      prompt: `Psixolog Mixay Chiksentmixayi **oqim holatini** tasvirlagan: vazifaning qiyinligi odamning mahoratiga mos kelganda yuz beradigan
toʻliq shoʻngʻish. Vazifa juda oson boʻlsa, zerikish keladi, juda qiyin boʻlsa — xavotir. Oʻyinchining mahoratini (\`skill\`) va
vazifaning qiyinligini (\`challenge\`) 1 dan 10 gacha shkalada baholang. \`flowState(skill, challenge)\` funksiyasini yozing:
\`diff = challenge - skill\` ayirmasini toping va quyidagini qaytaring:
- \`"zerikish"\` — \`diff < -1\` boʻlsa;
- \`"xavotir"\` — \`diff > 1\` boʻlsa;
- \`"oqim"\` — qolgan hollarda.`,
      hints: [
        "Avval `const diff = challenge - skill;` ni hisoblang, keyin chegaralarni tekshiring.",
        "Chegaralar “oqim”ga kiradi: `diff` −1 va 1 ga teng boʻlganda oʻyinchi hali oqimda.",
      ],
      starter:
        'function flowState(skill, challenge) {\n  // "zerikish", "oqim" yoki "xavotir" ni qaytaring\n}\n',
      solution: `function flowState(skill, challenge) {
  const diff = challenge - skill;
  if (diff < -1) return "zerikish";
  if (diff > 1) return "xavotir";

  return "oqim";
}
`,
      tests: [
        {
          name: "Vazifa mahoratdan ancha oson — zerikish",
          code: 'expect(flowState(8, 3)).toBe("zerikish"); expect(flowState(5, 3)).toBe("zerikish");',
        },
        {
          name: "Yaqin qiymatlar — oqim",
          code: 'expect(flowState(5, 5)).toBe("oqim"); expect(flowState(5, 4)).toBe("oqim"); expect(flowState(5, 6)).toBe("oqim");',
        },
        {
          name: "Vazifa mahoratdan ancha qiyin — xavotir",
          code: 'expect(flowState(2, 9)).toBe("xavotir"); expect(flowState(5, 7)).toBe("xavotir");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Oʻyinning asosiy sikli (core loop) nima?",
      options: [
        "Oʻyin uning atrofida quriladigan takrorlanuvchi zanjir: “harakat → natija → mukofot → yangi harakat”",
        "Koddagi `for` dasturiy sikli",
        "Oʻyin tugaydigan daraja",
        "Sozlamalar menyusi",
      ],
      correct: 0,
      explanation:
        "Asosiy siklni takrorlashning oʻzi qiziq boʻlsa, oʻyin yashaydi. Qolgani (syujet, rivojlantirish) unga tiziladi.",
    },
    {
      prompt: "Ichki motivatsiya tashqisidan nimasi bilan farq qiladi?",
      options: [
        "Ichkisi — jarayonning oʻziga qiziqish, tashqisi — mukofot olishga yoki jazodan qochishga intilish",
        "Ichkisi — ota-onadan, tashqisi — doʻstlardan",
        "Ichkisi faqat kunduzi ishlaydi",
        "Bu bir xil narsa",
      ],
      correct: 0,
      explanation:
        "Eng yaxshi oʻyinlar jarayonning oʻziga qiziqish uygʻotadi. Mukofotlar (ochkolar, nishonlar) yordam beradi, lekin ular oʻynashning yagona sababiga aylansa, qiziqish tez soʻnadi.",
    },
    {
      prompt:
        "Sanab oʻtilganlardan qaysi biri ichki motivatsiyani qoʻllab-quvvatlaydi (oʻzini oʻzi belgilash nazariyasiga koʻra)?",
      options: [
        "Avtonomiya (tanlov erkinligi), mahorat (oʻsish hissi) va maʼno (bu nima uchun ekanini tushunish)",
        "Bir kunni oʻtkazib yuborganlik uchun jarimalar",
        "Har bir qarorga vaqt cheklovi",
        "Yashirin qoidalar",
      ],
      correct: 0,
      explanation:
        "Odamlarga oʻzlari qaror qilishi, yaxshilanib borayotganini koʻrishi va harakatlari ahamiyatli ekanini his qilishi yoqadi.",
    },
    {
      prompt: "Oʻyinning qiyinligi oʻyinchining mahoratidan ancha yuqori boʻlsa, nima boʻladi?",
      options: [
        "Oʻyinchi xavotirga tushadi va, ehtimol, oʻyinni tashlab ketadi",
        "Oʻyinchi oqim holatiga kiradi",
        "Oʻyinchi mukofot oladi",
        "Hech narsa oʻzgarmaydi",
      ],
      correct: 0,
      explanation:
        "Juda katta sinov xafa qiladi, juda kichigi zeriktiradi. Yaxshi oʻyin oʻyinchining mahorati oʻsgani sari asta-sekin qiyinlashadi.",
    },
    {
      prompt:
        "Bir kunni oʻtkazib yuborganlik uchun “seriya”ni nolga tushirib jazolaydigan oʻyin yasash nega insofsizlik hisoblanadi?",
      options: [
        "Bunday mexanika qiziqishga emas, xavotir va yoʻqotish qoʻrquviga bosim oʻtkazadi hamda zoʻr-bazoʻr oʻynashga undaydi",
        "Chunki seriyalarni kodda sanab boʻlmaydi",
        "Chunki u juda murakkab",
        "Chunki oʻyinchilarga yutuqlarini yoʻqotish yoqadi",
      ],
      correct: 0,
      explanation:
        "Aybdorlik hissi va yoʻqotish qoʻrquviga asoslangan manipulyatsiyalar qorongʻi patternlar deb ataladi. Axloqiy dizayn qaytganlik uchun mukofotlaydi, yoʻqligi uchun jazolamaydi.",
    },
  ],
};
