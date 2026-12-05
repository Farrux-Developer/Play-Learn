import type { Lesson } from "@/content/schema";

export const complexity: Lesson = {
  id: "backend-complexity",
  slug: "complexity",
  title: "Algoritmlar va ularning tezligi",
  summary:
    "Algoritm nima va uni sekundomer bilan ishga tushirmasdan qanchalik tez ekanini qanday baholash mumkin.",
  minutes: 50,
  tasks: [
    {
      id: "backend-complexity-1",
      type: "code",
      language: "javascript",
      title: "Takrorlar bormi",
      prompt: `\`hasDuplicates(items)\` funksiyasini yozing: massivda kamida ikkita bir xil qiymat boʻlsa, u \`true\` qaytaradi.

Shart: yechim **tez** boʻlishi kerak. Har bir elementni qolgan hammasi bilan qoʻsh sikl orqali solishtirish mumkin emas —
katta massivda bu juda uzoq davom etadi. Koʻrilgan qiymatlarni \`Set\` toʻplamida eslab qoling: unda “qiymat bormi” degan
tekshiruv deyarli bir zumda bajariladi. Test massivga necha marta murojaat qilganingizni sanaydi.`,
      hints: [
        "`const seen = new Set();` ni eʼlon qiling va massivni bir marta aylanib chiqing.",
        "Har bir qiymat uchun: u allaqachon `seen` da boʻlsa, `true` qaytaring; aks holda uni `seen.add(value)` buyrugʻi bilan qoʻshing.",
        "Sikl hech narsa topmay tugasa, `false` qaytaring.",
      ],
      starter: "function hasDuplicates(items) {\n  // Kodingiz\n}\n",
      solution: `function hasDuplicates(items) {
  const seen = new Set();
  for (const value of items) {
    if (seen.has(value)) return true;
    seen.add(value);
  }

  return false;
}
`,
      tests: [
        {
          name: "Takrorni topadi",
          code: "expect(hasDuplicates([4, 8, 15, 16, 23, 4])).toBe(true);",
        },
        { name: "Takrorlar yoʻq — false", code: "expect(hasDuplicates([1, 2, 3])).toBe(false);" },
        { name: "Boʻsh massiv — false", code: "expect(hasDuplicates([])).toBe(false);" },
        {
          name: "Bir oʻtishda ishlaydi: mingta sonda — har bir songa koʻpi bilan oʻnta murojaat",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(hasDuplicates(watched)).toBe(false); expect(reads, 'Massivga murojaatlar juda koʻp: bir oʻtishda ishlaydigan yechim izlang').toBeLessThan(10000);",
        },
      ],
    },
    {
      id: "backend-complexity-2",
      type: "code",
      language: "javascript",
      title: "Kerakli yigʻindini beradigan juftlik",
      prompt: `\`twoSum(numbers, target)\` funksiyasini yozing: \`numbers[i] + numbers[j] === target\` boʻladigan ikkita **har xil oʻrinni** (\`i < j\`)
toping va \`[i, j]\` ni qaytaring. Bunday juftlik boʻlmasa, \`null\` qaytaring.

Yana tez usul kerak: massivni bir marta aylanib chiqing va har bir son **qaysi oʻrinda** uchraganini \`Map\` da eslab qoling.
Joriy \`x\` soni uchun kerakli juft — \`target - x\`: uni avval koʻrgan-koʻrmaganingizni tekshiring.`,
      hints: [
        "`const positions = new Map();` ni eʼlon qiling.",
        "`i` oʻrnida: `const need = target - numbers[i];` — agar `positions.has(need)` boʻlsa, `[positions.get(need), i]` ni qaytaring.",
        "Aks holda joriy sonni eslab qoling: `positions.set(numbers[i], i)`.",
      ],
      starter: "function twoSum(numbers, target) {\n  // Kodingiz\n}\n",
      solution: `function twoSum(numbers, target) {
  const positions = new Map();
  for (let i = 0; i < numbers.length; i++) {
    const need = target - numbers[i];
    if (positions.has(need)) return [positions.get(need), i];
    positions.set(numbers[i], i);
  }

  return null;
}
`,
      tests: [
        { name: "Klassik misol", code: "expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);" },
        { name: "Juftlik oʻrtada", code: "expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);" },
        { name: "Bir xil sonlar", code: "expect(twoSum([3, 3], 6)).toEqual([0, 1]);" },
        { name: "Juftlik yoʻq — null", code: "expect(twoSum([1, 2, 3], 100)).toBeNull();" },
        {
          name: "Bir oʻtishda ishlaydi",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i * 2); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(twoSum(watched, 1)).toBeNull(); expect(reads, 'Massivga murojaatlar juda koʻp').toBeLessThan(10000);",
        },
      ],
    },
    {
      id: "backend-complexity-3",
      type: "order",
      title: "Tezdan sekinga",
      prompt:
        "Murakkablik sinflarini ish vaqtining oʻsishi boʻyicha joylashtiring: avval eng tezi, oxirida eng sekini.",
      items: [
        "O(1) — oʻzgarmas",
        "O(log n) — logarifmik",
        "O(n) — chiziqli",
        "O(n log n) — chiziqli-logarifmik",
        "O(n²) — kvadratik",
        "O(2ⁿ) — eksponensial",
      ],
      explanation:
        "n oʻsgan sari O(1) vaqti oʻzgarmaydi, O(log n) ozgina oʻsadi, O(n) — mutanosib ravishda, O(n log n) — chiziqlidan biroz tezroq, O(n²) — portlagandek oʻsadi, O(2ⁿ) esa n 50 atrofida boʻlgandayoq masalani yechib boʻlmaydigan qilib qoʻyadi.",
    },
    {
      id: "backend-complexity-4",
      type: "number",
      title: "Sikl tanasi necha marta bajariladi",
      prompt: `Quyidagi kodda \`compare\` funksiyasi necha marta chaqiriladi?

\`\`\`
for (let i = 0; i < 100; i++) {
  for (let j = 0; j < 100; j++) {
    compare(i, j);
  }
}
\`\`\``,
      answer: 10000,
      explanation:
        "Tashqi sikl 100 qadam tashlaydi va har birida ichki sikl yana 100 qadam tashlaydi: jami 100 × 100 = 10 000. Bu O(n²): n = 1000 boʻlganda million chiqadi.",
    },
  ],
  quiz: [
    {
      prompt: "Algoritm deganda nima tushuniladi?",
      options: [
        "Masalani yechadigan aniq qadamlar ketma-ketligi",
        "Dasturlash tilining nomi",
        "Dastlabki kod yozilgan fayl",
        "Internet tezligi",
      ],
      correct: 0,
      explanation:
        "Osh retsepti ham algoritm: natijaga olib keladigan bir maʼnoli qadamlar. Bir xil natijaga turli algoritmlar bilan erishish mumkin va ular tezligi bilan farq qiladi.",
    },
    {
      prompt:
        "Nega algoritm tezligini soniyalar bilan emas, qadamlar sonining oʻsishi bilan tasvirlash qabul qilingan?",
      options: [
        "Soniyalar kompyuterga bogʻliq, maʼlumotlar koʻpayganda qadamlar sonining oʻsishi esa — algoritmning oʻz xususiyati",
        "Soniyalarni oʻlchab boʻlmaydi",
        "Kompyuterlar doim bir xil ishlaydi",
        "Shunday yozish qisqaroq",
      ],
      correct: 0,
      explanation:
        "Tez kompyuterda har qanday algoritm tezroq ishlaydi. Lekin maʼlumotlar koʻpayganda algoritmga kvadrat baravar koʻp qadam kerak boʻlsa, hech qanday kompyuter qutqara olmaydi.",
    },
    {
      prompt: "O(n) yozuvi nimani bildiradi?",
      options: [
        "Ish vaqti maʼlumotlar hajmiga mutanosib ravishda oʻsadi",
        "Algoritm n soniyada bajariladi",
        "Algoritmda roppa-rosa n ta qadam bor",
        "Algoritm n ta oʻzgaruvchidan foydalanadi",
      ],
      correct: 0,
      explanation:
        "Maʼlumotlar ikki baravar koʻp boʻlsa, qadamlar ham taxminan ikki baravar koʻp boʻladi. Aniq konstantalar (2n yoki 3n) O-notatsiyada tashlab yuboriladi: oʻsishning xarakteri muhim.",
    },
    {
      prompt:
        "Quyidagi kodning murakkabligi qanday?\n```\nfor (const a of items) {\n  for (const b of items) {\n    check(a, b);\n  }\n}\n```",
      options: ["O(1)", "O(n)", "O(n²)", "O(log n)"],
      correct: 2,
      explanation:
        "Bir xil maʼlumotlar boʻyicha ichma-ich sikllar n × n qadam beradi. Million element uchun bu trillion tekshiruv demak.",
    },
    {
      prompt: "Massivdagi takrorlarni izlashni O(n²) dan O(n) gacha qanday tezlashtirish mumkin?",
      options: [
        "Koʻrilgan qiymatlarni Set yoki Map da eslab qolib, ular boʻyicha tekshirish",
        "`for` ni `while` ga almashtirish",
        "Massivni qisqartirish",
        "Koʻproq oʻzgaruvchi ishlatish",
      ],
      correct: 0,
      explanation:
        "Toʻplam “qiymat bormi” degan savolni deyarli bir zumda tekshiradi, shuning uchun qoʻsh sikl kerak emas. Tezlik koʻpincha xotira evaziga sotib olinadi: koʻrilgan qiymatlarni saqlash — vaqt uchun toʻlangan xotira xarajati.",
    },
  ],
};
