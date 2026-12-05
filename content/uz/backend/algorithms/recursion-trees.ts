import type { Lesson } from "@/content/schema";

export const recursionTrees: Lesson = {
  id: "backend-recursion-trees",
  slug: "recursion-trees",
  title: "Rekursiya, daraxtlar va graflar",
  summary:
    "Funksiya oʻzini oʻzi qanday chaqiradi, daraxtlar va aloqalar tarmoqlari qanday tuzilgan va eng qisqa yoʻl qanday topiladi.",
  minutes: 60,
  tasks: [
    {
      id: "backend-recursion-trees-1",
      type: "code",
      language: "javascript",
      title: "Faktorial",
      prompt: `\`n\` sonining faktoriali (\`n!\` deb yoziladi) — 1 dan \`n\` gacha boʻlgan barcha butun sonlar koʻpaytmasi: \`5! = 5 · 4 · 3 · 2 · 1 = 120\`.
Uni **rekursiv** hisoblash qulay: \`n! = n · (n − 1)!\`, \`0! = 1\` va \`1! = 1\`. \`factorial(n)\` funksiyasini sikllarsiz yozing:
funksiya oʻzini oʻzi chaqirishi kerak.`,
      hints: [
        "Avval rekursiya toʻxtaydigan **bazaviy holatni** yozing: `if (n <= 1) return 1;`.",
        "Soʻng **rekursiya qadamini**: `return n * factorial(n - 1);`.",
      ],
      starter: "function factorial(n) {\n  // Kodingiz\n}\n",
      solution: `function factorial(n) {
  if (n <= 1) return 1;

  return n * factorial(n - 1);
}
`,
      tests: [
        { name: "5! = 120", code: "expect(factorial(5)).toBe(120);" },
        {
          name: "0! va 1! birga teng",
          code: "expect(factorial(0)).toBe(1); expect(factorial(1)).toBe(1);",
        },
        { name: "10! = 3 628 800", code: "expect(factorial(10)).toBe(3628800);" },
      ],
    },
    {
      id: "backend-recursion-trees-2",
      type: "code",
      language: "javascript",
      title: "Ichma-ich roʻyxatlarni yoyamiz",
      prompt: `\`flatten(nested)\` funksiyasini yozing: u istalgan chuqurlikdagi ichma-ich massivni yassi massivga aylantiradi. Masalan,
\`flatten([1, [2, [3, [4]], 5]])\` \`[1, 2, 3, 4, 5]\` ni beradi. Tayyor \`flat\` va \`flat(Infinity)\` metodlaridan foydalanish mumkin emas:
rekursiya bilan yeching — element oʻzi massiv boʻlsa, uni shu funksiyaning oʻzi bilan yoying.`,
      hints: [
        "Element massivmi-yoʻqmi, shunday tekshiriladi: `Array.isArray(item)`.",
        "Natijani massivda toʻplang: ichma-ich element uchun `...flatten(item)` ni, oddiy element uchun — elementning oʻzini qoʻshing.",
      ],
      starter: "function flatten(nested) {\n  // Kodingiz\n}\n",
      solution: `function flatten(nested) {
  const result = [];
  for (const item of nested) {
    if (Array.isArray(item)) result.push(...flatten(item));
    else result.push(item);
  }

  return result;
}
`,
      tests: [
        {
          name: "Istalgan chuqurlikni yoyadi",
          code: "expect(flatten([1, [2, [3, [4]], 5]])).toEqual([1, 2, 3, 4, 5]);",
        },
        {
          name: "Yassi massiv oʻzgarmaydi",
          code: "expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);",
        },
        {
          name: "Boʻsh ichki massivlar yoʻqoladi",
          code: "expect(flatten([[], [[]], 7])).toEqual([7]);",
        },
        {
          name: "Satrlar harflarga boʻlinib ketmaydi",
          code: 'expect(flatten(["ab", ["cd"]])).toEqual(["ab", "cd"]);',
        },
      ],
    },
    {
      id: "backend-recursion-trees-3",
      type: "code",
      language: "javascript",
      title: "Daraxt: chuqurlik va yigʻindi",
      prompt: `Ikkilik daraxt — \`{ value, left, right }\` koʻrinishidagi tugunlar; bunda \`left\` va \`right\` — xuddi shunday tugunlar yoki \`null\` (shox yoʻq).
Ikkita rekursiv funksiya yozing:
- \`treeDepth(node)\` — daraxt chuqurligi: ildizdan pastga boradigan eng uzun yoʻlda nechta tugun borligi (boʻsh daraxtda, yaʼni \`null\` da — 0);
- \`sumTree(node)\` — daraxtdagi barcha \`value\` qiymatlarining yigʻindisi (boʻsh daraxtda — 0).`,
      hints: [
        "Ikkalasi uchun bazaviy holat: `if (node === null) return 0;`.",
        "Chuqurlik — 1 ga chap va oʻng shoxlar chuqurligining kattasi qoʻshiladi: `1 + Math.max(treeDepth(node.left), treeDepth(node.right))`.",
        "Yigʻindi — tugunning qiymati va ikkala shoxning yigʻindilari.",
      ],
      starter:
        "function treeDepth(node) {\n  // Kodingiz\n}\n\nfunction sumTree(node) {\n  // Kodingiz\n}\n",
      solution: `function treeDepth(node) {
  if (node === null) return 0;

  return 1 + Math.max(treeDepth(node.left), treeDepth(node.right));
}

function sumTree(node) {
  if (node === null) return 0;

  return node.value + sumTree(node.left) + sumTree(node.right);
}
`,
      tests: [
        {
          name: "Besh tugunli daraxtning chuqurligi va yigʻindisi",
          code: "const tree = { value: 1, left: { value: 2, left: { value: 4, left: null, right: null }, right: null }, right: { value: 3, left: null, right: { value: 5, left: null, right: null } } }; expect(treeDepth(tree)).toBe(3); expect(sumTree(tree)).toBe(15);",
        },
        {
          name: "Yakka tugun",
          code: "const leaf = { value: 7, left: null, right: null }; expect(treeDepth(leaf)).toBe(1); expect(sumTree(leaf)).toBe(7);",
        },
        {
          name: "Boʻsh daraxt",
          code: "expect(treeDepth(null)).toBe(0); expect(sumTree(null)).toBe(0);",
        },
      ],
    },
    {
      id: "backend-recursion-trees-4",
      type: "code",
      language: "javascript",
      title: "Tarmoqdagi eng qisqa yoʻl",
      prompt: `Graf aloqalarni tasvirlaydi: kalitlar — tugunlar, qiymatlar esa — qoʻshnilar massivlari. Masalan,
\`{ A: ["B", "C"], B: ["D"], C: ["D"], D: [] }\`. \`shortestPath(graph, from, to)\` funksiyasini yozing: \`from\` va \`to\` tugunlari orasidagi
**eng kam qirralar sonini**, yoʻl boʻlmasa — \`-1\` ni qaytaring. **Eniga** aylanib chiqishdan foydalaning: “tugun va masofa” juftliklaridan iborat navbat
hamda tashrif buyurilgan tugunlar toʻplami.`,
      hints: [
        "Navbat — oddiy massiv: birinchi elementni `shift()` metodi bilan oling, oxiriga `push` bilan qoʻshing.",
        "`queue = [[from, 0]]` va `visited = new Set([from])` dan boshlang.",
        "Hali tashrif buyurilmagan har bir qoʻshnini `visited` ga va masofasi 1 ga katta qilib navbatga qoʻshing.",
      ],
      starter:
        "function shortestPath(graph, from, to) {\n  // Qirralar sonini yoki -1 ni qaytaring\n}\n",
      solution: `function shortestPath(graph, from, to) {
  const queue = [[from, 0]];
  const visited = new Set([from]);

  while (queue.length > 0) {
    const [node, distance] = queue.shift();
    if (node === to) return distance;

    for (const neighbour of graph[node] ?? []) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push([neighbour, distance + 1]);
      }
    }
  }

  return -1;
}
`,
      tests: [
        {
          name: "Oraliq tugun orqali oʻtadigan yoʻl",
          code: 'const graph = { A: ["B", "C"], B: ["D"], C: ["D"], D: [] }; expect(shortestPath(graph, "A", "D")).toBe(2);',
        },
        {
          name: "Bir nechta yoʻldan eng qisqasini tanlaydi",
          code: 'const graph = { A: ["B", "E"], B: ["C"], C: ["D"], D: [], E: ["D"] }; expect(shortestPath(graph, "A", "D")).toBe(2);',
        },
        {
          name: "Oʻzigacha boʻlgan yoʻl — 0",
          code: 'expect(shortestPath({ A: ["B"], B: [] }, "A", "A")).toBe(0);',
        },
        {
          name: "Yoʻl yoʻq — minus bir",
          code: 'expect(shortestPath({ A: ["B"], B: [], C: [] }, "A", "C")).toBe(-1);',
        },
        {
          name: "Sikllar qidiruvni cheksiz aylantirmaydi",
          code: 'const graph = { A: ["B"], B: ["A", "C"], C: ["A"] }; expect(shortestPath(graph, "A", "C")).toBe(2); expect(shortestPath(graph, "C", "X")).toBe(-1);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Rekursiya nima?",
      options: [
        "Funksiya masalani uning soddaroq qismi uchun oʻzini oʻzi chaqirib yechadigan usul",
        "`for` siklining alohida turi",
        "Dastur qotib qoladigan xato",
        "Maʼlumotlarni daraxtda saqlash usuli",
      ],
      correct: 0,
      explanation:
        "Rekursiya masalani xuddi shunday, lekin kichikroq masalaga keltiradi: n ning faktoriali eng oddiy holatga yetguncha n − 1 ning faktoriali orqali ifodalanadi.",
    },
    {
      prompt: "Har qanday rekursiv funksiyada nima albatta boʻlishi kerak?",
      options: [
        "Funksiya oʻzini chaqirishdan toʻxtaydigan bazaviy holat",
        "`while` sikli",
        "Global oʻzgaruvchi",
        "Ikkinchi parametr",
      ],
      correct: 0,
      explanation:
        "Bazaviy holat boʻlmasa, chaqiruvlar chaqiruvlar stekining xotirasi tugaguncha cheksiz davom etadi (“stek toʻlib ketishi” xatosi).",
    },
    {
      prompt: "Daraxt roʻyxatdan nimasi bilan farq qiladi?",
      options: [
        "Tugunning bir nechta avlodi boʻlishi mumkin va maʼlumotlar shoxlanadi",
        "Daraxtda sonlarni saqlab boʻlmaydi",
        "Daraxt doim saralangan",
        "Daraxtda ildiz yoʻq",
      ],
      correct: 0,
      explanation:
        "Daraxt — bu iyerarxiya: fayl tizimi, HTML sahifa tuzilishi, mundarija. Rekursiya daraxtlarni aylanib chiqish uchun juda mos keladi.",
    },
    {
      prompt: "Grafni eniga aylanib chiqish uchun qaysi maʼlumotlar tuzilmasi ishlatiladi?",
      options: ["Navbat", "Stek", "Graf oʻrniga xesh-jadval", "Saralangan massiv"],
      correct: 0,
      explanation:
        "Navbat tugunlarni kelish tartibida qayta ishlaydi, shuning uchun yaqin qoʻshnilar uzoqdagilardan oldin aylanib chiqiladi. Chuqurlikka aylanib chiqish uchun stek (yoki rekursiya) olinadi.",
    },
    {
      prompt: "Grafni aylanib chiqishda tashrif buyurilgan tugunlar toʻplami nima uchun saqlanadi?",
      options: [
        "Cheksiz aylanib yurmaslik va tugunni ikki marta qayta ishlamaslik uchun",
        "Tugunlarni saralash uchun",
        "Masofalarni kamaytirish uchun",
        "Qirralar sonini hisoblash uchun",
      ],
      correct: 0,
      explanation:
        "Graflarda sikllar boʻladi (A → B → A). Tashrif buyurilgan tugunlar belgilanmasa, aylanib chiqish abadiy aylanib yurar edi.",
    },
  ],
};
