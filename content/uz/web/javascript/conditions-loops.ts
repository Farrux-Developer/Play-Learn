import type { Lesson } from "@/content/schema";

export const conditionsLoops: Lesson = {
  id: "web-conditions-loops",
  slug: "conditions-loops",
  title: "Shartlar va sikllar",
  summary: "Dasturga qaror qabul qilishni va amallarni takrorlashni qanday oʻrgatish mumkin.",
  minutes: 45,
  tasks: [
    {
      id: "web-conditions-loops-1",
      type: "code",
      language: "javascript",
      title: "Ob-havo boʻyicha maslahat",
      prompt: `\`advice\` funksiyasi tashqaridagi haroratni oladi va maslahat qaytaradi:
- 10 darajadan past boʻlsa — “sovuq”;
- 10 dan 25 gacha (25 ham kiradi) — “iliq”;
- 25 dan yuqori boʻlsa — “issiq”.

\`function\` yozilgan birinchi qatorni oʻzgartirmang: funksiyalar haqida keyingi darsda gaplashamiz. Hozir
muhimi shuki, son \`temperature\` oʻzgaruvchisida keladi, javobni esa \`return\` soʻzi bilan qaytarasiz.`,
      hints: [
        'Tekshiruvlar tartib bilan keladi: `if (temperature < 10) { return "sovuq"; }`.',
        "Birinchi tekshiruvdan keyin `else if`, oxirida esa shunchaki `else` yozish mumkin.",
        "“10 dan 25 gacha” degani `temperature <= 25` boʻladi, chunki 10 dan kichik hamma narsani allaqachon ajratib oldingiz.",
      ],
      starter:
        "function advice(temperature) {\n  // “sovuq”, “iliq” yoki “issiq” soʻzini qaytaring\n}\n",
      solution: `function advice(temperature) {
  if (temperature < 10) {
    return "sovuq";
  } else if (temperature <= 25) {
    return "iliq";
  } else {
    return "issiq";
  }
}
`,
      tests: [
        { name: "-5 daraja — sovuq", code: 'expect(advice(-5)).toBe("sovuq");' },
        { name: "9 daraja — hali sovuq", code: 'expect(advice(9)).toBe("sovuq");' },
        { name: "10 daraja — endi iliq", code: 'expect(advice(10)).toBe("iliq");' },
        { name: "25 daraja — hali iliq", code: 'expect(advice(25)).toBe("iliq");' },
        { name: "26 daraja — issiq", code: 'expect(advice(26)).toBe("issiq");' },
      ],
    },
    {
      id: "web-conditions-loops-2",
      type: "code",
      language: "javascript",
      title: "Sonlar yigʻindisi",
      prompt: `\`sumTo(n)\` funksiyasi 1 dan \`n\` gacha boʻlgan barcha butun sonlar yigʻindisini qaytarishi kerak (\`n\` ham kiradi).
Masalan, \`sumTo(4)\` — bu 1 + 2 + 3 + 4 = 10. \`n\` 0 ga teng boʻlsa, javob — 0.

\`for\` sikli bilan yeching: \`total\` oʻzgaruvchisini oching va unga sonlarni qoʻshib boring.`,
      hints: [
        "Sikldan oldin `let total = 0;` deb yozing, sikldan keyin esa uni qaytaring.",
        "Sikl: `for (let i = 1; i <= n; i++) { … }` — `i` oʻzgaruvchisi 1 dan `n` gacha boʻlgan sonlarni bosib oʻtadi.",
      ],
      starter: "function sumTo(n) {\n  // Kodingiz\n}\n",
      solution: `function sumTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total = total + i;
  }
  return total;
}
`,
      tests: [
        { name: "sumTo(1) 1 ga teng", code: "expect(sumTo(1)).toBe(1);" },
        { name: "sumTo(10) 55 ga teng", code: "expect(sumTo(10)).toBe(55);" },
        { name: "sumTo(100) 5050 ga teng", code: "expect(sumTo(100)).toBe(5050);" },
        { name: "sumTo(0) 0 ga teng", code: "expect(sumTo(0)).toBe(0);" },
      ],
    },
    {
      id: "web-conditions-loops-3",
      type: "code",
      language: "javascript",
      title: "Sanoq oʻyini",
      prompt: `1 dan 15 gacha boʻlgan sonlarni konsolga har birini alohida qatorda chiqaring, lekin almashtirishlar bilan:
- son 3 ga boʻlinsa, son oʻrniga “Ping” soʻzini chiqaring;
- 5 ga boʻlinsa — “Pong”;
- ham 3 ga, ham 5 ga boʻlinsa — “Ping-Pong”.

Qolgan sonlarni oʻz holicha chiqaring. Funksiya yozish shart emas — siklning oʻzi yetarli.`,
      hints: [
        "Boʻlinish qoldiq bilan tekshiriladi: `i % 3 === 0` degani “3 ga qoldiqsiz boʻlinadi”.",
        "Avval eng qatʼiy shartni tekshiring — “ham 3 ga, ham 5 ga boʻlinadi”. Shunda u boshqalari orasida yoʻqolib qolmaydi.",
      ],
      starter: "// 1 dan 15 gacha boʻlgan sonlarni almashtirishlar bilan chiqaring\n",
      solution: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) {
    console.log("Ping-Pong");
  } else if (i % 3 === 0) {
    console.log("Ping");
  } else if (i % 5 === 0) {
    console.log("Pong");
  } else {
    console.log(i);
  }
}
`,
      tests: [
        {
          name: "Konsolda oʻn beshta toʻgʻri qator bor",
          code: 'expect(logs).toEqual(["1", "2", "Ping", "4", "Pong", "Ping", "7", "8", "Ping", "Pong", "11", "Ping", "13", "14", "Ping-Pong"]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: '`5 === "5"` ifodasi nimaga teng?',
      options: ["`true`", "`false`", "Xato", "`undefined`"],
      correct: 1,
      explanation:
        'Qatʼiy taqqoslash `===` qiymatni ham, turni ham tekshiradi. 5 soni va "5" satri — har xil turlar, shuning uchun javob `false`.',
    },
    {
      prompt: "`if (a > 3 && b < 10)` dagi kod bloki qachon bajariladi?",
      options: [
        "Shartlardan hech boʻlmasa bittasi bajarilganda",
        "Faqat ikkala shart ham bajarilganda",
        "Faqat shartlarning hech biri bajarilmaganda",
        "Har doim",
      ],
      correct: 1,
      explanation:
        "`&&` — bu “va”: ikkala shart ham toʻgʻri boʻlishi kerak. “Yoki” esa `||` deb yoziladi.",
    },
    {
      prompt: "`for (let i = 0; i < 3; i++)` siklining tanasi necha marta bajariladi?",
      options: ["2 marta", "3 marta", "4 marta", "Bir marta ham bajarilmaydi"],
      correct: 1,
      explanation:
        "`i` 0, 1 va 2 qiymatlarini oladi. `i` 3 ga yetganda `i < 3` sharti yolgʻon boʻladi va sikl toʻxtaydi.",
    },
    {
      prompt: "`17 % 5` ifodasi nimani qaytaradi?",
      options: ["`3`", "`2`", "`3.4`", "`12`"],
      correct: 1,
      explanation:
        "`%` operatori boʻlishdan qolgan qoldiqni beradi. 17 = 5 × 3 + 2, shuning uchun qoldiq 2 ga teng.",
    },
    {
      prompt: "`while (true) { console.log(1); }` dasturi bilan nima boʻladi?",
      options: [
        "Bir marta 1 ni chiqaradi va tugaydi",
        "1 ni yuz marta chiqaradi va tugaydi",
        "Toʻxtatilmaguncha cheksiz ishlayveradi",
        "Xato tufayli ishga tushmaydi",
      ],
      correct: 2,
      explanation:
        "`true` sharti hech qachon yolgʻon boʻlmaydi, chiqish (`break`) ham yoʻq. Bu cheksiz sikl. Topshiriqlarda uni tekshiruv 5 soniyadan keyin toʻxtatadi.",
    },
  ],
};
