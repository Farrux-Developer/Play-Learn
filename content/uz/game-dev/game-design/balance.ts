import type { Lesson } from "@/content/schema";

export const balance: Lesson = {
  id: "game-balance",
  slug: "balance",
  title: "Muvozanat: sonlar va qiyinlik egri chiziqlari",
  summary:
    "Oʻyin halol boʻlishi uchun sonlarni qanday tanlash kerak: qiyinlikning oʻsishi, yaxshilanishlar narxi va “tosh, qaychi, qogʻoz”.",
  minutes: 50,
  tasks: [
    {
      id: "game-balance-1",
      type: "code",
      language: "javascript",
      title: "Darajalar boʻyicha dushmanlarning sogʻligʻi",
      prompt: `Oʻyinlarda qiyinlik odatda toʻgʻri chiziq boʻylab emas, tezlashib oʻsadi: har bir darajada dushmanlar belgilangan foizga mustahkamroq boʻladi.
\`enemyHealth(level, base = 50, growth = 1.15)\` funksiyasini yozing: \`level\` darajasidagi dushmanning sogʻligʻi (darajalar 1 dan sanaladi) —
butun songacha **yaxlitlangan** (\`Math.round\`) \`base × growth^(level − 1)\`. Birinchi darajada sogʻliq \`base\` ga teng.`,
      hints: [
        "JavaScript da daraja — `**` operatori: `growth ** (level - 1)`.",
        "Standart qiymatlar qavs ichida yoziladi: `function enemyHealth(level, base = 50, growth = 1.15)`.",
      ],
      starter: "function enemyHealth(level, base = 50, growth = 1.15) {\n  // Kodingiz\n}\n",
      solution: `function enemyHealth(level, base = 50, growth = 1.15) {
  return Math.round(base * growth ** (level - 1));
}
`,
      tests: [
        { name: "Birinchi daraja — asosiy sogʻliq", code: "expect(enemyHealth(1)).toBe(50);" },
        {
          name: "Har darajada 15% oʻsish (66 = 50 × 1,15², 87 = 50 × 1,15⁴)",
          code: "expect(enemyHealth(3)).toBe(66); expect(enemyHealth(5)).toBe(87); expect(enemyHealth(10)).toBe(176);",
        },
        { name: "Oʻz oʻsish sozlamalari", code: "expect(enemyHealth(3, 100, 2)).toBe(400);" },
      ],
    },
    {
      id: "game-balance-2",
      type: "code",
      language: "javascript",
      title: "Olov, maysa va suv",
      prompt: `Oʻyinda bir-birini aylana boʻylab yengadigan uch unsur bor: **olov** **maysani** kuydiradi, **maysa** **suvni**
shimib oladi, **suv** **olovni** oʻchiradi. Bir xil unsurlar — durang. \`elementDuel(first, second)\` funksiyasini yozing: u unsurlar nomini
(\`"olov"\`, \`"maysa"\`, \`"suv"\`) oladi va birinchisi yengsa \`"first"\`, ikkinchisi yengsa \`"second"\`, durang boʻlsa \`"draw"\` ni qaytaradi.

Eng kuchli unsuri boʻlmagan bunday “yopiq” sxema **notranzitiv muvozanat** deb ataladi.`,
      hints: [
        'Kim kimni yengishini obyektga yozib qoʻyish qulay: `{ olov: "maysa", maysa: "suv", suv: "olov" }`.',
        "`beats[first] === second` boʻlsa, birinchisi yengadi; `beats[second] === first` boʻlsa — ikkinchisi.",
      ],
      starter:
        'function elementDuel(first, second) {\n  // "first", "second" yoki "draw" ni qaytaring\n}\n',
      solution: `function elementDuel(first, second) {
  const beats = { "olov": "maysa", "maysa": "suv", "suv": "olov" };
  if (first === second) return "draw";

  return beats[first] === second ? "first" : "second";
}
`,
      tests: [
        {
          name: "Olov maysani yengadi",
          code: 'expect(elementDuel("olov", "maysa")).toBe("first"); expect(elementDuel("maysa", "olov")).toBe("second");',
        },
        {
          name: "Maysa suvni yengadi",
          code: 'expect(elementDuel("maysa", "suv")).toBe("first"); expect(elementDuel("suv", "maysa")).toBe("second");',
        },
        {
          name: "Suv olovni yengadi",
          code: 'expect(elementDuel("suv", "olov")).toBe("first"); expect(elementDuel("olov", "suv")).toBe("second");',
        },
        {
          name: "Bir xil unsurlar — durang",
          code: 'for (const element of ["olov", "maysa", "suv"]) { expect(elementDuel(element, element)).toBe("draw"); }',
        },
      ],
    },
    {
      id: "game-balance-3",
      type: "code",
      language: "javascript",
      title: "Yaxshilanishlar narxi",
      prompt: `Oʻyinlarda yaxshilanishlar har safar qimmatlashadi, toki oʻyinchi hammasini birdaniga sotib olmasin. Ikkita funksiya yozing:
- \`upgradeCost(level, base, growth)\`: \`level\` raqamli yaxshilanishning narxi (sanoq **0** dan: birinchi yaxshilanish \`base\` turadi):
\`Math.round(base × growth^level)\`;
- \`upgradesAffordable(coins, base, growth)\`: oʻyinchi \`coins\` tangaga **ketma-ket** (nolinchisidan boshlab) nechta yaxshilanish sotib ola oladi.
Pul yetguncha tartib bilan sotib oling.`,
      hints: [
        "`upgradeCost` — bir satr: `Math.round(base * growth ** level)`.",
        "Ikkinchi funksiyada `let level = 0;` ni eʼlon qiling va siklni takrorlang: `coins >= upgradeCost(level, base, growth)` boʻlguncha narxni ayirib, `level` ni oshiring.",
      ],
      starter:
        "function upgradeCost(level, base, growth) {\n  // Kodingiz\n}\n\nfunction upgradesAffordable(coins, base, growth) {\n  // Kodingiz\n}\n",
      solution: `function upgradeCost(level, base, growth) {
  return Math.round(base * growth ** level);
}

function upgradesAffordable(coins, base, growth) {
  let level = 0;
  let money = coins;
  while (money >= upgradeCost(level, base, growth)) {
    money -= upgradeCost(level, base, growth);
    level += 1;
  }

  return level;
}
`,
      tests: [
        {
          name: "Narxlar oʻsadi: 10, 15, 23, 34, 51",
          code: "expect([0, 1, 2, 3, 4].map((level) => upgradeCost(level, 10, 1.5))).toEqual([10, 15, 23, 34, 51]);",
        },
        {
          name: "60 tangaga uchta yaxshilanish sotib olish mumkin",
          code: "expect(upgradesAffordable(60, 10, 1.5)).toBe(3);",
        },
        {
          name: "Chegaralar: pul yetmaydi va roppa-rosa yetadi",
          code: "expect(upgradesAffordable(9, 10, 1.5)).toBe(0); expect(upgradesAffordable(25, 10, 1.5)).toBe(2); expect(upgradesAffordable(82, 10, 1.5)).toBe(4);",
        },
        { name: "Pulsiz — hech narsa", code: "expect(upgradesAffordable(0, 10, 1.5)).toBe(0);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Oʻyin muvozanati nima?",
      options: [
        "Oʻyin halol, qiziqarli boʻlishi va oʻyinchida adolat hissini uygʻotishi uchun qoidalar va sonlarni tanlash",
        "Darajalar va qahramonlarning teng soni",
        "Oʻyinni hamma uchun oson qilish usuli",
        "Soniyadagi kadrlar soni",
      ],
      correct: 0,
      explanation:
        "Muvozanat — “hammasi bir xil” degani emas, balki “hech narsa oʻyinni buzmaydi va har bir tanlovning maʼnosi bor” degani. Oʻyinchi gʻalaba oʻz qarorlariga bogʻliqligini his qilishi kerak.",
    },
    {
      prompt:
        "Nega dushmanlarning sogʻligʻi odatda belgilangan songa emas, eksponenta boʻyicha oʻsadi?",
      options: [
        "Oʻyinchining qobiliyatlari ham tezlashib oʻsadi (rivojlantirish va jihozlar), dushmanlar esa munosib sinov boʻlib qolishi kerak",
        "Shunday hisoblash osonroq",
        "Eksponensial sonlar chiroyliroq koʻrinadi",
        "Bu dvigatelning talabi",
      ],
      correct: 0,
      explanation:
        "Dushmanlar sekin kuchaysa, oʻyinchi ulardan tezda oʻzib ketadi va zerikadi. Foizga oʻsish qiyinlikni qahramonning rivojlanishi bilan teng ushlab turadi.",
    },
    {
      prompt: "Oʻyin iqtisodiyotida “manbalar va sarf joylari” nima?",
      options: [
        "Manbalar oʻyinchiga resurs qoʻshadi (mukofotlar), sarf joylari ularni oladi (xaridlar, taʼmirlash); ularning nisbati resurslar qadrsizlanish-qadrsizlanmasligini belgilaydi",
        "Xaritadagi daryo va koʻllar",
        "Serverlar va mijozlar",
        "Fayllar va papkalar",
      ],
      correct: 0,
      explanation:
        "Manbalar sarf joylaridan koʻp boʻlsa, tangalar toʻplanib, qadrini yoʻqotadi (inflyatsiya). Sarf joylari koʻp boʻlsa, oʻyinchi qashshoqlashadi. Ular orasidagi muvozanat — oʻyin iqtisodiyotining asosi.",
    },
    {
      prompt: "Notranzitiv muvozanat (“tosh — qaychi — qogʻoz”) nima uchun kerak?",
      options: [
        "Yagona eng yaxshi tanlov boʻlmasligi uchun: har bir variant biriga qarshi kuchli, boshqasiga qarshi kuchsiz",
        "Oʻyinni qisqartirish uchun",
        "Doim birinchi yurgan odam yutishi uchun",
        "Kodni soddalashtirish uchun",
      ],
      correct: 0,
      explanation:
        "Bitta variant hammasidan kuchli boʻlsa, hamma faqat uni tanlaydi, qolganlari esa maʼnosini yoʻqotadi. Yopiq sxema xilma-xillikni saqlaydi.",
    },
    {
      prompt: "Muvozanat sonlarini tanlashga eng koʻp nima yordam beradi?",
      options: [
        "Jadvaldagi hisob-kitoblar va haqiqiy oʻyinchilarda sinash (pleytestlar), soʻng natijalar boʻyicha tuzatishlar",
        "Sonlarni tavakkal tanlab, omadga umid qilish",
        "Birovning oʻyinidan sonlarni tekshirmasdan koʻchirish",
        "Faqat ishlab chiquvchining fikri",
      ],
      correct: 0,
      explanation:
        "Jadval sonlar nazariyada oʻzini qanday tutishini, oʻyinchilar esa ular amalda qanday his etilishini koʻrsatadi. Ular orasidagi farq — sozlash uchun material.",
    },
  ],
};
