import type { Lesson } from "@/content/schema";

export const props: Lesson = {
  id: "web-props",
  slug: "props",
  title: "Xossalar (props) va ichki kontent",
  summary:
    "Maʼlumotni bir komponentdan boshqasiga qanday uzatish va komponentlarni universal qilish.",
  minutes: 40,
  tasks: [
    {
      id: "web-props-1",
      type: "code",
      language: "jsx",
      title: "Shaxsiy salomlashuv",
      prompt: `\`Greeting\` komponenti \`name\` xossasini oladi va “Salom, <ism>!” matnli \`h2\`
sarlavhasini koʻrsatadi. Masalan, \`name="Aziz"\` uchun — “Salom, Aziz!”.`,
      hints: [
        "Xossalar funksiyaga bitta obyekt boʻlib keladi: `function Greeting(props) { … props.name … }`.",
        "Keraklisini darhol qavs ichida ajratib olish qulayroq: `function Greeting({ name }) { … }`.",
      ],
      starter: "function Greeting() {\n  // “Salom, <ism>!” matnini koʻrsating\n}\n",
      solution: "function Greeting({ name }) {\n  return <h2>Salom, {name}!</h2>;\n}\n",
      tests: [
        {
          name: "Aziz bilan salomlashadi",
          code: 'const view = await render(Greeting, { name: "Aziz" }); expect(view.text("h2")).toBe("Salom, Aziz!");',
        },
        {
          name: "Boshqa odam bilan salomlashadi",
          code: 'const view = await render(Greeting, { name: "Lola" }); expect(view.text("h2")).toBe("Salom, Lola!");',
        },
      ],
    },
    {
      id: "web-props-2",
      type: "code",
      language: "jsx",
      title: "Mahsulot kartochkasi",
      prompt: `\`title\` va \`price\` xossali \`ProductCard\` komponentini yozing. U \`product\` klassli
\`div\` qaytaradi, uning ichida:
- nomi yozilgan \`h3\` sarlavhasi;
- narxi “1200 soʻm” koʻrinishida yozilgan \`p\` xatboshisi.

Narx berilmasa, “narxi soʻrov boʻyicha” deb koʻrsating (xossaning odatiy qiymati).`,
      hints: [
        'Odatiy qiymat ajratib olish paytida beriladi: `function ProductCard({ title, price = "narxi soʻrov boʻyicha" })`.',
        "Soʻmli narx: `<p>{price} soʻm</p>`. Lekin “narxi soʻrov boʻyicha” uchun “soʻm” soʻzi kerak emas: har xil matnni qanday qaytarishni oʻylab koʻring.",
      ],
      starter: "function ProductCard() {\n  // Kodingiz\n}\n",
      solution: `function ProductCard({ title, price }) {
  const label = price === undefined ? "narxi soʻrov boʻyicha" : \`\${price} soʻm\`;

  return (
    <div className="product">
      <h3>{title}</h3>
      <p>{label}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "Nomi va narxini koʻrsatadi",
          code: 'const view = await render(ProductCard, { title: "Choynak", price: 1200 }); expect(view.text(".product h3")).toBe("Choynak"); expect(view.text(".product p")).toBe("1200 soʻm");',
        },
        {
          name: "Narxsiz — “narxi soʻrov boʻyicha”",
          code: 'const view = await render(ProductCard, { title: "Choynak" }); expect(view.text(".product p")).toBe("narxi soʻrov boʻyicha");',
        },
      ],
    },
    {
      id: "web-props-3",
      type: "code",
      language: "jsx",
      title: "Kontentli panel",
      prompt: `Universal \`Panel\` oʻramini yasang. U \`title\` va **ichki kontentni**
(\`children\`) qabul qiladi hamda \`panel\` klassli \`section\` qaytaradi: avval \`title\` yozilgan \`h2\` sarlavhasi,
uning ostida esa panel ichiga solingan hamma narsa.`,
      hints: [
        "`<Panel>…</Panel>` teglari orasiga yozilgan hamma narsa maxsus `children` xossasiga keladi.",
        "Uni jingalak qavslar bilan chiqaring: `{children}`.",
      ],
      starter: "function Panel() {\n  // Kodingiz\n}\n",
      solution: `function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
`,
      tests: [
        {
          name: "Panel sarlavhasi koʻrsatilgan",
          code: 'const view = await render(Panel, { title: "Yangiliklar" }); expect(view.text("section.panel > h2")).toBe("Yangiliklar");',
        },
        {
          name: "Ichki kontent panel ichida turibdi",
          code: 'const inner = React.createElement("p", null, "Panel ichida"); const view = await render(Panel, { title: "Yangiliklar", children: inner }); expect(view.text("section.panel p")).toBe("Panel ichida");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Komponent ota komponentdan maʼlumotni qanday oladi?",
      options: [
        "Xossalar (props) orqali",
        "Global oʻzgaruvchilar orqali",
        "CSS-klasslar orqali",
        "Hech qanday: komponent hammasini oʻzi biladi",
      ],
      correct: 0,
      explanation:
        "Xossalar — komponentning “argumentlari”. Ota komponent ularni belgilashda atribut qilib yozadi, komponent esa obyekt koʻrinishida oladi.",
    },
    {
      prompt: '`<Avatar size={48} name="Aziz" />` yozuvi nimani anglatadi?',
      options: [
        "`Avatar` komponenti `size` (48 soni) va `name` (“Aziz” satri) xossalarini oladi",
        "Komponent ikkita bir xil matn oladi",
        "Bu xato: sonlarni uzatib boʻlmaydi",
        "Bu ikkita komponent yaratadi",
      ],
      correct: 0,
      explanation:
        "Satrlarni qoʻshtirnoqda yozish mumkin, qolgan hammasi — sonlar, massivlar, funksiyalar — jingalak qavsda yoziladi.",
    },
    {
      prompt: 'Xossalarni komponent ichida oʻzgartirish mumkinmi (`props.name = "Lola"`)?',
      options: [
        "Ha, bu maʼlumotni oʻzgartirishning asosiy usuli",
        "Yoʻq: xossalar faqat oʻqish uchun, ularni ota komponent oʻzgartiradi",
        "Ha, lekin faqat sonlarni",
        "Ha, lekin faqat strelkali funksiyalarda",
      ],
      correct: 1,
      explanation:
        "Reactda maʼlumot yuqoridan pastga oqadi va faqat oʻqiladi. Qiymat oʻzgarib turishi uchun u holatda saqlanadi (bu haqda keyingi darslarda).",
    },
    {
      prompt: "`children` nima?",
      options: [
        "Loyihaning ichki fayllari roʻyxati",
        "Komponentning ochuvchi va yopuvchi teglari orasiga yozilgan kontent",
        "Uslub nomi",
        "Komponentdagi xossalar soni",
      ],
      correct: 1,
      explanation:
        "`<Panel>matn</Panel>` yozuvidagi “matn” soʻzi `props.children` ga tushadi. Ixtiyoriy kontent uchun oʻramlar shunday yasaladi.",
    },
    {
      prompt: "Xossa uzatilmasa, nima boʻladi?",
      options: [
        "React oʻzi boʻsh satr qoʻyadi",
        "Odatiy qiymati boʻlmasa, xossa `undefined` ga teng boʻladi",
        "Ilova butunlay buziladi",
        "React qiymatni qoʻshni komponentdan oladi",
      ],
      correct: 1,
      explanation:
        "Tushirib qoldirilgan xossa — `undefined`. Shuning uchun majburiy boʻlmagan xossalarga odatiy qiymat beriladi: `function Card({ size = 16 })`.",
    },
  ],
};
