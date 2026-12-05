import type { Lesson } from "@/content/schema";

// A small tea and coffee shop. Every task of the lesson works with it.
const shop = `
CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  product TEXT NOT NULL,
  category TEXT NOT NULL,
  city TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  sold_on TEXT NOT NULL
);
INSERT INTO sales (id, product, category, city, price, quantity, sold_on) VALUES
  (1, 'Koʻk choy', 'choy', 'Toshkent', 250, 4, '2026-03-02'),
  (2, 'Qora choy', 'choy', 'Buxoro', 180, 10, '2026-03-02'),
  (3, 'Espresso aralashmasi', 'qahva', 'Toshkent', 620, 2, '2026-03-03'),
  (4, 'Donli qahva', 'qahva', 'Xiva', 540, 3, '2026-03-04'),
  (5, 'Ulun', 'choy', 'Xiva', 390, 2, '2026-03-04'),
  (6, 'Kakao', 'kakao', 'Buxoro', 210, 6, '2026-03-05'),
  (7, 'Maydalangan qahva', 'qahva', 'Buxoro', 480, 5, '2026-03-05'),
  (8, 'Koʻk choy', 'choy', 'Buxoro', 250, 3, '2026-03-06'),
  (9, 'Kakao', 'kakao', 'Toshkent', 210, 1, '2026-03-06'),
  (10, 'Qora choy', 'choy', 'Xiva', 180, 7, '2026-03-07');
`;

