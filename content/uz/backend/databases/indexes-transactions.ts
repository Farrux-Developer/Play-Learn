import type { Lesson } from "@/content/schema";

const users = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL
);
INSERT INTO users (id, email, name) VALUES
  (1, 'anna@example.test', 'Aziza'),
  (2, 'boris@example.test', 'Bobur'),
  (3, 'vera@example.test', 'Vali');
`;

const accounts = `
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL,
  balance INTEGER NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts (id, owner, balance) VALUES
  (1, 'Aziza', 1000),
  (2, 'Bobur', 500);
`;

export const indexesTransactions: Lesson = {
  id: "backend-indexes-transactions",
  slug: "indexes-transactions",
  title: "Indekslar va tranzaksiyalar",
  summary:
    "Baza satrlarni qanday tez topadi va bogʻliq oʻzgarishlar toʻliq bajarilishini yoki umuman bajarilmasligini qanday kafolatlaydi.",
  minutes: 55,
  tasks: [
    {
      id: "backend-indexes-transactions-1",
      type: "sql",
      title: "Pochta boʻyicha indeks",
      prompt: `Foydalanuvchilar koʻpincha pochta orqali kiradi, shuning uchun \`SELECT name FROM users WHERE email = …\` soʻrovi doim bajariladi.
Uni tezlashtiring: \`users\` jadvalining \`email\` ustuni boʻyicha \`idx_users_email\` nomli indeks yarating.

Tekshiruv \`EXPLAIN QUERY PLAN\` ni — baza bunday soʻrov uchun tuzgan rejani — bajaradi va uni kutilgani bilan solishtiradi:
baza butun jadvalni koʻrib chiqish oʻrniga sizning indeksingiz boʻyicha izlashi kerak.`,
      hints: [
        "Buyruq shakli: `CREATE INDEX nom ON jadval (ustun);`.",
        "Indeks nomi aynan `idx_users_email` boʻlishi kerak, aks holda reja mos kelmaydi.",
      ],
      setup: users,
      starter: "-- Indeks yarating\n",
      solution: "CREATE INDEX idx_users_email ON users (email);",
      check: "EXPLAIN QUERY PLAN SELECT name FROM users WHERE email = 'vera@example.test'",
    },
    {
      id: "backend-indexes-transactions-2",
      type: "sql",
      title: "Bitta tranzaksiya bilan pul oʻtkazish",
      prompt: `1-hisobdan 2-hisobga **300** oʻtkazing: birinchisidan yeching, ikkinchisiga qoʻshing. Ikkita \`UPDATE\` buyrugʻi bir butun
sifatida bajarilishi kerak, shuning uchun ularni tranzaksiyaga oling: boshida \`BEGIN;\`, oxirida \`COMMIT;\`.`,
      hints: [
        "Tranzaksiya shunday koʻrinadi: `BEGIN; …buyruqlar…; COMMIT;`.",
        "Pulni yechish: `UPDATE accounts SET balance = balance - 300 WHERE id = 1;`. Ikkinchisiga qoʻshish: xuddi shu, faqat `+` belgisi va `id = 2` bilan.",
      ],
      setup: accounts,
      starter: "-- Oʻtkazmani tranzaksiya ichida bajaring\n",
      solution: `BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
COMMIT;`,
      check: "SELECT id, balance FROM accounts ORDER BY id",
      ordered: true,
    },
    {
      id: "backend-indexes-transactions-3",
      type: "sql",
      title: "Ortga qaytarish",
      prompt: `Baʼzan amalning oʻrtasida nimadir notoʻgʻri ketgani maʼlum boʻladi va oʻzgarishlarni **ortga qaytarish** kerak. Tranzaksiya oching,
1-hisobdan 2-hisobga oʻsha 300 ni oʻtkazing, soʻng oraliq natijani koʻrish uchun hisoblar holatini chiqaring (\`SELECT id, balance FROM accounts ORDER BY id;\`)
va hammasini \`ROLLBACK;\` buyrugʻi bilan bekor qiling. Jadvalda hech narsa oʻzgarmasligi kerak,
lekin tranzaksiya ichidagi soʻrov “bekor qilishdan oldingi holatni” koʻrsatadi.`,
      hints: [
        "Buyruqlar tartibi: `BEGIN;`, ikkita `UPDATE`, soʻng `SELECT` va eng oxirida — `ROLLBACK;`.",
        "`ROLLBACK` dan keyin baza hech narsa boʻlmagandek `BEGIN` dan oldingi holatga qaytadi.",
      ],
      setup: accounts,
      starter: "-- Ortga qaytariladigan oʻtkazma\n",
      solution: `BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
SELECT id, balance FROM accounts ORDER BY id;
ROLLBACK;`,
      ordered: true,
    },
    {
      id: "backend-indexes-transactions-4",
      type: "choice",
      title: "Indeks qachon yordam bermaydi",
      prompt: "Indeks foyda bermaydigan yoki hatto xalaqit beradigan vaziyatlarni tanlang.",
      options: [
        "Indeks qurilgan ustun boʻyicha bitta satrni izlash",
        "Jadvalning deyarli barcha satrlari kerak boʻlgan soʻrov",
        "Doim maʼlumot qoʻshiladigan va deyarli hech qachon oʻqilmaydigan jadval",
        "Natijani indekslangan ustun boʻyicha saralash",
      ],
      correct: [1, 2],
      explanation:
        "Indeks satrlarning kichik qismini izlashni va saralashni tezlashtiradi. Lekin deyarli barcha satrlar kerak boʻlsa, jadvalni boshdan oxirigacha oʻqish osonroq. Har bir qoʻshish va oʻzgartirishda esa baza indeksni ham yangilashiga toʻgʻri keladi, shuning uchun asosan yoziladigan jadvallarda ortiqcha indekslar ishni sekinlashtiradi.",
    },
  ],
  quiz: [
    {
      prompt: "Maʼlumotlar bazasida indeks nima qiladi?",
      options: [
        "Butun jadvalni koʻrib chiqmasdan, satrlarni ustun qiymati boʻyicha topish imkonini beradi",
        "Maʼlumotlarni shifrlaydi",
        "Jadvalni boshqa faylga nusxalaydi",
        "Takrorlanuvchi satrlarni oʻchiradi",
      ],
      correct: 0,
      explanation:
        "Indeks — kitob oxiridagi predmet koʻrsatkichi kabi: barcha sahifalarni oʻqish oʻrniga keraklisini darhol ochasiz. Odatda u muvozanatlangan daraxt koʻrinishida tuzilgan.",
    },
    {
      prompt: "Soʻrov rejasidagi “SCAN users” nimani bildiradi?",
      options: [
        "Baza butun jadvalni satrma-satr koʻrib chiqadi",
        "Baza indeksdan foydalanadi",
        "Jadval shikastlangan",
        "Baza kirish huquqlarini tekshiradi",
      ],
      correct: 0,
      explanation:
        "SCAN — jadvalni toʻliq koʻrib chiqish (katta maʼlumotlarda sekin), SEARCH … USING INDEX esa — indeks boʻyicha tez qidiruv. Soʻrov rejasi soʻrov nega sekinligini tushunishga yordam beradi.",
    },
    {
      prompt: "Indeksning narxi qanday?",
      options: [
        "Diskda qoʻshimcha joy hamda sekinroq qoʻshish va oʻzgartirishlar",
        "U oʻqishni sekinlashtiradi",
        "U barcha soʻrovlarni bloklaydi",
        "Hech qanday toʻlov yoʻq",
      ],
      correct: 0,
      explanation:
        "Indeksni jadval har safar oʻzgarganda yangilash va qayerdadir saqlash kerak. Shuning uchun ular ongli ravishda yaratiladi: koʻp qidiriladigan ustunlar uchun.",
    },
    {
      prompt: "Tranzaksiya nimani kafolatlaydi (atomarlik xususiyati)?",
      options: [
        "Uning barcha buyruqlari toʻliq bajariladi, nosozlik boʻlsa — birortasi ham bajarilmaydi",
        "Buyruqlar juda tez bajariladi",
        "Maʼlumotlar hech qachon butunlay yoʻqolmaydi",
        "Boshqa foydalanuvchilar jadvalni oʻqiy olmaydi",
      ],
      correct: 0,
      explanation:
        "Pul oʻtkazmasini tasavvur qiling: pul bir hisobdan yechildi, lekin ikkinchisiga yetib bormadi. Tranzaksiya bunday “chala bajarilgan” amallarga yoʻl qoʻymaydi.",
    },
    {
      prompt: "COMMIT va ROLLBACK buyruqlari nima qiladi?",
      options: [
        "COMMIT tranzaksiya oʻzgarishlarini mustahkamlaydi, ROLLBACK ularni bekor qiladi",
        "COMMIT oʻzgarishlarni bekor qiladi, ROLLBACK mustahkamlaydi",
        "Ikkalasi ham jadvalni oʻchiradi",
        "Ikkalasi ham zaxira nusxani saqlaydi",
      ],
      correct: 0,
      explanation:
        "`COMMIT` gacha oʻzgarishlar faqat sizning tranzaksiyangiz ichida koʻrinadi. `COMMIT` ularni doimiy qiladi, `ROLLBACK` bazani `BEGIN` dan oldingi holatga qaytaradi.",
    },
  ],
};
