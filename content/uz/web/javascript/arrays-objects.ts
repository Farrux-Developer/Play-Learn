import type { Lesson } from "@/content/schema";

export const arraysObjects: Lesson = {
  id: "web-arrays-objects",
  slug: "arrays-objects",
  title: "Massivlar va obyektlar",
  summary:
    "Qiymatlar roʻyxatini qanday saqlash va bir nechta xossali narsalarni qanday tasvirlash mumkin.",
  minutes: 50,
  tasks: [
    {
      id: "web-arrays-objects-1",
      type: "code",
      language: "javascript",
      title: "Savat qiymati",
      prompt: `Savat — mahsulotlar massivi. Har bir mahsulotda \`title\` (nomi), \`price\` (bir donasining narxi)
va \`count\` (necha dona) bor. Umumiy qiymatni qaytaradigan \`cartTotal(cart)\` funksiyasini yozing:
bu barcha mahsulotlar boʻyicha \`price * count\` yigʻindisi. Boʻsh savat uchun javob — 0.`,
      hints: [
        "`let total = 0;` deb yozing va savatni `for (const item of cart)` sikli bilan aylanib chiqing.",
        "Mahsulot xossalari nuqta orqali oʻqiladi: `item.price`, `item.count`.",
      ],
      starter: "function cartTotal(cart) {\n  // Kodingiz\n}\n",
      solution: `function cartTotal(cart) {
  let total = 0;
  for (const item of cart) {
    total += item.price * item.count;
  }
  return total;
}
`,
      tests: [
        {
          name: "Bir nechta mahsulot qiymatini hisoblaydi",
          code: 'expect(cartTotal([{ title: "Non", price: 40, count: 2 }, { title: "Sut", price: 90, count: 1 }])).toBe(170);',
        },
        { name: "Boʻsh savat 0 turadi", code: "expect(cartTotal([])).toBe(0);" },
        {
          name: "Sonini hisobga oladi",
          code: 'expect(cartTotal([{ title: "Ruchka", price: 15, count: 10 }])).toBe(150);',
        },
      ],
    },
    {
      id: "web-arrays-objects-2",
      type: "code",
      language: "javascript",
      title: "Voyaga yetganlarning ismlari",
      prompt: `Odamlar massivi berilgan, har birida \`name\` va \`age\` bor. \`adultNames(people)\` funksiyasini yozing:
u yoshi 18 yoki undan katta boʻlganlarning **ismlari** massivini oʻsha tartibda qaytaradi.

Qiziquvchilar uchun: \`filter\` va \`map\` metodlari juftligi bu ishni uddalaydi, lekin oddiy sikl ham boʻlaveradi.`,
      hints: [
        "`people.filter((p) => p.age >= 18)` faqat kattalarni qoldiradi.",
        "`.map((p) => p.name)` odamlar massivini ismlar massiviga aylantiradi. Metodlarni ketma-ket ulash mumkin.",
      ],
      starter: "function adultNames(people) {\n  // Kodingiz\n}\n",
      solution: `function adultNames(people) {
  return people.filter((person) => person.age >= 18).map((person) => person.name);
}
`,
      tests: [
        {
          name: "Kattalarning ismlarini tartib bilan qaytaradi",
          code: 'expect(adultNames([{ name: "Aziz", age: 25 }, { name: "Bobur", age: 12 }, { name: "Vali", age: 18 }])).toEqual(["Aziz", "Vali"]);',
        },
        {
          name: "Kattalar boʻlmasa, massiv boʻsh",
          code: 'expect(adultNames([{ name: "Gulnoza", age: 7 }])).toEqual([]);',
        },
        {
          name: "Dastlabki massiv oʻzgarmaydi",
          code: 'const people = [{ name: "Aziz", age: 30 }, { name: "Bobur", age: 5 }]; adultNames(people); expect(people).toHaveLength(2);',
        },
      ],
    },
    {
      id: "web-arrays-objects-3",
      type: "code",
      language: "javascript",
      title: "Harflar takrori",
      prompt: `\`countLetters(word)\` funksiyasini yozing: u **obyekt** qaytaradi, unda kalit — harf,
qiymat esa shu harf soʻzda necha marta uchragani. Masalan, “dada” soʻzi uchun natija
\`{ d: 2, a: 2 }\`. Boʻsh satr uchun — boʻsh obyekt \`{}\`.`,
      hints: [
        "`const counts = {};` deb boʻsh obyekt oching va harflarni `for (const letter of word)` orqali aylanib chiqing.",
        "Harf obyektda hali boʻlmasa, `counts[letter]` qiymati `undefined` boʻladi. Shuning uchun `counts[letter] = (counts[letter] ?? 0) + 1;` yozuvidan foydalaning.",
      ],
      starter: "function countLetters(word) {\n  // Kodingiz\n}\n",
      solution: `function countLetters(word) {
  const counts = {};
  for (const letter of word) {
    counts[letter] = (counts[letter] ?? 0) + 1;
  }
  return counts;
}
`,
      tests: [
        { name: "“dada” soʻzi", code: 'expect(countLetters("dada")).toEqual({ d: 2, a: 2 });' },
        {
          name: "“banan” soʻzi",
          code: 'expect(countLetters("banan")).toEqual({ b: 1, a: 2, n: 2 });',
        },
        { name: "Boʻsh satr", code: 'expect(countLetters("")).toEqual({});' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "`colors` massivining birinchi elementi qanday olinadi?",
      options: ["`colors[1]`", "`colors[0]`", "`colors.first`", "`colors(0)`"],
      correct: 1,
      explanation:
        "Massiv elementlari noldan boshlab raqamlanadi: birinchisi — `colors[0]`, ikkinchisi — `colors[1]`.",
    },
    {
      prompt: "`push` metodi nima qiladi?",
      options: [
        "Oxirgi elementni oʻchiradi",
        "Massiv oxiriga element qoʻshadi",
        "Massivni saralaydi",
        "Massivdan nusxa oladi",
      ],
      correct: 1,
      explanation:
        "`list.push(5)` roʻyxat oxiriga 5 ni qoʻshadi va massivning oʻzini oʻzgartiradi.",
    },
    {
      prompt: "`[1, 2, 3].map((n) => n * 2)` nimani qaytaradi?",
      options: ["`[1, 2, 3]`", "`6`", "`[2, 4, 6]`", "`[1, 4, 9]`"],
      correct: 2,
      explanation:
        "`map` funksiyani har bir elementga qoʻllaydi va natijalardan iborat **yangi** massivni qaytaradi.",
    },
    {
      prompt: "`user` obyektining `city` xossasi qanday oʻqiladi?",
      options: ["`user.city`", "`user->city`", "`user(city)`", "`city.user`"],
      correct: 0,
      explanation:
        "Xossa nuqta orqali oʻqiladi: `user.city`. Nom oʻzgaruvchida saqlansa, `user[nom]` deb yoziladi.",
    },
    {
      prompt: "`[5, 12, 8, 3].filter((n) => n > 4)` nimani qaytaradi?",
      options: ["`[5, 12, 8]`", "`[12]`", "`[5, 12, 8, 3]`", "`3`"],
      correct: 0,
      explanation:
        "`filter` faqat funksiya `true` qaytargan elementlarni qoldiradi, tartib saqlanadi.",
    },
  ],
};
