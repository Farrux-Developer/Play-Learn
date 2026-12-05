import type { Lesson } from "@/content/schema";

// A small library, used by every task of the lesson.
const library = `
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  year INTEGER NOT NULL,
  pages INTEGER NOT NULL
);
INSERT INTO books (id, title, author, year, pages) VALUES
  (1, 'Bogʻdorchilik asoslari', 'Iroda Latipova', 2019, 220),
  (2, 'Boshimiz uzra yulduzlar', 'Parviz Orolov', 2021, 340),
  (3, 'Oʻz qoʻling bilan non', 'Nigora Gafurova', 2016, 180),
  (4, 'Togʻlar va odamlar', 'Temur Aliyev', 2023, 410),
  (5, 'Qushlar tili', 'Iroda Latipova', 2022, 150);
`;

export const tablesSelect: Lesson = {
  id: "backend-tables-select",
  slug: "tables-select",
  title: "Jadvallar va SELECT soʻrovi",
  summary:
    "Maʼlumotlar bazasi axborotni qanday saqlaydi va undan keraklisini qanday soʻrash mumkin.",
  minutes: 40,
  tasks: [
    {
      id: "backend-tables-select-1",
      type: "sql",
      title: "Butun kutubxona",
      prompt: "`books` jadvalining barcha ustunlari va barcha satrlarini chiqaring.",
      hints: [
        "`SELECT` dan keyingi yulduzcha “barcha ustunlar” degani.",
        "`SELECT * FROM jadval_nomi;`",
      ],
      setup: library,
      starter: "-- Soʻrovni yozing\n",
      solution: "SELECT * FROM books;",
    },
    {
      id: "backend-tables-select-2",
      type: "sql",
      title: "Faqat kerakli ustunlar",
      prompt: "Ikkita ustunni chiqaring: `title` nomi va `author` muallifi — aynan shu tartibda.",
      hints: ["Yulduzcha oʻrniga ustun nomlarini vergul bilan ajratib sanab chiqing."],
      setup: library,
      starter: "SELECT\n",
      solution: "SELECT title, author FROM books;",
    },
    {
      id: "backend-tables-select-3",
      type: "sql",
      title: "2021-yildan boshlab chiqqan kitoblar",
      prompt:
        "2021-yilda yoki undan keyin nashr etilgan kitoblarning nomi va yilini chiqaring. Ustunlar: `title`, `year`.",
      hints: [
        "Saralab olish sharti `WHERE` dan keyin yoziladi.",
        "“Kichik emas” `>=` koʻrinishida yoziladi.",
      ],
      setup: library,
      starter: "SELECT title, year\nFROM books\n",
      solution: "SELECT title, year FROM books WHERE year >= 2021;",
    },
    {
      id: "backend-tables-select-4",
      type: "sql",
      title: "Ustunning yangi nomi",
      prompt: `Kitoblarning nomlarini va har biridagi varaqlar sonini chiqaring. Bitta varaqda ikki
sahifa bor. Natija ustunlarini \`title\` va \`sheets\` deb nomlang.`,
      hints: [
        "Ustunlar roʻyxatida hisoblash mumkin: `pages / 2`.",
        "Natija ustunining nomi `AS` soʻzi bilan beriladi: `pages / 2 AS sheets`.",
      ],
      setup: library,
      starter: "SELECT title,\nFROM books\n",
      solution: "SELECT title, pages / 2 AS sheets FROM books;",
    },
  ],
  quiz: [
    {
      prompt: "Maʼlumotlar bazasidagi jadval satri nima?",
      options: [
        "Bitta obyektning, masalan, bitta kitobning tavsifi",
        "Jadvalning nomi",
        "Bir turdagi maʼlumot, masalan, barcha nashr yillari",
        "SQL tilidagi buyruq",
      ],
      correct: 0,
      explanation:
        "Satr (yozuv) bitta obyektni tasvirlaydi. Ustun — barcha obyektlar haqidagi bir turdagi maʼlumot.",
    },
    {
      prompt: "`SELECT title FROM books;` soʻrovi nimani qaytaradi?",
      options: [
        "Birinchi kitobning oʻzini toʻliq holda",
        "Jadvalning barcha satrlari uchun `title` ustunini",
        "Jadvalning barcha ustunlarini",
        "Kitoblar sonini",
      ],
      correct: 1,
      explanation: "`SELECT` dan keyin sanab oʻtilgan ustunlar har bir mos satr uchun chiqariladi.",
    },
    {
      prompt: "`PRIMARY KEY` nima uchun kerak?",
      options: [
        "Jadvalni shifrlash uchun",
        "Satrlarni alifbo boʻyicha saralash uchun",
        "Har bir satrning takrorlanmas identifikatori boʻlishi uchun",
        "Jadvalni oʻqishni taqiqlash uchun",
      ],
      correct: 2,
      explanation:
        "Birlamchi kalit takrorlanmaydi va boʻsh boʻlmaydi — satr u orqali bir maʼnoli topiladi.",
    },
    {
      prompt: "Qaysi soʻrov 300 sahifadan uzun kitoblarni tanlaydi?",
      options: [
        "`SELECT * FROM books WHERE pages > 300;`",
        "`SELECT * WHERE pages > 300 FROM books;`",
        "`SELECT pages > 300 FROM books;`",
        "`GET books IF pages > 300;`",
      ],
      correct: 0,
      explanation: "Soʻrov qismlarining tartibi: `SELECT` … `FROM` … `WHERE` ….",
    },
    {
      prompt: "SQLda matnli qiymat qanday yoziladi?",
      options: [
        "Qoʻshtirnoqsiz",
        "Bittalik tirnoqlar ichida: `'Qushlar tili'`",
        "Figurali qavslar ichida",
        "`#` belgisi orqali",
      ],
      correct: 1,
      explanation:
        "SQLda satrlar bittalik tirnoqlarga olinadi. Qoʻshtirnoqlar ustun va jadval nomlari uchun moʻljallangan.",
    },
  ],
};
