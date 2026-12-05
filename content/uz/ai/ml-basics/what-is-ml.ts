import type { Lesson } from "@/content/schema";

export const whatIsMl: Lesson = {
  id: "ai-what-is-ml",
  slug: "what-is-ml",
  title: "Sunʼiy intellekt va mashinali oʻqitish nima",
  summary:
    "Misollar asosida oʻrganish qoʻlda yozilgan qoidalardan nimasi bilan farq qiladi va har qanday model nimalardan iborat.",
  minutes: 40,
  tasks: [
    {
      id: "ai-what-is-ml-1",
      type: "code",
      language: "javascript",
      title: "Qoʻlda yozilgan qoidalar",
      prompt: `Ilgari “aqlli” dasturlar shunday yozilgan: qoidalarni odam oʻylab topgan. Oʻzingiz sinab koʻring.
\`isSpam(text)\` funksiyasini yozing: matnda “bepul” yoki “yutuq” soʻzi boʻlsa (harflar katta yoki
kichikligidan qatʼi nazar), u \`true\` qaytaradi, qolgan hollarda esa \`false\`.`,
      hints: [
        "Harflarning katta-kichikligiga bogʻlanib qolmaslik uchun matnni kichik harflarga oʻtkazing: `text.toLowerCase()`.",
        'Matnda soʻz bor-yoʻqligini `includes` tekshiradi: `lower.includes("yutuq")`.',
      ],
      starter: "function isSpam(text) {\n  // Kodingiz\n}\n",
      solution: `function isSpam(text) {
  const lower = text.toLowerCase();
  return lower.includes("bepul") || lower.includes("yutuq");
}
`,
      tests: [
        {
          name: "“BEPUL” soʻzini katta harflarda ham topadi",
          code: 'expect(isSpam("BEPUL telefon oling")).toBe(true);',
        },
        {
          name: "“yutuq” soʻzini topadi",
          code: 'expect(isSpam("Sizni katta yutuq kutmoqda")).toBe(true);',
        },
        {
          name: "Oddiy xatni spam deb hisoblamaydi",
          code: 'expect(isSpam("Soat beshda kirish oldida uchrashamiz")).toBe(false);',
        },
      ],
    },
    {
      id: "ai-what-is-ml-2",
      type: "code",
      language: "javascript",
      title: "Model — sozlamalari bor funksiya",
      prompt: `Kvartirani baholashning eng sodda modeli: narx = (bir metr narxi) × maydon + (boshlangʻich qiymat).
\`predictPrice(model, area)\` funksiyasini yozing. Model — sozlamalari (parametrlari) bor obyekt:
\`{ perMeter, base }\`, \`area\` — kvadrat metrdagi maydon. Funksiya bashorat qilingan narxni qaytaradi.`,
      hints: [
        "Parametrlar obyektda turadi: `model.perMeter` va `model.base`.",
        "Formula: `model.perMeter * area + model.base`.",
      ],
      starter: "function predictPrice(model, area) {\n  // Kodingiz\n}\n",
      solution:
        "function predictPrice(model, area) {\n  return model.perMeter * area + model.base;\n}\n",
      tests: [
        {
          name: "40 m² li kvartira",
          code: "expect(predictPrice({ perMeter: 100, base: 5000 }, 40)).toBe(9000);",
        },
        {
          name: "Boshqa parametrlar — boshqa javob",
          code: "expect(predictPrice({ perMeter: 80, base: 0 }, 50)).toBe(4000);",
        },
        {
          name: "Maydon nol boʻlsa — boshlangʻich qiymat",
          code: "expect(predictPrice({ perMeter: 100, base: 5000 }, 0)).toBe(5000);",
        },
      ],
    },
    {
      id: "ai-what-is-ml-3",
      type: "code",
      language: "javascript",
      title: "Birinchi oʻrganuvchi dastur",
      prompt: `Endi haqiqiy oʻqitish! Misollar berilgan: tashqaridagi harorat (\`value\`) va odamning javobi —
unga issiqmi (\`label\`: \`true\` yoki \`false\`). \`learnThreshold(examples)\` funksiyasini yozing: u
**chegarani oʻzi topadi**, yaʼni “issiq emas” misollaridagi eng katta qiymat bilan
“issiq” misollaridagi eng kichik qiymatning oʻrtachasini qaytaradi.

Masalan, 10 (yoʻq), 18 (yoʻq), 26 (ha), 30 (ha) misollari uchun chegara (18 + 26) / 2 = 22 ga teng.`,
      hints: [
        "Qiymatlarni javobga qarab ajrating: `examples.filter((e) => e.label).map((e) => e.value)`.",
        "Roʻyxatdagi eng kattasi: `Math.max(...list)`, eng kichigi: `Math.min(...list)`.",
      ],
      starter: "function learnThreshold(examples) {\n  // Kodingiz\n}\n",
      solution: `function learnThreshold(examples) {
  const hot = examples.filter((example) => example.label).map((example) => example.value);
  const cold = examples.filter((example) => !example.label).map((example) => example.value);

  return (Math.max(...cold) + Math.min(...hot)) / 2;
}
`,
      tests: [
        {
          name: "18 bilan 26 orasidagi chegara — 22",
          code: "expect(learnThreshold([{ value: 10, label: false }, { value: 18, label: false }, { value: 26, label: true }, { value: 30, label: true }])).toBe(22);",
        },
        {
          name: "Misollar tartibi muhim emas",
          code: "expect(learnThreshold([{ value: 30, label: true }, { value: 10, label: false }, { value: 26, label: true }, { value: 18, label: false }])).toBe(22);",
        },
        {
          name: "Boshqa toʻplamda ham ishlaydi",
          code: "expect(learnThreshold([{ value: 0, label: false }, { value: 4, label: false }, { value: 12, label: true }])).toBe(8);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Mashinali oʻqitishning oddiy dasturlashdan asosiy farqi nimada?",
      options: [
        "Dastur odam yozgan qoidalarga ergashmaydi, qonuniyatlarni misollardan oʻzi topadi",
        "Mashinali oʻqitish faqat internetda ishlaydi",
        "Unda maʼlumot kerak emas",
        "U har doim mutlaqo aniq javob beradi",
      ],
      correct: 0,
      explanation:
        "Oddiy dasturda qoidalarni odam yozadi. Mashinali oʻqitishda odam misollar beradi, qoidalarni esa dastur oʻzi chiqarib oladi.",
    },
    {
      prompt: "Quyidagilardan qaysi biri regressiya masalasi?",
      options: [
        "Bu xat spammi, aniqlash",
        "Kvartira qancha turishini bashorat qilish",
        "Suratda mushukmi yoki itmi, hal qilish",
        "Matn tilini aniqlash",
      ],
      correct: 1,
      explanation:
        "Regressiya sonni (narx, harorat, vaqt) bashorat qiladi. Toifa tanlash kerak boʻlsa — “spam / spam emas”, “mushuk / it” — bu tasniflash.",
    },
    {
      prompt: "Oʻquv tanlanmasi nima?",
      options: [
        "Model oʻz parametrlarini tanlashda tayanadigan misollar toʻplami",
        "Dasturdagi xatolar roʻyxati",
        "Python darsligining matni",
        "Ishlatish taqiqlangan soʻzlar toʻplami",
      ],
      correct: 0,
      explanation:
        "Bu model “oʻrganadigan” maʼlumotlar: kirish qiymatlari va (oʻqituvchi bilan oʻqitishda) ularning toʻgʻri javoblari.",
    },
    {
      prompt: "Model parametrlari deb nimaga aytiladi?",
      options: [
        "Model ichidagi, oʻqitish paytida tanlanadigan sonlarga",
        "Maʼlumotlar jadvalidagi ustun nomlariga",
        "Kompyuter ekranining oʻlchamiga",
        "Koddagi oʻzgaruvchilar nomlariga",
      ],
      correct: 0,
      explanation:
        "`narx = perMeter × maydon + base` modelida parametrlar — `perMeter` va `base`. Oʻqitish — bashoratlar misollarga eng yaxshi mos keladigan qiymatlarni tanlash.",
    },
    {
      prompt:
        "Nima uchun qoʻlda yozilgan qoidalar murakkab masalalarda, masalan, spamni aniqlashda yomon ishlaydi?",
      options: [
        "Kompyuterlar soʻzlarni tekshira olmaydi",
        "Qoidalarni cheksiz toʻldirib borishga toʻgʻri keladi, firibgarlar esa ularni chetlab oʻtish yoʻllarini topadi",
        "Qoidalarni dasturlash tilida yozib boʻlmaydi",
        "Qoidalar qonun bilan taqiqlangan",
      ],
      correct: 1,
      explanation:
        "Dunyo juda xilma-xil: “bepul” oʻrniga “be-pul” deb yozishadi. Minglab misollarda oʻqitilgan model odam qoida qilib yozishni xayoliga ham keltirmaydigan umumiy belgilarni payqaydi.",
    },
  ],
};
