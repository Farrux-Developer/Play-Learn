import type { Lesson } from "@/content/schema";

const library = `
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER,
  copies INTEGER NOT NULL DEFAULT 1
);
INSERT INTO books (id, title, author, year, copies) VALUES
  (1, 'Bogʻdorchilik asoslari', 'Iroda Latipova', 2018, 2),
  (2, 'Boshimiz uzra yulduzlar', 'Parviz Orolov', 2021, 4),
  (3, 'Oʻz qoʻling bilan non', 'Nigora Gafurova', 2016, 0);
`;

export const writingData: Lesson = {
  id: "backend-writing-data",
  slug: "writing-data",
  title: "Maʼlumotlarni oʻzgartirish va cheklovlar",
  summary:
    "Satrlarni qanday qoʻshish, oʻzgartirish va oʻchirish mumkin hamda jadval qoidalari maʼlumotlarni xatolardan qanday himoya qiladi.",
  minutes: 55,
  tasks: [
    {
      id: "backend-writing-data-1",
      type: "sql",
      title: "Yangi kitoblar",
      prompt: `Kutubxonaga ikkita kitob keldi. Ularni \`books\` jadvaliga ikkita \`INSERT\` buyrugʻi bilan qoʻshing:
- id 4, “Yulduzlar xaritasi”, muallifi “Parviz Orolov”, 2024-yil, nusxalari 3 ta;
- id 5, “Tomdagi gulzor”, muallifi “Iroda Latipova”, 2020-yil. Nusxalar sonini **koʻrsatmang**: standart qiymat boʻyicha 1 boʻladi.

Tekshiruv buyruqlaringizdan keyingi jadvalga qaraydi (jadval qanday yaratilganini topshiriq ostida ochib koʻrish mumkin).`,
      hints: [
        "Buyruq shakli: `INSERT INTO books (id, title, author, year, copies) VALUES (4, 'Yulduzlar xaritasi', 'Parviz Orolov', 2024, 3);`.",
        "Ikkinchi kitob uchun `copies` ustunini na ustunlar roʻyxatida, na qiymatlarda sanab oʻtmang: `DEFAULT 1` ishga tushadi.",
      ],
      setup: library,
      starter: "-- Ikkita kitob qoʻshing\n",
      solution: `INSERT INTO books (id, title, author, year, copies) VALUES (4, 'Yulduzlar xaritasi', 'Parviz Orolov', 2024, 3);
INSERT INTO books (id, title, author, year) VALUES (5, 'Tomdagi gulzor', 'Iroda Latipova', 2020);`,
      check: "SELECT id, title, copies FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-2",
      type: "sql",
      title: "Eski kitoblardan qoʻshimcha olindi",
      prompt: `Kutubxona **2020-yilgacha nashr etilgan har bir kitobdan** (yaʼni \`year < 2020\`) yana 2 nusxadan sotib oldi. Shu kitoblarning
\`copies\` qiymatini bitta \`UPDATE\` buyrugʻi bilan 2 ga oshiring. Qolgan kitoblarga tegmang.`,
      hints: [
        "Shakli: `UPDATE jadval SET ustun = ifoda WHERE shart;`.",
        "Yangi qiymatni eskisidan hisoblash mumkin: `SET copies = copies + 2`.",
        "`WHERE` boʻlmasa, jadvalning **barcha** satrlari oʻzgaradi: shartni unutmang!",
      ],
      setup: library,
      starter: "-- 2020-yilgacha chiqqan kitoblarning copies qiymatini 2 ga oshiring\n",
      solution: "UPDATE books SET copies = copies + 2 WHERE year < 2020;",
      check: "SELECT id, copies FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-3",
      type: "sql",
      title: "Hisobdan chiqarish",
      prompt: `Nusxasi qolmagan kitoblar hisobdan chiqarildi. \`copies\` 0 ga teng boʻlgan barcha satrlarni bitta \`DELETE\` buyrugʻi bilan oʻchiring.`,
      hints: [
        "Shakli: `DELETE FROM jadval WHERE shart;`.",
        "`WHERE` siz buyruq butun jadvalni tozalab tashlaydi. Shartni doim avval `SELECT … WHERE …` soʻrovi bilan tekshiring.",
      ],
      setup: library,
      starter: "-- Nusxasi qolmagan kitoblarni oʻchiring\n",
      solution: "DELETE FROM books WHERE copies = 0;",
      check: "SELECT id FROM books ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-writing-data-4",
      type: "sql",
      title: "Berilgan kitoblar jadvali",
      prompt: `Kitob berish hisobini yuriting. \`loans\` jadvalini yarating:
- \`id\` — butun son, birlamchi kalit;
- \`book_id\` — butun son, majburiy, \`books (id)\` ga tashqi kalit;
- \`reader\` — matn, majburiy;
- \`borrowed_on\` — matn (sana), majburiy.

Soʻng ikkita yozuv qoʻshing: 1-kitob “Aziz” ismli oʻquvchiga 2026-03-01 da va 2-kitob “Malika” ismli oʻquvchiga 2026-03-02 da berilgan. \`id\` ustunini koʻrsatmasa ham boʻladi.`,
      hints: [
        "Tashqi kalit shunday eʼlon qilinadi: `book_id INTEGER NOT NULL REFERENCES books (id)`.",
        "Bir nechta satrni bitta buyruq bilan qoʻshish mumkin: `INSERT INTO loans (book_id, reader, borrowed_on) VALUES (…), (…);`.",
        "`INTEGER PRIMARY KEY` ustunida raqamlar avtomatik qoʻyiladi: `id` ni koʻrsatish shart emas.",
      ],
      setup: library,
      starter: "-- loans jadvalini yarating va ikkita yozuv qoʻshing\n",
      solution: `CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books (id),
  reader TEXT NOT NULL,
  borrowed_on TEXT NOT NULL
);
INSERT INTO loans (book_id, reader, borrowed_on) VALUES
  (1, 'Aziz', '2026-03-01'),
  (2, 'Malika', '2026-03-02');`,
      check: "SELECT book_id, reader, borrowed_on FROM loans ORDER BY book_id",
      ordered: true,
    },
  ],
  quiz: [
    {
      prompt: "`UPDATE books SET copies = 0;` buyrugʻi `WHERE` siz bajarilsa, nima boʻladi?",
      options: [
        "Jadvaldagi barcha kitoblarning nusxalari soni 0 ga teng boʻlib qoladi",
        "Hech narsa: shartsiz buyruq ishlamaydi",
        "Faqat birinchi satr oʻzgaradi",
        "Jadval oʻchirib yuboriladi",
      ],
      correct: 0,
      explanation:
        "`WHERE` boʻlmasa, buyruq barcha satrlarga qoʻllanadi. Bu eng koʻp uchraydigan va eng qimmatga tushadigan xatolardan biri: `UPDATE` va `DELETE` dan oldin shartni `SELECT` soʻrovi bilan tekshiring.",
    },
    {
      prompt: "Ustundagi `NOT NULL` cheklovi nima qiladi?",
      options: [
        "Qiymatni boʻsh qoldirishni taqiqlaydi",
        "Sonlardan foydalanishni taqiqlaydi",
        "Ustunni birlamchi kalitga aylantiradi",
        "Ustunni soʻrovlardan yashiradi",
      ],
      correct: 0,
      explanation:
        "Majburiy qiymati yoʻq satrni yozishdan bazaning oʻzi bosh tortadi. Shu tariqa qoidalar maʼlumotlarni hatto dasturdagi xatolardan ham himoya qiladi.",
    },
    {
      prompt:
        "Jadvalda allaqachon bor `id` (birlamchi kalit) bilan satr qoʻshishga urinilsa, nima boʻladi?",
      options: [
        "Baza xato chiqaradi va satr qoʻshilmaydi",
        "Eski satr jimgina yangisi bilan almashtiriladi",
        "Xuddi shunday id li ikkinchi satr qoʻshiladi",
        "id avtomatik ravishda ortadi",
      ],
      correct: 0,
      explanation:
        "Birlamchi kalit taʼrifiga koʻra takrorlanmas: ikkita bir xil qiymat boʻlishi mumkin emas. Qoidaning buzilishi amalni toʻxtatadi.",
    },
    {
      prompt:
        "Berilgan kitoblar jadvalidagi `REFERENCES books (id)` tashqi kaliti nimani taʼminlaydi?",
      options: [
        "Mavjud boʻlmagan kitobning berilganini yozib boʻlmaydi",
        "Yozuvlar avtomatik saralanadi",
        "Kitoblarni oʻzgartirib boʻlmaydi",
        "Jadvallar bittaga birlashtiriladi",
      ],
      correct: 0,
      explanation:
        "Baza `book_id` `books` dagi haqiqiy satrni koʻrsatayotganini tekshiradi. Bu havolalar yaxlitligi deb ataladi.",
    },
    {
      prompt: "Normallashtirish tamoyillaridan qaysi biri toʻgʻri?",
      options: [
        "Har bir fakt bitta joyda saqlanadi, boshqa jadvallar esa unga havola qiladi",
        "Jadvalda takrorlar qancha koʻp boʻlsa, shuncha yaxshi",
        "Barcha maʼlumotlarni bitta ulkan jadvalda saqlash kerak",
        "Kalitlar faqat saralash uchun kerak",
      ],
      correct: 0,
      explanation:
        "Normallashtirish — maʼlumotlarni takrorlanmaydigan qilib taqsimlash. Shunda oʻzgarishni bitta joyda qilish kerak boʻladi va ziddiyatlar paydo boʻlmaydi.",
    },
  ],
};
