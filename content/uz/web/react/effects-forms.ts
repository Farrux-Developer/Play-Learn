import type { Lesson } from "@/content/schema";

export const effectsForms: Lesson = {
  id: "web-effects-forms",
  slug: "effects-forms",
  title: "Effektlar, formalar va mini-ilova",
  summary:
    "Belgilashdan tashqaridagi amallar qanday bajariladi va oʻrganilganlardan ishlaydigan ishlar roʻyxati qanday yigʻiladi.",
  minutes: 55,
  tasks: [
    {
      id: "web-effects-forms-1",
      type: "code",
      language: "jsx",
      title: "Varaq sarlavhasi",
      prompt: `\`TitleSync\` komponenti bosishlar sonini saqlaydi (boshida 0) va \`more\` klassli tugmani koʻrsatadi.
Har bir bosish sonni oshiradi. Son har safar oʻzgarganda **varaq sarlavhasi**
(\`document.title\`) “Bosishlar: N” boʻlishi kerak.

Varaq sarlavhasini oʻzgartirish — qoʻshimcha effekt: buni \`useEffect\` ichida bajaring.`,
      hints: [
        'Effekt: `useEffect(() => { document.title = "Bosishlar: " + count; }, [count]);`.',
        "Oxiridagi `[count]` massivi “effektni `count` oʻzgargandan keyin ishga tushir” degani.",
      ],
      starter:
        'import { useEffect, useState } from "react";\n\nfunction TitleSync() {\n  // Kodingiz\n}\n',
      solution: `import { useEffect, useState } from "react";

function TitleSync() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = \`Bosishlar: \${count}\`;
  }, [count]);

  return (
    <button className="more" onClick={() => setCount(count + 1)}>
      Bosildi: {count}
    </button>
  );
}
`,
      tests: [
        {
          name: "Boshida sarlavha “Bosishlar: 0”",
          code: 'await render(TitleSync); expect(document.title).toBe("Bosishlar: 0");',
        },
        {
          name: "Sarlavha bosishlar soniga ergashadi",
          code: 'const view = await render(TitleSync); await view.click(".more"); await view.click(".more"); expect(document.title).toBe("Bosishlar: 2");',
        },
      ],
    },
    {
      id: "web-effects-forms-2",
      type: "code",
      language: "jsx",
      title: "Oʻzidan keyin yigʻishtiradigan sekundomer",
      prompt: `\`Stopwatch\` komponenti \`delay\` xossasini oladi (odatiy qiymati 1000 millisekund) va
\`output\` elementida 0 dan boshlab soniyalar sonini koʻrsatadi. Har \`delay\` millisekundda son 1 ga oshadi.

Taymerni \`useEffect\` ichida \`setInterval\` orqali ishga tushiring va komponent sahifadan olib tashlanganda
uni **albatta toʻxtating**: effektdan \`clearInterval\` chaqiradigan tozalash funksiyasini qaytaring.`,
      hints: [
        "Taymer shunday ishga tushiriladi: `const id = setInterval(() => { … }, delay);`.",
        "Effekt qaytargan funksiya komponent olib tashlanganda ishlaydi: `return () => clearInterval(id);`.",
        "Sonni funksiya bilan yangilang: `setSeconds((current) => current + 1)`, shunda taymer ichidagi qiymat eskirib qolmaydi.",
      ],
      starter:
        'import { useEffect, useState } from "react";\n\nfunction Stopwatch({ delay = 1000 }) {\n  // Kodingiz\n}\n',
      solution: `import { useEffect, useState } from "react";

function Stopwatch({ delay = 1000 }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((current) => current + 1);
    }, delay);

    return () => clearInterval(id);
  }, [delay]);

  return <output>{seconds}</output>;
}
`,
      tests: [
        {
          name: "Boshida tabloda 0 turadi",
          code: 'const view = await render(Stopwatch); expect(view.text("output")).toBe("0");',
        },
        {
          name: "Son har delay millisekundda oshadi",
          code: 'const view = await render(Stopwatch, { delay: 5 }); await wait(150); expect(Number(view.text("output"))).toBeGreaterThanOrEqual(3);',
        },
        {
          name: "Komponent olib tashlangach, taymer toʻxtatilgan",
          code: "const view = await render(Stopwatch, { delay: 5 }); await view.unmount(); expect(activeTimers()).toBe(0);",
        },
      ],
    },
    {
      id: "web-effects-forms-3",
      type: "code",
      language: "jsx",
      title: "“Ishlar roʻyxati” mini-ilovasi",
      prompt: `Oʻrganganlaringizning hammasidan \`TodoApp\` ilovasini yigʻing:
- \`input\` maydoni (\`new-task\` klassi) va yuborish tugmasi boʻlgan \`form\` formasi;
- forma yuborilganda ish roʻyxat oxiriga qoʻshiladi, maydon esa tozalanadi; boʻsh ishlar
(faqat boʻsh joylardan iboratlari ham) qoʻshilmaydi;
- \`ul\` roʻyxati: har bir ishga — matni va shu ishni oʻchiradigan \`remove\` klassli \`button\` tugmasi boʻlgan \`li\`;
- \`total\` klassli va “Jami: N” matnli \`p\` xatboshisi.`,
      hints: [
        "Ikkita holat kerak boʻladi: maydondagi matn va ishlar massivi. Ishni noyob `id` li obyekt qilib saqlash qulay.",
        "Forma qayta ishlovchisida `event.preventDefault()` ni chaqiring, `text.trim()` ni tekshiring va ishni qoʻshing: `setTasks([...tasks, { id: nextId, text }])`.",
        "Noyob identifikatorlar uchun holatdagi sanagich yoki `Date.now()` toʻgʻri keladi (bu topshiriqda oʻz sanagichingiz ham boʻlaveradi).",
        "Oʻchirish: `setTasks(tasks.filter((task) => task.id !== id))`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction TodoApp() {\n  // Kodingiz\n}\n',
      solution: `import { useState } from "react";

function TodoApp() {
  const [text, setText] = useState("");
  const [tasks, setTasks] = useState([]);
  const [nextId, setNextId] = useState(1);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed === "") return;

    setTasks([...tasks, { id: nextId, text: trimmed }]);
    setNextId(nextId + 1);
    setText("");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input className="new-task" value={text} onChange={(event) => setText(event.target.value)} />
        <button type="submit">Qoʻshish</button>
      </form>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.text}
            <button className="remove" onClick={() => setTasks(tasks.filter((t) => t.id !== task.id))}>
              Oʻchirish
            </button>
          </li>
        ))}
      </ul>
      <p className="total">Jami: {tasks.length}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "Boshida ishlar yoʻq",
          code: 'const view = await render(TodoApp); expect(view.findAll("li")).toHaveLength(0); expect(view.text(".total")).toBe("Jami: 0");',
        },
        {
          name: "Ish qoʻshiladi, maydon esa tozalanadi",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Non olish"); await view.submit("form"); expect(view.findAll("li")).toHaveLength(1); expect(view.find("li").textContent).toContain("Non olish"); expect(view.find(".new-task").value).toBe(""); expect(view.text(".total")).toBe("Jami: 1");',
        },
        {
          name: "Ishlar qoʻshilgan tartibda turadi",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Bir"); await view.submit("form"); await view.type(".new-task", "Ikki"); await view.submit("form"); const items = view.findAll("li"); expect(items[0].textContent).toContain("Bir"); expect(items[1].textContent).toContain("Ikki"); expect(view.text(".total")).toBe("Jami: 2");',
        },
        {
          name: "Boʻsh ishlar qoʻshilmaydi",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "   "); await view.submit("form"); expect(view.findAll("li")).toHaveLength(0);',
        },
        {
          name: "“Oʻchirish” tugmasi aynan shu ishni olib tashlaydi",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Bir"); await view.submit("form"); await view.type(".new-task", "Ikki"); await view.submit("form"); await view.click("li:first-child .remove"); const items = view.findAll("li"); expect(items).toHaveLength(1); expect(items[0].textContent).toContain("Ikki"); expect(view.text(".total")).toBe("Jami: 1");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Reactda qoʻshimcha effekt nima?",
      options: [
        "Konsolda paydo boʻladigan xato",
        "Belgilashdan tashqaridagi amal: sahifa sarlavhasini oʻzgartirish, taymer, serverga soʻrov",
        "Sahifalar orasidagi oʻtish animatsiyasi",
        "Komponentning istalgan holati",
      ],
      correct: 1,
      explanation:
        "Interfeysni chizish faqat maʼlumotga bogʻliq boʻlishi kerak. Tashqi dunyoga tegadigan hamma narsa `useEffect` ga chiqariladi.",
    },
    {
      prompt: "`useEffect` ga uzatilgan funksiya qachon bajariladi?",
      options: [
        "Komponent birinchi marta chizilishidan oldin",
        "React komponentni ekranga chizib boʻlgandan keyin",
        "Faqat tugma bosilganda",
        "Har soniyada",
      ],
      correct: 1,
      explanation:
        "Effekt interfeysning koʻrsatilishini kechiktirmaslik uchun chizishdan keyin ishga tushadi.",
    },
    {
      prompt: "Bogʻliqliklarning boʻsh massivi nimani anglatadi: `useEffect(() => { … }, [])`?",
      options: [
        "Effekt hech qachon ishga tushmaydi",
        "Effekt birinchi chizishdan keyin bir marta ishga tushadi",
        "Effekt har bir chizishdan keyin ishga tushadi",
        "Effekt ikki marta ishga tushadi",
      ],
      correct: 1,
      explanation:
        "Massivda effekt bogʻliq boʻlgan maʼlumotlar sanab oʻtiladi. U boʻsh boʻlsa, bogʻliq narsaning oʻzi yoʻq, shuning uchun effekt bir marta bajariladi.",
    },
    {
      prompt: "Nima uchun effektdan funksiya qaytariladi (`return () => clearInterval(id)`)?",
      options: [
        "Natijani komponentga uzatish uchun",
        "“Oʻzidan keyin yigʻishtirish” uchun: komponent olib tashlanganda taymerni toʻxtatish yoki obunani bekor qilish",
        "Effektni tezlashtirish uchun",
        "Bu sintaksisning majburiy talabi",
      ],
      correct: 1,
      explanation:
        "Tozalanmasa, taymer komponent olib tashlangandan keyin ham ishlayveradi va endi yoʻq narsani oʻzgartirishga urinadi.",
    },
    {
      prompt: "React-ilovada forma yuborilishini qayta ishlovchi nima qilishi kerak?",
      options: [
        "Hech narsa: forma holatni oʻzi yangilaydi",
        "Sahifa qayta yuklanmasligi uchun `event.preventDefault()` ni chaqirishi va maʼlumotni qayta ishlashi",
        "`window.location.reload()` ni chaqirishi",
        "Formani sahifadan oʻchirishi",
      ],
      correct: 1,
      explanation:
        "Odatda brauzer formani serverga yuboradi va sahifani qayta yuklaydi, u bilan birga ilovaning holati ham yoʻqoladi.",
    },
  ],
};
