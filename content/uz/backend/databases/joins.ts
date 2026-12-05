import type { Lesson } from "@/content/schema";

const shop = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  item TEXT NOT NULL,
  amount INTEGER NOT NULL
);
INSERT INTO customers (id, name, city) VALUES
  (1, 'Aziza', 'Toshkent'),
  (2, 'Bobur', 'Buxoro'),
  (3, 'Vali', 'Toshkent'),
  (4, 'Gulnoza', 'Xiva');
INSERT INTO orders (id, customer_id, item, amount) VALUES
  (1, 1, 'Choynak', 1500),
  (2, 1, 'Piyola', 300),
  (3, 2, 'Choynak', 1500),
  (4, 3, 'Choy', 250),
  (5, 3, 'Choy', 250),
  (6, 3, 'Asal', 400);
`;

export const joins: Lesson = {
  id: "backend-joins",
  slug: "joins",
  title: "Jadvallar orasidagi aloqalar va JOIN",
  summary:
    "Maʼlumotlar nega jadvallarga taqsimlanadi va ular soʻrov bilan qanday qayta birlashtiriladi.",
  minutes: 55,
  tasks: [
    {
      id: "backend-joins-1",
      type: "sql",
      title: "Kim nima buyurtma qilgan",
      prompt: `Ikkita jadval bor: \`customers\` (xaridorlar) va \`orders\` (buyurtmalar; \`customer_id\` da xaridorning raqami yozilgan).
Har bir buyurtma uchun xaridorning **ismini** va **mahsulot nomini** chiqaring: \`name\` va \`item\` ustunlari. Tartib — buyurtma raqami boʻyicha.`,
      hints: [
        "Jadvallar umumiy qiymat boʻyicha birlashtiriladi: `JOIN customers ON customers.id = orders.customer_id`.",
        "Uzun nomlarni yozmaslik uchun jadvallarga qisqa nom bering: `FROM orders o JOIN customers c ON c.id = o.customer_id`.",
      ],
      setup: shop,
      starter: "SELECT c.name, o.item\nFROM orders o\n",
      solution:
        "SELECT c.name, o.item FROM orders o JOIN customers c ON c.id = o.customer_id ORDER BY o.id;",
      ordered: true,
    },
    {
      id: "backend-joins-2",
      type: "sql",
      title: "Buyurtmasiz xaridorlar",
      prompt: `**Hech narsa buyurtma qilmagan** xaridorlarni toping. Faqat ularning ismlarini chiqaring: \`name\` ustuni.
Maslahat: ichki birlashtirish (\`JOIN\`) bunday xaridorlarni tashlab yuboradi. “Chap” birlashtirish — \`LEFT JOIN\` kerak: u barcha
xaridorlarni qoldiradi, buyurtmaning yetishmayotgan maʼlumotlarini esa \`NULL\` bilan toʻldiradi.`,
      hints: [
        "`FROM customers c LEFT JOIN orders o ON o.customer_id = c.id` — buyurtmasiz xaridorda `o.…` ustunlari boʻsh boʻladi.",
        "Faqat buyurtmasi yoʻqlarini qoldiring: `WHERE o.id IS NULL`.",
      ],
      setup: shop,
      starter: "SELECT c.name\nFROM customers c\n",
      solution:
        "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;",
    },
    {
      id: "backend-joins-3",
      type: "sql",
      title: "Har kim qancha sarflagan",
      prompt: `**Har bir** xaridor uchun, hatto buyurtmasi boʻlmasa ham, uning buyurtmalarining umumiy summasini hisoblang. Ustunlar: \`name\` va \`total\`.
Hech narsa buyurtma qilmagan xaridorda \`total\` 0 ga teng. Tartib: avval eng katta summalar; teng boʻlsa — ism boʻyicha.`,
      hints: [
        "`customers` ni `orders` bilan `LEFT JOIN` orqali birlashtiring va xaridor boʻyicha guruhlang: `GROUP BY c.id`.",
        "Buyurtmasiz xaridor uchun `SUM` `NULL` qaytaradi. Uni `COALESCE(SUM(o.amount), 0)` funksiyasi bilan nolga almashtiring.",
      ],
      setup: shop,
      starter: "SELECT c.name,\nFROM customers c\n",
      solution:
        "SELECT c.name, COALESCE(SUM(o.amount), 0) AS total FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id ORDER BY total DESC, c.name;",
      ordered: true,
    },
    {
      id: "backend-joins-4",
      type: "sql",
      title: "Toshkentdan kelgan buyurtmalar",
      prompt: `“Toshkent” shahridagi xaridorlar nechta buyurtma berganini hisoblang. Ikki ustunli bitta satr chiqaring:
\`city\` va \`orders_count\` (buyurtmalar soni).`,
      hints: [
        "Jadvallarni birlashtiring, shaharni `WHERE c.city = 'Toshkent'` sharti bilan saralab oling va buyurtmalarni `COUNT(o.id)` funksiyasi bilan sanang.",
        "Natijada `city` ustuni boʻlishi uchun shu ustun boʻyicha guruhlang: `GROUP BY c.city`.",
      ],
      setup: shop,
      starter: "SELECT c.city,\nFROM customers c\n",
      solution:
        "SELECT c.city, COUNT(o.id) AS orders_count FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.city = 'Toshkent' GROUP BY c.city;",
    },
  ],
  quiz: [
    {
      prompt: "Maʼlumotlar nega turli jadvallarga taqsimlanadi?",
      options: [
        "Har bir fakt bir marta saqlanishi uchun: xaridorning ismi uning har bir buyurtmasida takrorlanmaydi",
        "Soʻrovlar sekinroq bajarilishi uchun",
        "Maʼlumotlarni oʻqib boʻlmasligi uchun",
        "Bu SQL tilining talabi",
      ],
      correct: 0,
      explanation:
        "Ism va shahar buyurtmaning har bir satrida saqlansa, shahar oʻzgarganda ularni yuzlab joyda tuzatishga toʻgʻri keladi va maʼlumotlar bir-biriga zid boʻlib qoladi. Maʼlumotlarni jadvallarga taqsimlab, hammasini bir joyda oʻzgartiramiz.",
    },
    {
      prompt: "Tashqi kalit nima?",
      options: [
        "Boshqa jadvalning birlamchi kaliti qiymati saqlanadigan ustun — uning satriga havola",
        "Maʼlumotlar bazasining paroli",
        "Jadvalni shifrlash kaliti",
        "Jadvalning eng uzun ustuni",
      ],
      correct: 0,
      explanation:
        "`orders.customer_id` da `customers` dagi xaridorning `id` si yotadi. Baza mavjud boʻlmagan xaridorga havola qilib boʻlmasligini kuzatib turadi.",
    },
    {
      prompt: "`LEFT JOIN` oddiy `JOIN` dan nimasi bilan farq qiladi?",
      options: [
        "U chap jadvalning barcha satrlarini qoldiradi, hatto oʻng jadvalda jufti boʻlmasa ham (unda u yerda NULL boʻladi)",
        "U tezroq ishlaydi",
        "U jadvallarni ekranning chap cheti boʻyicha birlashtiradi",
        "U juftsiz satrlarni ikkala jadvaldan ham oʻchiradi",
      ],
      correct: 0,
      explanation:
        "Oddiy `JOIN` (ichki birlashtirish) faqat jufti topilgan satrlarni qoldiradi. `LEFT JOIN` ularga chap jadvalning juftsiz satrlarini ham qoʻshadi.",
    },
    {
      prompt:
        "Bitta talabaning kurslari koʻp, kursning esa talabalari koʻp boʻlsa, jadvallar qanday bogʻlanadi?",
      options: [
        "Har bir satri “talaba — kurs” juftligi boʻlgan uchinchi, bogʻlovchi jadval orqali",
        "Barcha kurslar bitta katakka vergul bilan yoziladi",
        "Har bir talaba uchun alohida jadval yaratiladi",
        "Bunday bogʻlab boʻlmaydi",
      ],
      correct: 0,
      explanation:
        "“Koʻpga koʻp” aloqasi doim ikkita tashqi kalitli oraliq jadval orqali ikkita “birga koʻp” aloqasiga ajratiladi.",
    },
    {
      prompt: "NULL ni nolga almashtirish uchun qaysi funksiya ishlatiladi?",
      options: [
        "`COALESCE(qiymat, 0)`",
        "`NULLIF(qiymat, 0)`",
        "`REPLACE(qiymat, 0)`",
        "`ZERO(qiymat)`",
      ],
      correct: 0,
      explanation:
        "`COALESCE` roʻyxatdagi NULL boʻlmagan birinchi qiymatni qaytaradi. Boʻsh guruh boʻyicha yigʻindida u maʼlumot yoʻqligini tushunarli nolga aylantiradi.",
    },
  ],
};
