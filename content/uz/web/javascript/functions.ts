import type { Lesson } from "@/content/schema";

export const functions: Lesson = {
  id: "web-functions",
  slug: "functions",
  title: "Funksiyalar",
  summary:
    "Takrorlanadigan amallarni nomlangan blokka qanday yigʻish va undan qayta-qayta foydalanish.",
  minutes: 45,
  tasks: [
    {
      id: "web-functions-1",
      type: "code",
      language: "javascript",
      title: "Toʻgʻri toʻrtburchak yuzi",
      prompt: `\`rectangleArea(width, height)\` funksiyasini yozing: u eni va boʻyini oladi hamda
yuzini, yaʼni ularning koʻpaytmasini **qaytaradi**.`,
      hints: [
        "`return` soʻzi natijani tashqariga beradi: `return width * height;`.",
        "Natijani konsolga chiqarish emas, qaytarish kerak.",
      ],
      starter: "function rectangleArea(width, height) {\n  // Kodingiz\n}\n",
      solution: "function rectangleArea(width, height) {\n  return width * height;\n}\n",
      tests: [
        { name: "3 ga 4 ning yuzi 12 ga teng", code: "expect(rectangleArea(3, 4)).toBe(12);" },
        { name: "2.5 ga 2 ning yuzi 5 ga teng", code: "expect(rectangleArea(2.5, 2)).toBe(5);" },
        {
          name: "Bir tomoni nol boʻlsa, yuzi 0",
          code: "expect(rectangleArea(0, 10)).toBe(0);",
        },
      ],
    },
    {
      id: "web-functions-2",
      type: "code",
      language: "javascript",
      title: "Zaxira ismli salomlashuv",
      prompt: `\`greet(name)\` funksiyasi “Salom, <ism>!” satrini qaytaradi.
Ism berilmasa, uning oʻrniga “mehmon” soʻzi qoʻyilsin: \`greet()\` chaqiruvi “Salom, mehmon!” ni qaytaradi.
Buning uchun parametrga odatiy qiymat bering.`,
      hints: [
        "Odatiy qiymat funksiya qavslari ichida yoziladi: `function f(x = 5) { … }`.",
        "Satrni shablon bilan yigʻish qulay: `` `Salom, ${name}!` ``.",
      ],
      starter: "function greet(name) {\n  return `Salom, ${name}!`;\n}\n",
      solution: 'function greet(name = "mehmon") {\n  return `Salom, ${name}!`;\n}\n',
      tests: [
        {
          name: 'greet("Aziz") Aziz bilan salomlashadi',
          code: 'expect(greet("Aziz")).toBe("Salom, Aziz!");',
        },
        {
          name: "greet() mehmonga murojaat qiladi",
          code: 'expect(greet()).toBe("Salom, mehmon!");',
        },
      ],
    },
    {
      id: "web-functions-3",
      type: "code",
      language: "javascript",
      title: "Strelkali funksiyalar va yordamchi funksiyalar",
      prompt: `Ikkita funksiyani yozib tugating:
1. Strelkali \`isAdult\`: yoshni oladi va u 18 yoki undan katta boʻlsa, \`true\` qaytaradi.
2. \`applyTwice(fn, value)\`: \`fn\` **funksiyasini** va qiymatni oladi, \`fn\` ni qiymatga
ketma-ket ikki marta qoʻllaydi va natijani qaytaradi. Masalan, \`applyTwice(x => x + 3, 1)\` 7 ni beradi.`,
      hints: [
        "Strelkali funksiya: `const double = (n) => n * 2;`. Taqqoslashning oʻzi `true` yoki `false` beradi, `if` kerak emas.",
        "Funksiyani oddiy qiymat kabi uzatish va ichkarida chaqirish mumkin: `fn(value)`. Ikki marta: `fn(fn(value))`.",
      ],
      starter:
        "const isAdult = (age) => {\n  // Kodingiz\n};\n\nfunction applyTwice(fn, value) {\n  // Kodingiz\n}\n",
      solution: `const isAdult = (age) => age >= 18;

function applyTwice(fn, value) {
  return fn(fn(value));
}
`,
      tests: [
        { name: "17 yosh — hali voyaga yetmagan", code: "expect(isAdult(17)).toBe(false);" },
        { name: "18 yosh — endi voyaga yetgan", code: "expect(isAdult(18)).toBe(true);" },
        {
          name: "applyTwice sonlarni qoʻshadi",
          code: "expect(applyTwice((x) => x + 3, 1)).toBe(7);",
        },
        {
          name: "applyTwice satrlar bilan ham ishlaydi",
          code: 'expect(applyTwice((s) => s + "!", "Hoy")).toBe("Hoy!!");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Funksiyalar nima uchun kerak?",
      options: [
        "Sahifadagi matnni bezash uchun",
        "Amalni bir marta tasvirlab, undan koʻp marta foydalanish uchun",
        "Kod tezroq bajarilishi uchun",
        "Qiymatlarni brauzerda saqlash uchun",
      ],
      correct: 1,
      explanation:
        "Funksiya — nomlangan kod bloki. U nusxa koʻchirishdan qutqaradi va xatti-harakatni bitta joyda oʻzgartirish imkonini beradi.",
    },
    {
      prompt: "`return` soʻzi yoʻq funksiya nimani qaytaradi?",
      options: ["`0`", "Boʻsh satrni", "`undefined`", "`null`"],
      correct: 2,
      explanation:
        "Natija ochiq koʻrsatilmagan boʻlsa, funksiya `undefined` degan maxsus qiymatni, yaʼni “hech narsa”ni qaytaradi.",
    },
    {
      prompt: "Funksiya parametri nima?",
      options: [
        "Funksiyaning nomi",
        "Qavs ichidagi, uzatilgan qiymat tushadigan oʻzgaruvchi",
        "Funksiya qaytaradigan natija",
        "Funksiyaga yozilgan izoh",
      ],
      correct: 1,
      explanation:
        "`function add(a, b)` yozuvidagi `a` va `b` — parametrlar. `add(2, 3)` deb chaqirganingizda parametrlarga 2 va 3 qiymatlari tegadi (ular argumentlar deb ataladi).",
    },
    {
      prompt:
        "Kod nimani chiqaradi?\n```\nfunction f() {\n  const secret = 5;\n}\nf();\nconsole.log(secret);\n```",
      options: ["`5`", "`undefined`", "Xatoni: `secret` nomi topilmadi", "`null`"],
      correct: 2,
      explanation:
        "Funksiya ichida eʼlon qilingan oʻzgaruvchi faqat uning ichida yashaydi. Tashqaridan u koʻrinmaydi: bu koʻrinish sohasi deb ataladi.",
    },
    {
      prompt: "Qaysi yozuv sonni ikkiga koʻpaytiradigan strelkali funksiya?",
      options: [
        "`const double = n => n * 2;`",
        "`const double = n -> n * 2;`",
        "`function => double(n) { n * 2 }`",
        "`double(n) => return n * 2;`",
      ],
      correct: 0,
      explanation:
        "Avval parametrlar, keyin `=>` strelkasi, soʻng natija keladi. Tanada bitta ifoda boʻlsa, `return` yozish shart emas.",
    },
  ],
};
