import type { Lesson } from "@/content/schema";

export const variablesTypes: Lesson = {
  id: "web-variables-types",
  slug: "variables-types",
  title: "Oʻzgaruvchilar va maʼlumot turlari",
  summary: "Dastur qiymatlarni qanday eslab qoladi va sonlar satrlardan nimasi bilan farq qiladi.",
  minutes: 40,
  tasks: [
    {
      id: "web-variables-types-1",
      type: "code",
      language: "javascript",
      title: "Ishtirokchi kartochkasi",
      prompt: `Uchta oʻzgaruvchi eʼlon qiling:
- \`userName\` — istalgan ism yozilgan satr;
- \`age\` — yosh, son;
- \`isStudent\` — \`true\` yoki \`false\`.`,
      hints: [
        'Oʻzgarmaydigan qiymatlar uchun `const` ishlating: `const city = "Buxoro";`.',
        "Satr qoʻshtirnoq ichida yoziladi, son va `true`/`false` esa qoʻshtirnoqsiz.",
      ],
      starter: "// Oʻzgaruvchilarni quyida eʼlon qiling\n",
      solution: 'const userName = "Lola";\nconst age = 27;\nconst isStudent = true;\n',
      tests: [
        {
          name: "userName — boʻsh boʻlmagan satr",
          code: 'expect(typeof userName).toBe("string"); expect(userName.length).toBeGreaterThan(0);',
        },
        { name: "age — son", code: 'expect(typeof age).toBe("number");' },
        { name: "isStudent — true yoki false", code: 'expect(typeof isStudent).toBe("boolean");' },
      ],
    },
    {
      id: "web-variables-types-2",
      type: "code",
      language: "javascript",
      title: "Xaridni hisoblaymiz",
      prompt: `Bitta daftarning narxi \`price\` oʻzgaruvchisida, ularning soni esa \`count\` da turibdi.
\`total\` oʻzgaruvchisiga butun xaridning qiymatini, \`message\` ga esa
“Toʻlov: 27000 soʻm” koʻrinishidagi satrni yozing. Satrdagi son \`total\` dan olinishi kerak.`,
      hints: [
        "Koʻpaytirish yulduzcha bilan yoziladi: `const total = price * count;`.",
        "Qiymatni satr ichiga teskari qoʻshtirnoqlar yordamida qoʻyish mumkin: `` `Toʻlov: ${total} soʻm` ``.",
      ],
      starter: "const price = 4500;\nconst count = 6;\n\n// total va message ni eʼlon qiling\n",
      solution:
        "const price = 4500;\nconst count = 6;\n\nconst total = price * count;\nconst message = `Toʻlov: ${total} soʻm`;\n",
      tests: [
        { name: "total narxning songa koʻpaytmasiga teng", code: "expect(total).toBe(27000);" },
        {
          name: "message total asosida tuzilgan",
          code: 'expect(message).toBe("Toʻlov: 27000 soʻm");',
        },
      ],
    },
    {
      id: "web-variables-types-3",
      type: "code",
      language: "javascript",
      title: "Satrdan son",
      prompt: `Foydalanuvchi yoshini kiritdi va dastur \`"19"\` **satrini** oldi.
Uni songa aylantirib, \`ageNumber\` ga yozing. Soʻng \`nextAge\` ga bir yildan keyingi
yoshni yozing va uni \`console.log\` orqali konsolga chiqaring.`,
      hints: [
        '`Number("7")` funksiyasi satrni `7` soniga aylantiradi.',
        'Satr bilan son oʻzgartirilmasdan qoʻshilsa, ular yopishib qoladi: `"19" + 1` ifodasi `"191"` ni beradi.',
      ],
      starter: 'const input = "19";\n\n// Kodingiz\n',
      solution:
        'const input = "19";\n\nconst ageNumber = Number(input);\nconst nextAge = ageNumber + 1;\nconsole.log(nextAge);\n',
      tests: [
        { name: "ageNumber — 19 soni", code: "expect(ageNumber).toBe(19);" },
        { name: "nextAge 20 ga teng", code: "expect(nextAge).toBe(20);" },
        {
          name: "Bir yildan keyingi yosh konsolga chiqarilgan",
          code: 'expect(logs).toContain("20");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Oʻzgaruvchi nima?",
      options: [
        "Dastur qiymat saqlaydigan nomlangan joy",
        "Sahifadagi tugma",
        "Goh paydo boʻlib, goh yoʻqoladigan xato",
        "Brauzer sozlamalari yozilgan fayl",
      ],
      correct: 0,
      explanation:
        "Oʻzgaruvchi nomni qiymat bilan bogʻlaydi, shunda unga keyinroq murojaat qilish mumkin boʻladi.",
    },
    {
      prompt: "`let` va `const` nimasi bilan farq qiladi?",
      options: [
        "`let` faqat sonlar uchun, `const` faqat satrlar uchun",
        "`let` ga qiymatni qayta berish mumkin, `const` ga esa mumkin emas",
        "`const` 2 barobar tez ishlaydi",
        "Hech nimasi bilan, ikkalasi bir narsa",
      ],
      correct: 1,
      explanation:
        "`const` har doim bitta qiymatni koʻrsatadigan nomni eʼlon qiladi. Qiymat oʻzgarishi kerak boʻlsa, `let` olinadi.",
    },
    {
      prompt: '`"42"` qiymatining turi qanday?',
      options: ["`number`", "`boolean`", "`string`", "`undefined`"],
      correct: 2,
      explanation: "Qoʻshtirnoq raqamlarni satrga aylantiradi. Son qoʻshtirnoqsiz yoziladi: `42`.",
    },
    {
      prompt: '`"2" + 3` ifodasining natijasi nima boʻladi?',
      options: ["`5` soni", '`"23"` satri', "Xato", "`23` soni"],
      correct: 1,
      explanation:
        "Qoʻshiluvchilardan biri satr boʻlsa, `+` qiymatlarni bitta satrga yopishtiradi.",
    },
    {
      prompt:
        "Bu kod nimani chiqaradi?\n```\nlet score = 10;\nscore = score + 5;\nconsole.log(score);\n```",
      options: ["`10`", "`5`", "`15`", "`score + 5`"],
      correct: 2,
      explanation:
        "Avval oʻng tomon hisoblanadi (`10 + 5`), soʻng natija yana `score` ga yoziladi.",
    },
  ],
};
