import type { Lesson } from "@/content/schema";

export const listsConditions: Lesson = {
  id: "web-lists-conditions",
  slug: "lists-conditions",
  title: "Roʻyxatlar va shartli renderlash",
  summary:
    "Maʼlumotlar massivini sahifada qanday koʻrsatish hamda interfeys qismlarini shartga qarab qanday yashirish va almashtirish.",
  minutes: 45,
  tasks: [
    {
      id: "web-lists-conditions-1",
      type: "code",
      language: "jsx",
      title: "Mevalar roʻyxati",
      prompt: `\`FruitList\` komponenti \`fruits\` satrlar massivini oladi va markerli \`ul\` roʻyxatini qaytaradi,
unda har bir mevaga bitta \`li\` bandi toʻgʻri keladi. Har bir bandga noyob
\`key\` berishni unutmang — mevaning oʻzi boʻlaveradi.`,
      hints: [
        "Massivni elementlar massiviga `map` aylantira oladi: `fruits.map((fruit) => <li>{fruit}</li>)`.",
        "Kalit — `map` ichidagi elementning `key` atributi: `<li key={fruit}>…</li>`.",
      ],
      starter: "function FruitList({ fruits }) {\n  // Roʻyxatni qaytaring\n}\n",
      solution: `function FruitList({ fruits }) {
  return (
    <ul>
      {fruits.map((fruit) => (
        <li key={fruit}>{fruit}</li>
      ))}
    </ul>
  );
}
`,
      tests: [
        {
          name: "Har bir mevaga — oʻz bandi",
          code: 'const view = await render(FruitList, { fruits: ["olma", "nok", "gilos"] }); expect(view.findAll("ul > li").map((li) => li.textContent)).toEqual(["olma", "nok", "gilos"]);',
        },
        {
          name: "Har bir bandning noyob key qiymati bor",
          code: 'const items = findElements(FruitList({ fruits: ["olma", "nok"] }), "li"); expect(items.map((li) => li.key)).toEqual(["olma", "nok"]);',
        },
        {
          name: "Boʻsh massiv boʻsh roʻyxat beradi",
          code: 'const view = await render(FruitList, { fruits: [] }); expect(view.findAll("li")).toHaveLength(0);',
        },
      ],
    },
    {
      id: "web-lists-conditions-2",
      type: "code",
      language: "jsx",
      title: "Kelgan xabarlar",
      prompt: `\`Inbox\` komponenti \`messages\` satrlar massivini oladi:
- u boʻsh boʻlsa, \`empty\` klassli va “Yangi xabar kelmagan” matnli \`p\` xatboshisini qaytaradi;
- aks holda “Xabarlar: N” matnli \`h2\` sarlavhasini (N — ularning soni) va har bir xabarga
bitta \`li\` toʻgʻri keladigan \`ul\` roʻyxatini qaytaradi.`,
      hints: [
        "Tekshiruv belgilashdan oldin bajariladi: `if (messages.length === 0) { return <p …>…</p>; }`.",
        "Sonni sarlavhaga qoʻyish mumkin: `<h2>Xabarlar: {messages.length}</h2>`.",
        "`<>…</>` fragmenti ortiqcha element qoʻshmasdan sarlavha va roʻyxatni yonma-yon qaytarish imkonini beradi.",
      ],
      starter: "function Inbox({ messages }) {\n  // Kodingiz\n}\n",
      solution: `function Inbox({ messages }) {
  if (messages.length === 0) {
    return <p className="empty">Yangi xabar kelmagan</p>;
  }

  return (
    <>
      <h2>Xabarlar: {messages.length}</h2>
      <ul>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </>
  );
}
`,
      tests: [
        {
          name: "Boʻsh quti: “Yangi xabar kelmagan” xabari",
          code: 'const view = await render(Inbox, { messages: [] }); expect(view.text("p.empty")).toBe("Yangi xabar kelmagan"); expect(view.findAll("ul")).toHaveLength(0);',
        },
        {
          name: "Xabarlar bor: sarlavha va roʻyxat",
          code: 'const view = await render(Inbox, { messages: ["Salom", "Ishlar qalay?"] }); expect(view.text("h2")).toBe("Xabarlar: 2"); expect(view.findAll("li").map((li) => li.textContent)).toEqual(["Salom", "Ishlar qalay?"]); expect(view.findAll(".empty")).toHaveLength(0);',
        },
      ],
    },
    {
      id: "web-lists-conditions-3",
      type: "code",
      language: "jsx",
      title: "Holat belgisi",
      prompt: `\`StatusBadge\` komponenti \`isOnline\` mantiqiy xossasini va majburiy boʻlmagan \`typing\` xossasini oladi.
U \`badge\` klassli \`span\` qaytaradi:
- \`isOnline\` rost boʻlsa, klassga \`online\` qoʻshiladi, matn esa — “Tarmoqda”;
- aks holda \`offline\` qoʻshiladi, matn esa — “Tarmoqda emas”.

\`typing\` rost boʻlganda, matndan keyin \`<em className="typing">yozmoqda…</em>\` koʻrsatiladi.`,
      hints: [
        "Ikki variantdan birini tanlashni ternar operator bilan yozish qulay: `shart ? qiymat1 : qiymat2`.",
        "“Faqat shunday boʻlsagina koʻrsat” degani `{typing && <em>…</em>}` deb yoziladi.",
        'Klass satrlardan yigʻiladi: `className={isOnline ? "badge online" : "badge offline"}`.',
      ],
      starter: "function StatusBadge({ isOnline, typing }) {\n  // Kodingiz\n}\n",
      solution: `function StatusBadge({ isOnline, typing }) {
  return (
    <span className={isOnline ? "badge online" : "badge offline"}>
      {isOnline ? "Tarmoqda" : "Tarmoqda emas"}
      {typing && <em className="typing">yozmoqda…</em>}
    </span>
  );
}
`,
      tests: [
        {
          name: "Odam tarmoqda",
          code: 'const view = await render(StatusBadge, { isOnline: true }); expect(view.findAll("span.badge.online")).toHaveLength(1); expect(view.text("span.badge")).toBe("Tarmoqda");',
        },
        {
          name: "Odam tarmoqda emas",
          code: 'const view = await render(StatusBadge, { isOnline: false }); expect(view.findAll("span.badge.offline")).toHaveLength(1); expect(view.text("span.badge")).toBe("Tarmoqda emas");',
        },
        {
          name: "“yozmoqda…” belgisi faqat xossa berilganda chiqadi",
          code: 'const quiet = await render(StatusBadge, { isOnline: true }); expect(quiet.findAll(".typing")).toHaveLength(0); const busy = await render(StatusBadge, { isOnline: true, typing: true }); expect(busy.text(".typing")).toBe("yozmoqda…");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Maʼlumotlar massivi belgilash elementlari koʻrinishida qanday chiqariladi?",
      options: [
        "`map` chaqirilib, har bir element uchun belgilash qaytariladi",
        "`{massiv}` deb yoziladi — React oʻzi tushunib oladi",
        "Toʻgʻridan-toʻgʻri JSX ichida `for` sikli ishlatiladi",
        "Buning iloji yoʻq",
      ],
      correct: 0,
      explanation:
        "`map` maʼlumotlar massivini elementlar massiviga aylantiradi. React bunday massivlarni chiqara oladi.",
    },
    {
      prompt: "Roʻyxat elementlaridagi `key` atributi nima uchun kerak?",
      options: [
        "Elementlarni har xil rangga boʻyash uchun",
        "Roʻyxat oʻzgarganda React elementlarni bir-biridan ajrata olishi uchun",
        "Elementlarni oʻchirishni taqiqlash uchun",
        "Saralash tartibini berish uchun",
      ],
      correct: 1,
      explanation:
        "React kalitga qarab qaysi element qoʻshilgani, oʻchirilgani yoki surilganini tushunadi va faqat keraklilarini yangilaydi.",
    },
    {
      prompt: "Odatda `key` sifatida nimani ishlatish tavsiya ETILMAYDI?",
      options: [
        "Maʼlumotlardagi noyob identifikatorni",
        "Roʻyxat oʻzgarishi mumkin boʻlsa, elementning massivdagi tartib raqamini",
        "Foydalanuvchining noyob ismini",
        "Mahsulot artikulini",
      ],
      correct: 1,
      explanation:
        "Elementlar qoʻshilsa, oʻchirilsa yoki oʻrni almashtirilsa, indekslar suriladi va React qaysi element qaysi ekanini adashtiradi. Barqaror identifikatorni oling.",
    },
    {
      prompt: "`{isAdmin && <AdminPanel />}` yozuvi nimani koʻrsatadi?",
      options: [
        "`AdminPanel` ni — har doim",
        "`AdminPanel` ni — faqat `isAdmin` rost boʻlsa",
        "`AdminPanel` ni — faqat `isAdmin` yolgʻon boʻlsa",
        "Xatoni: bunday yozib boʻlmaydi",
      ],
      correct: 1,
      explanation:
        "`&&` operatori oʻng qismni faqat chap qism rost boʻlgandagina qaytaradi. Aks holda belgilashda hech narsa paydo boʻlmaydi.",
    },
    {
      prompt: "“Yo unisi, yo bunisi” degan tanlov toʻgʻridan-toʻgʻri JSX ichida qanday yoziladi?",
      options: [
        '`{if (a) "ha" else "yoʻq"}`',
        '`{a ? "ha" : "yoʻq"}`',
        '`{a switch "ha"}`',
        '`{either(a, "ha", "yoʻq")}`',
      ],
      correct: 1,
      explanation:
        "Jingalak qavs ichida faqat ifodalar yozish mumkin, `if` esa operator. Ikki qiymatdan birini tanlash uchun `? :` ternar operatori xizmat qiladi.",
    },
  ],
};
