import type { Lesson } from "@/content/schema";

export const stateEvents: Lesson = {
  id: "web-state-events",
  slug: "state-events",
  title: "Holat va hodisalar",
  summary:
    "Komponentni maʼlumotni eslab qolishga va odamning harakatiga javoban ekranni oʻzgartirishga qanday oʻrgatish mumkin.",
  minutes: 50,
  tasks: [
    {
      id: "web-state-events-1",
      type: "code",
      language: "jsx",
      title: "Sanagich",
      prompt: `\`Counter\` komponentini yozing. U \`output\` elementida sonni (boshida — 0) va uchta tugmani koʻrsatadi:
- \`plus\` klassli \`button\` — sonni 1 ga oshiradi;
- \`minus\` klassli \`button\` — 1 ga kamaytiradi;
- \`reset\` klassli \`button\` — 0 ga qaytaradi.

Son holatda (\`useState\`) saqlanishi kerak.`,
      hints: [
        'Holat yarating: `const [count, setCount] = useState(0);`. `import { useState } from "react";` qatorini unutmang.',
        "Bosishni qayta ishlovchi `onClick` ga uzatiladi: `<button onClick={() => setCount(count + 1)}>`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction Counter() {\n  // Kodingiz\n}\n',
      solution: `import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <output>{count}</output>
      <button className="plus" onClick={() => setCount(count + 1)}>+1</button>
      <button className="minus" onClick={() => setCount(count - 1)}>−1</button>
      <button className="reset" onClick={() => setCount(0)}>Nolga qaytarish</button>
    </div>
  );
}
`,
      tests: [
        {
          name: "Boshida hisob 0 ga teng",
          code: 'const view = await render(Counter); expect(view.text("output")).toBe("0");',
        },
        {
          name: "Plyus tugmasi hisobni oshiradi",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".plus"); expect(view.text("output")).toBe("2");',
        },
        {
          name: "Minus tugmasi hisobni kamaytiradi",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".minus"); await view.click(".minus"); expect(view.text("output")).toBe("-1");',
        },
        {
          name: "Qaytarish tugmasi 0 ni tiklaydi",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".reset"); expect(view.text("output")).toBe("0");',
        },
      ],
    },
    {
      id: "web-state-events-2",
      type: "code",
      language: "jsx",
      title: "Tugma ostidagi sir",
      prompt: `\`Secret\` komponenti \`button\` tugmasini koʻrsatadi. Sir yashirin turganda tugmada “Koʻrsatish” deb yozilgan,
sahifada esa sirli xatboshi yoʻq. Tugma bosilgach, \`secret\` klassli va “Sir: 42” matnli \`p\` xatboshisi
paydo boʻladi, tugmadagi yozuv esa “Yashirish” ga oʻzgaradi. Yana bir marta bosilsa, sir qayta yashirinadi.`,
      hints: [
        "Holat mantiqiy boʻlishi mumkin: `const [isOpen, setIsOpen] = useState(false);`.",
        "Teskarisiga almashtirish: `setIsOpen(!isOpen)`.",
        'Xatboshini shartga qarab koʻrsatish: `{isOpen && <p className="secret">…</p>}`.',
      ],
      starter: 'import { useState } from "react";\n\nfunction Secret() {\n  // Kodingiz\n}\n',
      solution: `import { useState } from "react";

function Secret() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Yashirish" : "Koʻrsatish"}</button>
      {isOpen && <p className="secret">Sir: 42</p>}
    </div>
  );
}
`,
      tests: [
        {
          name: "Boshida sir yoʻq, tugmada “Koʻrsatish” yozilgan",
          code: 'const view = await render(Secret); expect(view.findAll(".secret")).toHaveLength(0); expect(view.text("button")).toBe("Koʻrsatish");',
        },
        {
          name: "Bosilgandan keyin sir koʻrinadi",
          code: 'const view = await render(Secret); await view.click("button"); expect(view.text(".secret")).toBe("Sir: 42"); expect(view.text("button")).toBe("Yashirish");',
        },
        {
          name: "Ikkinchi bosish sirni yana yashiradi",
          code: 'const view = await render(Secret); await view.click("button"); await view.click("button"); expect(view.findAll(".secret")).toHaveLength(0); expect(view.text("button")).toBe("Koʻrsatish");',
        },
      ],
    },
    {
      id: "web-state-events-3",
      type: "code",
      language: "jsx",
      title: "Jonli salomlashuv",
      prompt: `\`LiveGreeting\` komponentida \`input\` kiritish maydoni va \`p\` xatboshisi bor. Maydon boʻsh turganda xatboshida
“Ismingizni kiriting” deb yozilgan. Odam yoza boshlashi bilan xatboshi “Salom, <kiritilgan matn>!” ni koʻrsatadi.
Maydon **boshqariladigan** boʻlishi kerak: uning qiymati holatdan olinadi.`,
      hints: [
        'Matn uchun holat: `const [name, setName] = useState("");`.',
        "Boshqariladigan maydonning ikki atributi bor: `value={name}` va `onChange={(event) => setName(event.target.value)}`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction LiveGreeting() {\n  // Kodingiz\n}\n',
      solution: `import { useState } from "react";

function LiveGreeting() {
  const [name, setName] = useState("");

  return (
    <div>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <p>{name === "" ? "Ismingizni kiriting" : \`Salom, \${name}!\`}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "Boshida “Ismingizni kiriting” koʻrsatmasi turadi",
          code: 'const view = await render(LiveGreeting); expect(view.text("p")).toBe("Ismingizni kiriting");',
        },
        {
          name: "Salomlashuv yozilgan sari oʻzgaradi",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Lola"); expect(view.text("p")).toBe("Salom, Lola!"); await view.type("input", "Aziz"); expect(view.text("p")).toBe("Salom, Aziz!");',
        },
        {
          name: "Maydon kiritilgan qiymatni koʻrsatadi",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Anvar"); expect(view.find("input").value).toBe("Anvar");',
        },
        {
          name: "Ism oʻchirilsa, yana uni kiritishni soʻraydi",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Anvar"); await view.type("input", ""); expect(view.text("p")).toBe("Ismingizni kiriting");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Nima uchun sanagichga oddiy `let count = 0` oʻzgaruvchisi yetarli emas?",
      options: [
        "Oddiy oʻzgaruvchilarni oʻzgartirib boʻlmaydi",
        "Oddiy oʻzgaruvchining oʻzgarishi Reactni komponentni qayta chizishga majbur qilmaydi, qayta chizilganda esa u dastlabki holiga qaytadi",
        "Reactda `let` ishlatib boʻlmaydi",
        "Oddiy oʻzgaruvchilar sekinroq ishlaydi",
      ],
      correct: 1,
      explanation:
        "Komponent — har bir qayta chizishda boshidan bajariladigan funksiya. Holat esa chaqiruvlar orasida Reactda saqlanadi va oʻzgarish haqida xabar bera oladi.",
    },
    {
      prompt: "`useState(0)` chaqiruvi nimani qaytaradi?",
      options: [
        "Faqat joriy qiymatni",
        "Ikki elementli massivni: joriy qiymat va uni oʻzgartiradigan funksiya",
        "1 qoʻshadigan funksiyani",
        "`value` va `set` maydonli obyektni",
      ],
      correct: 1,
      explanation:
        "Shuning uchun `const [count, setCount] = useState(0)` deb yoziladi: birinchi nom — qiymat, ikkinchisi — uni oʻzgartiradigan funksiya.",
    },
    {
      prompt: "`setCount(count + 1)` chaqirilgandan keyin nima boʻladi?",
      options: [
        "`count` oʻzgaruvchisi funksiyaning joriy chaqiruvida bir zumda oʻzgaradi",
        "React yangi qiymatni eslab qoladi va ekranni yangilash uchun komponentni qayta chaqiradi",
        "Sahifa toʻliq qayta yuklanadi",
        "Hech narsa: yana `render()` ni chaqirish kerak",
      ],
      correct: 1,
      explanation:
        "Setter funksiyasi komponentni qayta chizish navbatiga qoʻyadi. Keyingi chaqiruvda `count` allaqachon yangi boʻladi.",
    },
    {
      prompt: "Reactda tugma bosilishiga qanday toʻgʻri obuna boʻlinadi?",
      options: [
        "`<button onClick={() => setCount(1)}>`",
        '`<button onclick="setCount(1)">`',
        "`<button click={setCount(1)}>`",
        "`<button onClick={setCount(1)}>`",
      ],
      correct: 0,
      explanation:
        "`onClick` ga **funksiya** uzatiladi. `onClick={setCount(1)}` yozuvi setterni toʻgʻridan-toʻgʻri chizish paytida chaqiradi va ilova cheksiz aylanib qoladi.",
    },
    {
      prompt: "Holatdagi massiv qanday yangilanadi?",
      options: [
        "`items.push(x)` ni, keyin `setItems(items)` ni chaqirib",
        "Yangi massiv yaratib: `setItems([...items, x])`",
        "Shunchaki `items[0] = x` deb oʻzgartirib",
        "Bunday qilib boʻlmaydi: holatda massiv saqlash mumkin emas",
      ],
      correct: 1,
      explanation:
        "React oʻzgarishni faqat unga **yangi** qiymat berilgandagina sezadi. Eski massivni joyida oʻzgartirish sezilmay qoladi.",
    },
  ],
};
