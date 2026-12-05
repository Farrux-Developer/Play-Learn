import type { Lesson } from "@/content/schema";

const mergeCode = `function merge(left, right) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }

  return [...result, ...left.slice(i), ...right.slice(j)];
}
`;

export const sorting: Lesson = {
  id: "backend-sorting",
  slug: "sorting",
  title: "Saralash",
  summary:
    "Maʼlumotlarni qanday tartiblash mumkin: sekin pufakcha, tez birlashtirish va taqqoslash funksiyali ichki saralash.",
  minutes: 55,
  tasks: [
    {
      id: "backend-sorting-1",
      type: "code",
      language: "javascript",
      title: "Pufakcha usulida saralash",
      prompt: `\`bubbleSort(items)\` funksiyasini yozing: u dastlabki massivni oʻzgartirmasdan, oʻsish tartibidagi **yangi** sonlar massivini qaytaradi.
Gʻoya: massiv boʻylab yurib, qoʻshnilarni solishtiring va chapdagisi oʻngdagisidan katta boʻlsa, oʻrinlarini almashtiring. Har bir oʻtishdan soʻng
eng katta son oxiriga “qalqib chiqadi”. Almashtirishlar boʻlayotgan ekan, takrorlang.`,
      hints: [
        "Avval massivdan nusxa oling: `const result = [...items];` va nusxa bilan ishlang.",
        "Qoʻshnilarni almashtirish: `[result[i], result[i + 1]] = [result[i + 1], result[i]];`.",
        "`let swapped = true;` ni eʼlon qiling va `swapped` rost ekan, tashqi siklni takrorlang: oʻtishdan oldin `false`, almashtirishda esa `true` qoʻying.",
      ],
      starter: "function bubbleSort(items) {\n  // Yangi saralangan massivni qaytaring\n}\n",
      solution: `function bubbleSort(items) {
  const result = [...items];
  let swapped = true;

  while (swapped) {
    swapped = false;
    for (let i = 0; i < result.length - 1; i++) {
      if (result[i] > result[i + 1]) {
        [result[i], result[i + 1]] = [result[i + 1], result[i]];
        swapped = true;
      }
    }
  }

  return result;
}
`,
      tests: [
        {
          name: "Oʻsish tartibida saralaydi",
          code: "expect(bubbleSort([5, 2, 9, 1, 5, 6])).toEqual([1, 2, 5, 5, 6, 9]);",
        },
        {
          name: "Saralangan massiv oʻzgarmaydi",
          code: "expect(bubbleSort([1, 2, 3])).toEqual([1, 2, 3]);",
        },
        {
          name: "Boʻsh va bir elementli massivlar",
          code: "expect(bubbleSort([])).toEqual([]); expect(bubbleSort([7])).toEqual([7]);",
        },
        {
          name: "Dastlabki massiv oʻzgarmaydi",
          code: "const data = [3, 1, 2]; bubbleSort(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "backend-sorting-2",
      type: "code",
      language: "javascript",
      title: "Ikkita saralangan roʻyxatni birlashtirish",
      prompt: `Tez saralashlar oddiy amalga tayanadi: **allaqachon saralangan** ikki massivni bitta saralangan massivga birlashtirish.
\`merge(left, right)\` funksiyasini yozing: har bir massiv uchun bittadan koʻrsatkich oching, har qadamda ikkita joriy elementdan
kichigini oling va tegishli koʻrsatkichni suring; massivlardan biri tugagach, ikkinchisining qolganini qoʻshib yozing.
Teng boʻlsa, elementni \`left\` dan oling.`,
      hints: [
        "Koʻrsatkichlar: `let i = 0; let j = 0;`. Ikkalasi ham oʻz massivining uzunligidan kichik ekan, sikl davom etadi.",
        "Qoldiqlar: `left.slice(i)` va `right.slice(j)` — ulardan biri boʻsh boʻladi.",
      ],
      starter: "function merge(left, right) {\n  // Yangi saralangan massivni qaytaring\n}\n",
      solution: mergeCode,
      tests: [
        {
          name: "Navbatlashib keladigan qiymatlar",
          code: "expect(merge([1, 4, 7], [2, 3, 9])).toEqual([1, 2, 3, 4, 7, 9]);",
        },
        {
          name: "Roʻyxatlardan biri boʻsh",
          code: "expect(merge([], [1, 2])).toEqual([1, 2]); expect(merge([5], [])).toEqual([5]);",
        },
        {
          name: "Takrorlanuvchi qiymatlar",
          code: "expect(merge([1, 2, 2], [2, 3])).toEqual([1, 2, 2, 2, 3]);",
        },
        {
          name: "Dastlabki massivlar oʻzgarmaydi",
          code: "const a = [1, 3]; const b = [2]; merge(a, b); expect(a).toEqual([1, 3]); expect(b).toEqual([2]);",
        },
      ],
    },
    {
      id: "backend-sorting-3",
      type: "code",
      language: "javascript",
      title: "Birlashtirib saralash",
      prompt: `\`merge\` funksiyasi tayyor. \`mergeSort(items)\` funksiyasini yozing: elementlar bittadan koʻp boʻlmasa, massiv nusxasini qaytaring;
aks holda massivni ikkiga **boʻling**, har bir yarmini shu funksiyaning oʻzi bilan **saralang** (rekursiya), natijalarni esa
\`merge\` orqali **birlashtiring**. Murakkabligi — O(n log n): boʻlishlar log n ga yaqin, har bir darajadagi birlashtirish esa O(n) turadi.`,
      hints: [
        "Oʻrta: `const middle = Math.floor(items.length / 2);`, yarimlar: `items.slice(0, middle)` va `items.slice(middle)`.",
        "Bazaviy holat (rekursiya toʻxtaydigan payt): 0 yoki 1 ta elementli massiv allaqachon saralangan.",
      ],
      starter: `${mergeCode}
function mergeSort(items) {
  // Yangi saralangan massivni qaytaring
}
`,
      solution: `${mergeCode}
function mergeSort(items) {
  if (items.length <= 1) return [...items];

  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle));
  const right = mergeSort(items.slice(middle));

  return merge(left, right);
}
`,
      tests: [
        {
          name: "Kichik massivni saralaydi",
          code: "expect(mergeSort([8, 3, 5, 1, 9, 2])).toEqual([1, 2, 3, 5, 8, 9]);",
        },
        {
          name: "Boʻsh va bir elementli massivlar",
          code: "expect(mergeSort([])).toEqual([]); expect(mergeSort([4])).toEqual([4]);",
        },
        {
          name: "Mingta sonni uddalaydi va natijasi ichki saralash bilan mos keladi",
          code: "let seed = 7; const data = Array.from({ length: 1000 }, () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % 500; }); expect(mergeSort(data)).toEqual([...data].sort((a, b) => a - b));",
        },
        {
          name: "Dastlabki massiv oʻzgarmaydi",
          code: "const data = [3, 1, 2]; mergeSort(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "backend-sorting-4",
      type: "code",
      language: "javascript",
      title: "Odamlarni saralash",
      prompt: `Haqiqiy dasturlarda sonlar emas, yozuvlar saralanadi. \`sortPeople(people)\` funksiyasini yozing: \`{ name, age }\` obyektlari
massividan yoshi boʻyicha kichikdan kattaga, bir xil yoshdagilar esa ismi boʻyicha alifbo tartibida joylashgan **yangi** massivni
qaytaring. Taqqoslash funksiyali ichki \`sort\` metodidan foydalaning.`,
      hints: [
        "Taqqoslash funksiyasi ikkita element oladi va manfiy son, nol yoki musbat son qaytaradi: `(a, b) => a.age - b.age`.",
        "Yosh bir xil boʻlsa (ayirma 0), ismlarni solishtiring: `a.name.localeCompare(b.name)`. Ularni `||` orqali birlashtirish mumkin.",
        "`sort` metodi massivni joyida oʻzgartiradi, shuning uchun avval nusxa oling: `[...people]`.",
      ],
      starter: "function sortPeople(people) {\n  // Yangi saralangan massivni qaytaring\n}\n",
      solution: `function sortPeople(people) {
  return [...people].sort((a, b) => a.age - b.age || a.name.localeCompare(b.name));
}
`,
      tests: [
        {
          name: "Avval yoshi, keyin ismi boʻyicha",
          code: 'const people = [{ name: "Vali", age: 30 }, { name: "Anvar", age: 25 }, { name: "Bobur", age: 30 }, { name: "Gulnoza", age: 20 }]; expect(sortPeople(people).map((p) => p.name)).toEqual(["Gulnoza", "Anvar", "Bobur", "Vali"]);',
        },
        {
          name: "Dastlabki massiv oʻzgarmaydi",
          code: 'const people = [{ name: "B", age: 2 }, { name: "A", age: 1 }]; sortPeople(people); expect(people[0].name).toBe("B");',
        },
        { name: "Boʻsh massiv", code: "expect(sortPeople([])).toEqual([]);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Pufakcha usulida saralashning eng yomon holatdagi murakkabligi qanday?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
      correct: 2,
      explanation:
        "n ta elementning har biri uchun deyarli n ta taqqoslash kerak boʻlishi mumkin. Shuning uchun pufakcha oʻrganish va mitti massivlar uchun yaraydi, lekin katta maʼlumotlar uchun emas.",
    },
    {
      prompt: "Ikkita saralangan massivni birlashtirish (merge) nima qiladi?",
      options: [
        "Ikkala massiv tugaguncha ikkita joriy elementdan kichigini oladi",
        "Massivni noldan qayta saralaydi",
        "Takrorlarni oʻchiradi",
        "Massivlarning oʻrnini almashtiradi",
      ],
      correct: 0,
      explanation:
        "Ikkala roʻyxat ham tartiblangani tufayli faqat ularning “boshlarini” solishtirish kifoya. Birlashtirish O(n) qadam oladi.",
    },
    {
      prompt: "Nega birlashtirib saralash O(n log n) vaqtda ishlaydi?",
      options: [
        "Massiv log n martaga yaqin ikkiga boʻlinadi, birlashtirishning har bir darajasida esa n ta element qayta ishlanadi",
        "Chunki u Set dan foydalanadi",
        "Chunki u elementlarni solishtirmaydi",
        "Chunki u faqat sonlar bilan ishlaydi",
      ],
      correct: 0,
      explanation:
        "Bu ikkilik qidiruvdagi mantiqning oʻzi (ikkiga boʻlish), faqat birlashtirishdagi chiziqli ishga koʻpaytirilgan.",
    },
    {
      prompt: "Taqqoslash funksiyasisiz `[10, 9, 1].sort()` chaqirilsa, nima boʻladi?",
      options: [
        "`[1, 10, 9]` chiqadi: sonlar satrlar kabi solishtiriladi",
        "`[1, 9, 10]` chiqadi",
        "`[10, 9, 1]` chiqadi",
        "Xato boʻladi",
      ],
      correct: 0,
      explanation:
        "Standart holatda `sort` qiymatlarni satrlarga aylantirib, alifbo boʻyicha solishtiradi, “10” esa “9” dan kichik, chunki “1” “9” dan kichik. Sonlar uchun doim `(a, b) => a - b` ni bering.",
    },
    {
      prompt: "“Barqaror” saralash nimani anglatadi?",
      options: [
        "Kalitlari teng elementlar avvalgi nisbiy tartibini saqlaydi",
        "Saralash hech qachon xato bilan toʻxtamaydi",
        "Saralash xotiradan foydalanmaydi",
        "Saralash doim bir xil tez",
      ],
      correct: 0,
      explanation:
        "Bu bir nechta belgi boʻyicha saralashda muhim: avval ism boʻyicha, soʻng (barqaror tarzda) yosh boʻyicha — bir xil yoshdagi odamlar ism boʻyicha tartiblanganicha qoladi. Zamonaviy brauzerlardagi ichki `sort` barqaror.",
    },
  ],
};
