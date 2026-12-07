import type { Level } from "@/content/world-schema";

export const loops: Level = {
  id: "world-web-loops",
  slug: "loops",
  title: "Quruvchi sikl",
  goal: "Buyruqlarni `for` sikli bilan takrorlash va `if` sharti bilan nima qilishni tanlash.",
  lessonId: "web-conditions-loops",
  scene: { gap: 8, slots: 8 },
  mentor: [
    {
      type: "say",
      text: "Sakkizta taxtani sakkizta bir xil qator bilan qoʻyish zerikarli. Sikl — “takrorla” buyrugʻi: u bir xil qatorlarni koʻp marta bajaradi.",
    },
    {
      type: "say",
      text: "`for (let i = 0; i < 8; i++) { ... }` degani: `i` hisoblagichini noldan boshla; `i` 8 dan kichik ekan, jingalak qavs ichidagini bajar; har safar keyin `i` ga bir qoʻsh.",
    },
    {
      type: "try",
      text: "`placePlank(i)` buyrugʻi `i` raqamli taxtani qoʻyadi. Taxtalar noldan sanaladi. Bosing, men 0 raqamli taxtani qoʻyaman.",
      button: "placePlank(0)",
      scene: {
        planks: [
          "solid",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
        ],
      },
    },
    {
      type: "say",
      text: "`if (...) { ... } else { ... }` sharti qavsdagi savol toʻgʻri boʻlsa birinchi blokni, aks holda ikkinchisini bajaradi. `i % 2 === 0` soʻraydi: `i` 2 ga qoldiqsiz boʻlinadimi, yaʼni juftmi?",
    },
  ],
  challenges: [
    {
      id: "world-web-loops-1",
      kind: "code",
      title: "Sakkizta taxta",
      goal: "Sikl bilan 0 dan 7 gacha raqamli taxtalarni qoʻying: har qadamga bitta `placePlank` buyrugʻi.",
      success: "Sakkizta taxta noldan yettinchigacha tartib bilan yotdi.",
      hints: [
        "Bitta buyruqni necha marta takrorlash kerak va qaysi tuzilma takrorlay oladi?",
        "Birinchi taxta 0 raqamli boʻlsa, hisoblagich qaysi sondan boshlanadi va sikl yettinchisidan keyin qaysi shartda toʻxtashi kerak?",
        "`placePlank(...)` buyrugʻida taxtadan taxtaga nima oʻzgaradi va unga hisoblagichning joriy qiymati qanday beriladi?",
      ],
      starter: "// 0 dan 7 gacha raqamli taxtalarni qoʻying\nplacePlank(0);\n",
      solution: "for (let i = 0; i < 8; i++) {\n  placePlank(i);\n}\n",
      tests: [
        { name: "Sakkizta taxta", code: "expect(commands.length).toBe(8);" },
        {
          name: "0 dan 7 gacha raqamlar tartib bilan",
          code: "expect(commands.map((command) => command.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);",
        },
      ],
    },
    {
      id: "world-web-loops-2",
      kind: "code",
      title: "Yoʻl-yoʻl koʻprik",
      goal: 'Koʻprikni yoʻl-yoʻl qiling: juft taxtalar `"orange"`, toq taxtalar `"teal"` rangida. Rang ikkinchi qiymat sifatida beriladi: `placePlank(i, "orange")`.',
      success: "Sakkizta taxta navbatlashadi: toʻq sariq, moviy, toʻq sariq va hokazo.",
      hints: [
        "Qaysi tuzilma kodni faqat savol toʻgʻri boʻlganda bajaradi va qaysi biri “aks holda”ni qoʻshadi?",
        "Sondan juftmi deb qanday soʻraladi: juft son 2 ga boʻlinganda qoldiq qancha boʻladi?",
        "Sikl ichida ikki xil buyruq kerak. Har qadamda ulardan faqat bittasi ishlashi uchun nima qilish kerak?",
      ],
      starter:
        'for (let i = 0; i < 8; i++) {\n  // Juft taxtalar "orange", toqlari "teal"\n  placePlank(i);\n}\n',
      solution:
        'for (let i = 0; i < 8; i++) {\n  if (i % 2 === 0) {\n    placePlank(i, "orange");\n  } else {\n    placePlank(i, "teal");\n  }\n}\n',
      tests: [
        { name: "Sakkizta taxta", code: "expect(commands.length).toBe(8);" },
        {
          name: "Juftlari toʻq sariq, toqlari moviy",
          code: 'expect(commands.map((command) => command.color)).toEqual(["orange", "teal", "orange", "teal", "orange", "teal", "orange", "teal"]);',
        },
      ],
    },
  ],
};