export const filteringAggregation: Lesson = {
  id: "backend-filtering-aggregation",
  slug: "filtering-aggregation",
  title: "Filtrlash, saralash va agregatlar",
  summary:
    "Kerakli satrlarni qanday saralab olish, ularni tartiblash va guruhlar boʻyicha yakunlarni hisoblash mumkin.",
  minutes: 50,
  tasks: [
    {
      id: "backend-filtering-aggregation-1",
      type: "sql",
      title: "Qimmat choy",
      prompt: `\`sales\` jadvalida — kichik doʻkonning savdolari (jadval tavsifi — topshiriq ostida). “choy” toifasidagi, narxi **200 dan yuqori** boʻlgan
savdolarning \`product\` nomini va \`price\` narxini chiqaring. Avval eng qimmatlari; narxlar teng boʻlsa — nomi boʻyicha alifbo tartibida.`,
      hints: [
        "Shartlar `AND` soʻzi bilan birlashtiriladi: `WHERE category = 'choy' AND price > 200`.",
        "Bir nechta ustun boʻyicha saralash: `ORDER BY price DESC, product`.",
      ],
      setup: shop,
      starter: "SELECT product, price\nFROM sales\n",
      solution:
        "SELECT product, price FROM sales WHERE category = 'choy' AND price > 200 ORDER BY price DESC, product;",
      ordered: true,
    },
    {
      id: "backend-filtering-aggregation-2",
      type: "sql",
      title: "Doʻkon boʻyicha yakunlar",
      prompt: `Bitta soʻrov bilan **butun** jadval boʻyicha yakunlarni hisoblang: jami nechta dona sotilgan (\`quantity\` yigʻindisi) — \`total_qty\` ustuni
va umumiy tushum qancha — \`revenue\` ustuni (barcha savdolar boʻyicha \`price * quantity\` yigʻindisi). Natija — bitta satr.`,
      hints: [
        "`SUM(ustun)` barcha satrlardagi qiymatlarni qoʻshadi. Ichiga hisoblash qoʻyish mumkin: `SUM(price * quantity)`.",
        "Natija ustunlarining nomlarini `AS` orqali bering.",
      ],
      setup: shop,
      starter: "SELECT\nFROM sales\n",
      solution: "SELECT SUM(quantity) AS total_qty, SUM(price * quantity) AS revenue FROM sales;",
    },
    {
      id: "backend-filtering-aggregation-3",
      type: "sql",
      title: "Shaharlar boʻyicha tushum",
      prompt: `Tushumni (\`price * quantity\`) har bir shahar boʻyicha alohida hisoblang. Ustunlar: \`city\` va \`revenue\`.
Tushumi eng katta shaharlar birinchi boʻlsin.`,
      hints: [
        "Guruhlash: `GROUP BY city` — har bir shahar uchun bitta satr chiqadi, `SUM(…)` esa guruh ichidagi yakunni hisoblaydi.",
        "Taxallus boʻyicha saralash mumkin: `ORDER BY revenue DESC`.",
      ],
      setup: shop,
      starter: "SELECT city, \nFROM sales\n",
      solution:
        "SELECT city, SUM(price * quantity) AS revenue FROM sales GROUP BY city ORDER BY revenue DESC;",
      ordered: true,
    },
    {
      id: "backend-filtering-aggregation-4",
      type: "sql",
      title: "Xaridorgir toifalar",
      prompt: `**Kamida 10 dona** sotilgan toifalarni toping. Ustunlar: \`category\` va \`total_qty\` (jami dona).
Avval soni eng koʻp toifalar. Guruh yakuniga qoʻyiladigan shart \`WHERE\` da emas, \`HAVING\` da yoziladi.`,
      hints: [
        "`WHERE` satrlarni guruhlashdan **oldin**, `HAVING` esa guruhlarni hisoblashdan **keyin** saralab oladi: `HAVING SUM(quantity) >= 10`.",
        "Qismlar tartibi: `SELECT … FROM … GROUP BY … HAVING … ORDER BY …`.",
      ],
      setup: shop,
      starter: "SELECT category, SUM(quantity) AS total_qty\nFROM sales\nGROUP BY category\n",
      solution:
        "SELECT category, SUM(quantity) AS total_qty FROM sales GROUP BY category HAVING SUM(quantity) >= 10 ORDER BY total_qty DESC;",
      ordered: true,
    },
  ],
  quiz: [
    {
      prompt: "`WHERE price BETWEEN 100 AND 200` sharti nima qiladi?",
      options: [
        "Narxi 100 dan 200 gacha (ikkalasi ham kiradi) boʻlgan satrlarni saralab oladi",
        "Narxi qatʼiy 100 bilan 200 orasida boʻlgan satrlarni saralab oladi",
        "100 bilan 200 ni qoʻshadi",
        "Narxlarni 100 dan 200 gacha saralaydi",
      ],
      correct: 0,
      explanation:
        "`BETWEEN` ikkala chegarani ham oʻz ichiga oladi: 100 va 200 narxlari ham mos keladi.",
    },
    {
      prompt: "Qaysi shart narxi toʻldirilmagan (qiymati NULL) mahsulotlarni topadi?",
      options: [
        "`WHERE price IS NULL`",
        "`WHERE price = NULL`",
        "`WHERE price = 0`",
        "`WHERE price == ''`",
      ],
      correct: 0,
      explanation:
        "NULL — “qiymat nomaʼlum”. U bilan har qanday taqqoslash (`= NULL`) “ha” emas, “nomaʼlum” beradi. Tekshirish uchun maxsus `IS NULL` va `IS NOT NULL` soʻzlari bor.",
    },
    {
      prompt: "`HAVING` `WHERE` dan nimasi bilan farq qiladi?",
      options: [
        "`WHERE` satrlarni guruhlashdan oldin, `HAVING` esa guruhlarni yakunlar hisoblangandan keyin filtrlaydi",
        "Hech nimasi bilan: bular sinonimlar",
        "`HAVING` faqat matn bilan ishlaydi",
        "`WHERE` faqat sonlar bilan ishlaydi",
      ],
      correct: 0,
      explanation:
        "Guruh yakuni (masalan, `SUM(quantity)`) faqat guruhlashdan keyin paydo boʻladi, shuning uchun unga qoʻyiladigan shartni `WHERE` ga yozib boʻlmaydi — buning uchun `HAVING` bor.",
    },
    {
      prompt: "`SELECT COUNT(*) FROM sales` nimani qaytaradi?",
      options: [
        "Jadvaldagi satrlar sonini",
        "Barcha ustunlarning yigʻindisini",
        "Ustunlar sonini",
        "Jadvalning barcha satrlarini",
      ],
      correct: 0,
      explanation:
        "`COUNT(*)` satrlarni sanaydi, `GROUP BY` siz agregatli soʻrov esa yakun yozilgan bitta satrni qaytaradi.",
    },
    {
      prompt:
        "Quyidagi soʻrov nimani koʻrsatadi?\n```\nSELECT city, COUNT(*) AS n FROM sales GROUP BY city;\n```",
      options: [
        "Har bir shahar uchun — undagi savdolar sonini",
        "Barcha shaharlar boʻyicha savdolarning umumiy sonini bitta satrda",
        "Shaharlarni alifbo tartibida, sonisiz",
        "Faqat bittadan koʻp savdo boʻlgan shaharlarni",
      ],
      correct: 0,
      explanation:
        "`GROUP BY city` bitta shaharning satrlarini guruhga yigʻadi, `COUNT(*)` esa har bir guruh ichidagi satrlarni sanaydi.",
    },
  ],
};
