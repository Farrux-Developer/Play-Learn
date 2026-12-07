import type { Level } from "@/content/world-schema";

export const variables: Level = {
  id: "world-web-variables",
  slug: "variables",
  title: "Oʻzgaruvchilardan koʻprik",
  goal: "Qiymatlarni `let` va `const` oʻzgaruvchilarida saqlash va oʻzgartirish mumkin boʻlganini oʻzgartirish.",
  lessonId: "web-variables-types",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Endi CSS emas, JavaScript — sahifa oʻylaydigan va hisoblaydigan til. Dastur — tartib bilan, yuqoridan pastga bajariladigan buyruqlar.",
    },
    {
      type: "say",
      text: "Oʻzgaruvchi — qiymat solinadigan nomli quti. `let length = 4;` degani: `length` degan quti yarat va unga 4 sonini sol.",
    },
    {
      type: "say",
      text: '`let` qutisidagi narsani keyin almashtirish mumkin. `const` — muhrlangan quti: qiymat bir marta solinadi. Matn, yaʼni satr, qoʻshtirnoqda yoziladi: `"teal"`.',
    },
    {
      type: "try",
      text: "`buildBridge(length, color)` buyrugʻi `color` rangidagi `length` ta taxtadan koʻprik quradi. Bosing, men ikki taxtali koʻprik quraman.",
      button: 'buildBridge(2, "teal")',
      scene: {
        planks: ["solid", "solid", "missing", "missing", "missing", "missing"],
        plankColors: ["teal", "teal", null, null, null, null],
      },
    },
  ],
  challenges: [
    {
      id: "world-web-variables-1",
      kind: "code",
      title: "Ikki quti",
      goal: 'Qiymati `6` boʻlgan `let length` eʼlon qiling: orolgacha shuncha taxta kerak. Yana qoʻshtirnoq ichida istalgan rangli `const color`, masalan `"teal"`.',
      success: "Koʻprik siz tanlagan rangdagi oltita taxtadan qurildi.",
      hints: [
        "Qaysi soʻz ichidagisi hali oʻzgarishi mumkin boʻlgan quti yaratadi, qaysi biri esa muhrlangan quti?",
        "`buildBridge(length, color);` qatori qiymatlarni ikki qutidan oladi. Yuqorida hech kim ularni eʼlon qilmagan boʻlsa, ular bormi?",
        "Yozishda son matndan nimasi bilan farq qiladi: qaysi qiymat qoʻshtirnoqqa olinadi, qaysi biri yoʻq?",
      ],
      starter: "// length va color oʻzgaruvchilarini eʼlon qiling\n\nbuildBridge(length, color);\n",
      solution: 'let length = 6;\nconst color = "teal";\n\nbuildBridge(length, color);\n',
      tests: [
        { name: "length da 6 soni", code: "expect(length).toBe(6);" },
        { name: "color da satr", code: 'expect(typeof color).toBe("string");' },
        {
          name: "Oltita taxtali koʻprik",
          code: 'expect(commands).toEqual([{ type: "bridge", length: 6, color }]);',
        },
      ],
    },
    {
      id: "world-web-variables-2",
      kind: "code",
      title: "Yana uchta taxta",
      goal: "`planks` da bor-yoʻgʻi 3 ta taxta, koʻprik kalta. Birinchi qatorga tegmasdan yana 3 ta qoʻshing: `planks` ga yangi qiymat soling. Qiziqish uchun `color` ni ham oʻzgartirib koʻring va xatoni oʻqing.",
      success: "`planks` da oltita taxta, rang toʻq sariqligicha qoldi, koʻprik orolga yetdi.",
      hints: [
        "`let` bilan yaratilgan qutiga yangi qiymat solish mumkinmi? `const` bilan yaratilganiga-chi?",
        "Uchtaga koʻp olish uchun nimadan boshlash kerak: 3 sonidanmi yoki `planks` da allaqachon yotgan narsadanmi?",
        "Dasturda `=` belgisi “teng” emas, “qutiga sol” degani. Qutiga eski qiymat qoʻshuv uch solinishi kerak boʻlsa, uning oʻng tomonida nima boʻladi?",
      ],
      starter:
        'let planks = 3;\nconst color = "orange";\n\n// planks ni oʻzgartirib, yana 3 ta taxta qoʻshing\n\nbuildBridge(planks, color);\n',
      solution:
        'let planks = 3;\nconst color = "orange";\n\nplanks = planks + 3;\n\nbuildBridge(planks, color);\n',
      tests: [
        { name: "planks da oltita taxta", code: "expect(planks).toBe(6);" },
        { name: "Rang orange boʻlib qoldi", code: 'expect(color).toBe("orange");' },
        {
          name: "Oltita toʻq sariq taxtali koʻprik",
          code: 'expect(commands).toEqual([{ type: "bridge", length: 6, color: "orange" }]);',
        },
      ],
    },
  ],
};
