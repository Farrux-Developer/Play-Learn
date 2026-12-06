import type { Lesson } from "@/content/schema";

export const domEvents: Lesson = {
  id: "web-dom-events",
  slug: "dom-events",
  title: "DOM va hodisalar",
  summary:
    "JavaScript sahifani qanday oʻzgartiradi va tashrif buyuruvchining harakatlariga qanday javob beradi.",
  minutes: 50,
  tasks: [
    {
      id: "web-dom-events-1",
      type: "code",
      language: "javascript",
      title: "Yangi sarlavha",
      html: '<h1 id="title">Eski sarlavha</h1>',
      prompt: `Sahifada \`id="title"\` atributli sarlavha bor. Uni toping va:
- matnini “Yangi sarlavha” ga almashtiring;
- unga \`active\` klassini qoʻshing.

Kod ishlaydigan sahifani topshiriq ostida koʻrish mumkin (“Kodingiz ishlaydigan sahifa” boʻlimi).`,
      hints: [
        'Elementni topish: `const title = document.querySelector("#title");`.',
        'Matnni `title.textContent` xossasi oʻzgartiradi, klassni esa `title.classList.add("active")` qoʻshadi.',
      ],
      starter:
        'const title = document.querySelector("#title");\n\n// Matnni almashtiring va klass qoʻshing\n',
      solution: `const title = document.querySelector("#title");

title.textContent = "Yangi sarlavha";
title.classList.add("active");
`,
      tests: [
        {
          name: "Sarlavha matni oʻzgargan",
          code: 'expect(text("#title")).toBe("Yangi sarlavha");',
        },
        {
          name: "Sarlavhada active klassi bor",
          code: 'expect($("#title").classList.contains("active")).toBe(true);',
        },
      ],
    },
    {
      id: "web-dom-events-2",
      type: "code",
      language: "javascript",
      title: "Bosishlar sanagichi",
      html: '<p>Hisob: <span id="count">0</span></p>\n<button id="plus">+1</button>',
      prompt: `Sanagichni jonlantiring: \`#plus\` tugmasi har bosilganda \`#count\` elementidagi son
bittaga oshishi kerak. Joriy qiymatni oʻzgaruvchida saqlashni unutmang.`,
      hints: [
        'Bosishga obuna boʻling: `button.addEventListener("click", () => { … });`.',
        "Oʻzgaruvchini oshiring va uni sahifaga yozing: `output.textContent = count;`.",
      ],
      starter: `const button = document.querySelector("#plus");
const output = document.querySelector("#count");
let count = 0;

// Tugma bosilishiga obuna boʻling
`,
      solution: `const button = document.querySelector("#plus");
const output = document.querySelector("#count");
let count = 0;

button.addEventListener("click", () => {
  count += 1;
  output.textContent = count;
});
`,
      tests: [
        {
          name: "Ikki marta bosilgandan keyin — 2",
          code: 'await click("#plus"); await click("#plus"); expect(text("#count")).toBe("2");',
        },
        {
          name: "Besh marta bosilgandan keyin — 5",
          code: 'for (let i = 0; i < 5; i++) await click("#plus"); expect(text("#count")).toBe("5");',
        },
        { name: "Bosilmasdan oldin — 0", code: 'expect(text("#count")).toBe("0");' },
      ],
    },
    {
      id: "web-dom-events-3",
      type: "code",
      language: "javascript",
      title: "Ishlar roʻyxati",
      html: '<form id="todo">\n  <input id="task" type="text">\n  <button type="submit">Qoʻshish</button>\n</form>\n<ul id="list"></ul>',
      prompt: `Ishlar roʻyxatini yasang. \`#todo\` formasi yuborilganda:
- odatiy xatti-harakatni bekor qiling (\`event.preventDefault()\`), aks holda sahifa qayta yuklanadi;
- \`#task\` maydonidagi matnni chetlaridagi boʻsh joylarsiz oling (\`trim()\`);
- matn boʻsh boʻlmasa, \`#list\` roʻyxatiga shu matnli yangi \`li\` bandini qoʻshing;
- kiritish maydonini tozalang.`,
      hints: [
        'Yuborish hodisasi: `form.addEventListener("submit", (event) => { … });`.',
        'Yangi element: `const li = document.createElement("li"); li.textContent = text; list.append(li);`.',
        'Maydon shunday tozalanadi: `input.value = "";`.',
      ],
      starter: `const form = document.querySelector("#todo");
const input = document.querySelector("#task");
const list = document.querySelector("#list");

// Forma yuborilishini qayta ishlang
`,
      solution: `const form = document.querySelector("#todo");
const input = document.querySelector("#task");
const list = document.querySelector("#list");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") return;

  const item = document.createElement("li");
  item.textContent = text;
  list.append(item);
  input.value = "";
});
`,
      tests: [
        {
          name: "Ish roʻyxatga tushadi, maydon esa tozalanadi",
          code: 'await type("#task", "  Non olish "); await submit("#todo"); expect($$("#list li").map((li) => li.textContent)).toEqual(["Non olish"]); expect($("#task").value).toBe("");',
        },
        {
          name: "Ishlar tartib bilan qoʻshiladi",
          code: 'await type("#task", "Bir"); await submit("#todo"); await type("#task", "Ikki"); await submit("#todo"); expect($$("#list li").map((li) => li.textContent)).toEqual(["Bir", "Ikki"]);',
        },
        {
          name: "Boʻsh ish qoʻshilmaydi",
          code: 'await type("#task", "   "); await submit("#todo"); expect($$("#list li")).toHaveLength(0);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "DOM deganda nima tushuniladi?",
      options: [
        "Sahifani bezash tili",
        "Brauzer HTMLni aylantiradigan va JavaScript boshqaradigan obyektlar daraxti",
        "Sayt saqlanadigan server",
        "Rasmlar yozilgan fayl",
      ],
      correct: 1,
      explanation:
        "DOM (*Document Object Model*) — elementlar daraxti koʻrinishidagi sahifa. JavaScript siz koʻrib turgan hamma narsani shu orqali topadi va oʻzgartiradi.",
    },
    {
      prompt: "Qaysi kod `card` klassli birinchi elementni topadi?",
      options: [
        '`document.querySelector(".card")`',
        '`document.find("card")`',
        '`document.querySelector("card")`',
        '`document.getClass(".card")`',
      ],
      correct: 0,
      explanation:
        "`querySelector` CSS-selektorni qabul qiladi. Unda klass uslublardagi kabi nuqta bilan yoziladi.",
    },
    {
      prompt:
        "Foydalanuvchidan kelgan matnni yozishda `textContent` `innerHTML` dan nimasi bilan farq qiladi?",
      options: [
        "Hech nimasi bilan",
        "`textContent` shunchaki matn qoʻyadi va xavfsiz, `innerHTML` esa satrni belgilash sifatida tahlil qiladi va begona kodni bajarib yuborishi mumkin",
        "`innerHTML` tezroq va xavfsizroq ishlaydi",
        "`textContent` ni oʻzgartirib boʻlmaydi",
      ],
      correct: 1,
      explanation:
        "`innerHTML` ga begona satr qoʻyilsa, sahifaga zararli teg tushib qolishi mumkin. Oddiy matn uchun har doim `textContent` ni oling.",
    },
    {
      prompt: "Tugma bosilganda funksiya chaqirilishi uchun nima kerak?",
      options: [
        '`button.addEventListener("click", funksiya)`',
        "`button.click = funksiya()`",
        "`button.run(funksiya)`",
        "`while (button) { funksiya(); }`",
      ],
      correct: 0,
      explanation:
        "Siz funksiyani oʻzingiz chaqirmaysiz, uni brauzerga topshirasiz: hodisa yuz berganda uni brauzer chaqiradi.",
    },
    {
      prompt:
        "Forma yuborilishini qayta ishlovchida `event.preventDefault()` nima uchun chaqiriladi?",
      options: [
        "Forma tezroq yuborilishi uchun",
        "Sahifa qayta yuklanmasligi va JavaScript maʼlumotlarni oʻzi qayta ishlay olishi uchun",
        "Forma maydonlarini oʻchirish uchun",
        "Matn kiritishni taqiqlash uchun",
      ],
      correct: 1,
      explanation:
        "Odatda brauzer formani serverga yuboradi va sahifani qayta yuklaydi. `preventDefault` shu odatiy xatti-harakatni bekor qiladi.",
    },
  ],
};
