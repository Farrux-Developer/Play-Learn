import type { Lesson } from "@/content/schema";

const stackCode = `class Stack {
  #items = [];

  push(value) {
    this.#items.push(value);
  }

  pop() {
    return this.#items.pop();
  }

  peek() {
    return this.#items[this.#items.length - 1];
  }

  get size() {
    return this.#items.length;
  }
}
`;

export const dataStructures: Lesson = {
  id: "backend-data-structures",
  slug: "data-structures",
  title: "Stek, navbat va xesh-jadval",
  summary:
    "Har bir server ilovasida uchraydigan uchta tuzilma va ular nima uchun oʻylab topilgani.",
  minutes: 55,
  tasks: [
    {
      id: "backend-data-structures-1",
      type: "code",
      language: "javascript",
      title: "Stekni oʻz qoʻlimiz bilan yasaymiz",
      prompt: `**Stek** likopchalar taxlami kabi “oxirgi kirgan — birinchi chiqadi” tamoyili boʻyicha ishlaydi. Quyidagi metodlarga ega \`Stack\` klassini yozing:
- \`push(value)\` — qiymatni ustiga qoʻyish;
- \`pop()\` — ustki qiymatni olib, qaytarish (boʻsh stek uchun — \`undefined\`);
- \`peek()\` — ustki qiymatni olmasdan qaytarish (boʻsh stek uchun — \`undefined\`);
- hamda \`size\` xossasi — stekda nechta qiymat borligi.

Qiymatlarni klass ichidagi oddiy massivda saqlash mumkin.`,
      hints: [
        "Konstruktorda yoki klass maydoni sifatida massiv oching: `#items = [];` (panjara belgisi maydonni xususiy qiladi).",
        "Massivda kerakli metodlar allaqachon bor: `push` va `pop` massivning oxiri bilan ishlaydi.",
        "`size` xossasi getter sifatida eʼlon qilinadi: `get size() { return … }`.",
      ],
      starter: "class Stack {\n  // Kodingiz\n}\n",
      solution: stackCode,
      tests: [
        {
          name: "Oxirgi kirgan — birinchi chiqadi",
          code: "const stack = new Stack(); stack.push(1); stack.push(2); stack.push(3); expect(stack.pop()).toBe(3); expect(stack.pop()).toBe(2); expect(stack.pop()).toBe(1);",
        },
        {
          name: "peek ustkisini olmasdan koʻrsatadi",
          code: "const stack = new Stack(); stack.push('a'); stack.push('b'); expect(stack.peek()).toBe('b'); expect(stack.size).toBe(2);",
        },
        {
          name: "Boʻsh stek: pop va peek undefined beradi, size nolga teng",
          code: "const stack = new Stack(); expect(stack.pop()).toBeUndefined(); expect(stack.peek()).toBeUndefined(); expect(stack.size).toBe(0);",
        },
      ],
    },
    {
      id: "backend-data-structures-2",
      type: "code",
      language: "javascript",
      title: "Toʻgʻri qavslar",
      prompt: `\`Stack\` klassi tayyor. \`isBalanced(text)\` funksiyasini yozing: matndagi barcha \`()\`, \`[]\`, \`{}\` qavslari toʻgʻri va toʻgʻri tartibda
yopilgan boʻlsa, funksiya \`true\`, aks holda \`false\` qaytaradi. Qolgan belgilarga eʼtibor bermang.
Maslahat: ochuvchi qavslarni stekka qoʻying, yopuvchi qavsda esa stek tepasida uning jufti turganini tekshiring.`,
      hints: [
        'Juftliklar: `const pairs = { ")": "(", "]": "[", "}": "{" };`.',
        "Ochuvchi qavs — `stack.push(symbol)`. Yopuvchi qavs — `stack.pop()` uning juftini qaytarishi kerak; aks holda darhol `return false`.",
        "Oxirida stek boʻsh boʻlishi kerak: `stack.size === 0`.",
      ],
      starter: `${stackCode}
function isBalanced(text) {
  // true yoki false ni qaytaring
}
`,
      solution: `${stackCode}
function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = new Stack();

  for (const symbol of text) {
    if (symbol === "(" || symbol === "[" || symbol === "{") {
      stack.push(symbol);
    } else if (symbol in pairs) {
      if (stack.pop() !== pairs[symbol]) return false;
    }
  }

  return stack.size === 0;
}
`,
      tests: [
        {
          name: "Toʻgʻri ichma-ich joylashuv",
          code: 'expect(isBalanced("(a[b]{c})")).toBe(true);',
        },
        {
          name: "Qavslar chalkashgan",
          code: 'expect(isBalanced("(]")).toBe(false); expect(isBalanced("{[}]")).toBe(false);',
        },
        {
          name: "Yopuvchi qavs yetishmaydi yoki ortiqcha",
          code: 'expect(isBalanced("((")).toBe(false); expect(isBalanced("())")).toBe(false); expect(isBalanced(")(")).toBe(false);',
        },
        {
          name: "Qavssiz matn va boʻsh satr",
          code: 'expect(isBalanced("salom")).toBe(true); expect(isBalanced("")).toBe(true);',
        },
      ],
    },
    {
      id: "backend-data-structures-3",
      type: "code",
      language: "javascript",
      title: "Xizmat koʻrsatish navbati",
      prompt: `**Navbat** kassadagi kabi “birinchi kirgan — birinchi chiqadi” tamoyili boʻyicha ishlaydi. Quyidagilarga ega \`Queue\` klassini yozing:
- \`enqueue(value)\` — navbat oxiriga turish;
- \`dequeue()\` — navbatdagi birinchisini qaytarish va uni olib tashlash (boʻsh navbat uchun — \`undefined\`);
- \`peek()\` — birinchisini olib tashlamasdan koʻrish (boʻsh navbat uchun — \`undefined\`);
- \`size\` xossasi — navbatda nechta element borligi.`,
      hints: [
        "Massiv mos keladi: oxiriga `push` bilan qoʻshiladi, boshidan `shift` bilan olinadi.",
        "Boʻsh massivda `shift()` oʻzi `undefined` qaytaradi, birinchisini olib tashlamasdan esa `items[0]` koʻrsatadi.",
      ],
      starter: "class Queue {\n  // Kodingiz\n}\n",
      solution: `class Queue {
  #items = [];

  enqueue(value) {
    this.#items.push(value);
  }

  dequeue() {
    return this.#items.shift();
  }

  peek() {
    return this.#items[0];
  }

  get size() {
    return this.#items.length;
  }
}
`,
      tests: [
        {
          name: "Birinchi kirgan — birinchi chiqadi",
          code: "const queue = new Queue(); queue.enqueue('a'); queue.enqueue('b'); queue.enqueue('c'); expect(queue.dequeue()).toBe('a'); expect(queue.dequeue()).toBe('b'); expect(queue.size).toBe(1);",
        },
        {
          name: "peek birinchisini olib tashlamasdan koʻrsatadi",
          code: "const queue = new Queue(); queue.enqueue(10); queue.enqueue(20); expect(queue.peek()).toBe(10); expect(queue.size).toBe(2);",
        },
        {
          name: "Boʻsh navbat",
          code: "const queue = new Queue(); expect(queue.dequeue()).toBeUndefined(); expect(queue.peek()).toBeUndefined(); expect(queue.size).toBe(0);",
        },
      ],
    },
    {
      id: "backend-data-structures-4",
      type: "code",
      language: "javascript",
      title: "Soʻzlar chastotasi",
      prompt: `\`wordFrequency(text)\` funksiyasini yozing: u har bir soʻz necha marta uchrashini sanaydi (katta-kichik harflar farqlanmaydi; soʻz — harflar
va raqamlar ketma-ketligi) va soni kamayishi tartibida, sonlar teng boʻlsa — alifbo tartibida saralangan \`[soʻz, soni]\` juftliklari
massivini qaytaradi. Sanash uchun \`Map\` dan foydalaning: kalit — soʻz, qiymat — hisoblagich.`,
      hints: [
        "Soʻzlar: `text.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean)`.",
        "Hisoblagich: `counts.set(word, (counts.get(word) ?? 0) + 1);`.",
        "`Map` dagi juftliklar: `[...counts]` yoki `Array.from(counts)`. Saralash: `(a, b) => b[1] - a[1] || a[0].localeCompare(b[0])`.",
      ],
      starter:
        "function wordFrequency(text) {\n  // [soʻz, soni] juftliklari massivini qaytaring\n}\n",
      solution: `function wordFrequency(text) {
  const words = text.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
`,
      tests: [
        {
          name: "Soʻzlarni sanaydi va chastotasi boʻyicha saralaydi",
          code: 'expect(wordFrequency("Mushuk va it. Mushuk va tipratikan! Mushuk")).toEqual([["mushuk", 3], ["va", 2], ["it", 1], ["tipratikan", 1]]);',
        },
        {
          name: "Katta-kichik harflarning farqi yoʻq",
          code: 'expect(wordFrequency("Ha ha HA yoʻq")).toEqual([["ha", 3], ["yoʻq", 1]]);',
        },
        { name: "Boʻsh matn", code: 'expect(wordFrequency("")).toEqual([]);' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Stek qaysi tamoyil boʻyicha ishlaydi?",
      options: [
        "Oxirgi kirgan — birinchi chiqadi",
        "Birinchi kirgan — birinchi chiqadi",
        "Tasodifiy element birinchi chiqadi",
        "Elementlar oʻsish tartibida chiqadi",
      ],
      correct: 0,
      explanation:
        "Likopchalar taxlami kabi: ustiga qoʻyasiz, ustidan olasiz. Stek, masalan, “Orqaga” tugmasi va funksiya chaqiruvlarini kuzatib borish uchun ishlatiladi.",
    },
    {
      prompt: "Server tizimlarida navbat nima uchun kerak?",
      options: [
        "Yuklama keskin oshganda topshiriqlarni yoʻqotmasdan, kelish tartibida bajarish uchun",
        "Maʼlumotlarni tez izlash uchun",
        "Parollarni saqlash uchun",
        "Massivlarni saralash uchun",
      ],
      correct: 0,
      explanation:
        "Topshiriqlar navbati (masalan, xat yuborish yoki videoni qayta ishlash) yuklamani tekislaydi: soʻrovlar yoʻqolmaydi, ishchi jarayonlar esa ularni bittadan oladi.",
    },
    {
      prompt: "Map yoki Set da “kalit bormi” tekshiruvining murakkabligi qanday?",
      options: ["Oʻrtacha O(1)", "O(n)", "O(n²)", "O(log n)"],
      correct: 0,
      explanation:
        "Xesh-jadval kalit boʻyicha qiymat qayerda yotganini darhol hisoblaydi va hammasini birma-bir koʻrib chiqmaydi. Shuning uchun Map va Set yechimlarni tez-tez tezlashtiradi.",
    },
    {
      prompt: "Xesh-jadval qanday ishlaydi?",
      options: [
        "Funksiya kalitni songa aylantiradi, bu son esa qiymat qaysi “katakda” yotganini koʻrsatadi",
        "Barcha qiymatlar saralangan roʻyxatda yotadi",
        "Kalitlar daraxtda alifbo tartibida saqlanadi",
        "Qiymatlar birma-bir koʻrib chiqib izlanadi",
      ],
      correct: 0,
      explanation:
        "Xesh-funksiya kalitni katak raqamiga “siqadi”. Ikki kalit bitta katakka tushsa (kolliziya), ular yonma-yon roʻyxat qilib saqlanadi.",
    },
    {
      prompt: '`isBalanced("(()")` stek orqali tekshirilganda nima boʻladi?',
      options: [
        "Oxirida stekda bitta ochuvchi qavs qoladi, demak, javob `false`",
        "Javob `true`",
        "Bajarilish xatosi boʻladi",
        "Stek toʻlib ketadi",
      ],
      correct: 0,
      explanation:
        "Ikkita ochuvchi qavs qoʻyildi, bittasi yopildi: bittasi juftsiz qoldi. Oxirida stekning boʻsh boʻlishi — qavslar toʻgʻriligining sharti.",
    },
  ],
};
