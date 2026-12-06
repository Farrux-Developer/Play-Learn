import type { Lesson } from "@/content/schema";

export const formsSemantics: Lesson = {
  id: "web-forms-semantics",
  slug: "forms-semantics",
  title: "Maʼnoli bloklar va formalar",
  summary:
    "Sahifani maʼnoli qismlarga qanday ajratish va toʻldirish mumkin boʻlgan forma qanday yigʻiladi.",
  minutes: 40,
  tasks: [
    {
      id: "web-forms-semantics-1",
      type: "web",
      title: "Sayt karkasi",
      prompt: `Sahifani maʼnoli bloklardan yigʻing:
- \`h1\` sarlavhasi va kamida ikkita havolali \`nav\` navigatsiyasi joylashgan \`header\`;
- \`h2\` kichik sarlavhasi va \`p\` xatboshisi boʻlgan \`main\`;
- mualliflik huquqi haqidagi xatboshili \`footer\`.`,
      hints: [
        "Bloklar ketma-ket keladi: `<header>…</header><main>…</main><footer>…</footer>`.",
        "Menyu havolalari — `nav` ichiga yigʻilgan oddiy `a` teglari.",
      ],
      starter: { html: "<!-- Karkasni shu yerda quring -->\n", css: "" },
      solution: {
        html: `<header>
  <h1>Choy ixlosmandlari klubi</h1>
  <nav>
    <a href="/">Bosh sahifa</a>
    <a href="/sorts">Navlar</a>
  </nav>
</header>
<main>
  <h2>Klubimiz haqida</h2>
  <p>Biz shanba kunlari yigʻilib, yangi navlarni tatib koʻramiz.</p>
</main>
<footer>
  <p>© 2026 Choy ixlosmandlari klubi</p>
</footer>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "header ichida h1 sarlavhasi bor", selector: "header h1" },
        {
          type: "element",
          label: "Navigatsiyada kamida ikkita havola bor",
          selector: "header nav a",
          min: 2,
        },
        { type: "element", label: "main ichida h2 kichik sarlavhasi bor", selector: "main h2" },
        { type: "element", label: "main ichida xatboshi bor", selector: "main p" },
        { type: "element", label: "Xatboshili footer bor", selector: "footer p" },
      ],
    },
    {
      id: "web-forms-semantics-2",
      type: "web",
      title: "Obuna formasi",
      prompt: `\`form\` formasini yasang:
- \`label\` yorligʻi \`for="email"\` atributi orqali \`input\` maydoniga bogʻlangan boʻlsin; maydonda \`id="email"\`, \`type="email"\` va boʻsh boʻlmagan \`name\` boʻlishi kerak;
- istalgan matnli \`<button type="submit">\` tugmasi.`,
      hints: [
        'Yorliq va maydonning bogʻlanishi: `<label for="email">…</label>` va `<input id="email" …>` — `for` va `id` qiymatlari bir xil.',
        'Pochta manzili uchun maydonga `type="email"` beriladi: matnda “@” borligini brauzerning oʻzi tekshiradi.',
      ],
      starter: { html: "<h2>Yangiliklarga obuna</h2>\n", css: "" },
      solution: {
        html: `<h2>Yangiliklarga obuna</h2>
<form>
  <label for="email">Pochtangiz</label>
  <input id="email" name="email" type="email">
  <button type="submit">Obuna boʻlish</button>
</form>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "Forma bor", selector: "form", count: 1 },
        {
          type: "element",
          label: "Yorliq id si email boʻlgan maydonga bogʻlangan",
          selector: 'form label[for="email"]',
        },
        {
          type: "attribute",
          label: "email maydonining turi — email",
          selector: "input#email",
          name: "type",
          value: "email",
        },
        {
          type: "attribute",
          label: "Maydonning name nomi bor",
          selector: "input#email",
          name: "name",
        },
        {
          type: "element",
          label: "Yuborish tugmasi bor",
          selector: 'form button[type="submit"]',
        },
      ],
    },
    {
      id: "web-forms-semantics-3",
      type: "web",
      title: "Ishtirokchi anketasi",
      prompt: `Anketa formasini toʻldiring:
- \`name="city"\` atributli va kamida uchta \`option\` variantli ochiladigan \`select\` roʻyxati;
- belgi katakchasi: \`type="checkbox"\` turidagi \`input\`, oʻz \`label\` yorligʻining **ichida**;
- \`name\` atributli koʻp qatorli \`textarea\` maydoni;
- kamida bitta maydon majburiy boʻlsin: \`required\` atributi.`,
      hints: [
        'Roʻyxat: `<select name="city"><option>Toshkent</option><option>Buxoro</option></select>`.',
        'Yorliq katakchani oʻrab turishi mumkin: `<label><input type="checkbox"> Roziman</label>`.',
        'Qiymatsiz atribut: `<input name="fio" required>`.',
      ],
      starter: {
        html: '<form>\n  <label>Ism <input name="fio" type="text"></label>\n  <!-- Qolganini qoʻshing -->\n  <button type="submit">Yuborish</button>\n</form>\n',
        css: "",
      },
      solution: {
        html: `<form>
  <label>Ism <input name="fio" type="text" required></label>
  <label>Shahar
    <select name="city">
      <option>Toshkent</option>
      <option>Buxoro</option>
      <option>Xiva</option>
    </select>
  </label>
  <label>Oʻzingiz haqingizda <textarea name="about"></textarea></label>
  <label><input type="checkbox" name="agree"> Qoidalarga roziman</label>
  <button type="submit">Yuborish</button>
</form>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Uch variantli ochiladigan city roʻyxati",
          selector: 'select[name="city"] option',
          min: 3,
        },
        {
          type: "element",
          label: "Belgi katakchasi label ichida",
          selector: 'label > input[type="checkbox"]',
        },
        { type: "attribute", label: "textarea da name bor", selector: "textarea", name: "name" },
        { type: "element", label: "Majburiy maydon bor", selector: "[required]" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "`header`, `main`, `footer` kabi maʼnoli teglar nima uchun kerak?",
      options: [
        "Ular sahifadagi blokning rangini oʻzgartiradi",
        "Ular brauzerlar va oʻqish dasturlariga sahifa qismi qanday vazifa bajarishini bildiradi",
        "Ularsiz sahifa ochilmaydi",
        "Ular rasmlarning yuklanishini tezlashtiradi",
      ],
      correct: 1,
      explanation:
        "Qidiruv tizimlari va koʻzi ojizlar uchun dasturlar sahifa tuzilishini shu teglarga qarab tushunadi: menyu qayerda, asosiy kontent qayerda, pastki qism qayerda.",
    },
    {
      prompt: "Yorliqni kiritish maydoniga atributlar orqali qanday bogʻlash mumkin?",
      options: [
        '`<label for="nick">` va `<input id="nick">`',
        '`<label id="nick">` va `<input for="nick">`',
        '`<label name="nick">` va `<input name="nick">`',
        "Hech qanday: ular oʻzi bogʻlanadi",
      ],
      correct: 0,
      explanation:
        "Yorliqdagi `for` qiymati maydonning `id` qiymati bilan bir xil boʻlishi kerak. Shunda yorliq bosilganda kursor maydonga tushadi.",
    },
    {
      prompt: 'Maydonga `type="email"` berilsa, nima oʻzgaradi?',
      options: [
        "Brauzer xatni oʻzi yuboradi",
        "Maydon majburiy boʻlib qoladi",
        "Brauzer pochta manzili kiritilganini tekshiradi va telefonda qulay klaviaturani koʻrsatadi",
        "Hech narsa: tur faqat rangga taʼsir qiladi",
      ],
      correct: 2,
      explanation:
        "Maydon turi brauzerga nima kiritilayotganini bildiradi. “@” borligini tekshirish va mos klaviaturani koʻrsatish — brauzerning ishi.",
    },
    {
      prompt: "Forma maydonidagi `name` atributi nima uchun kerak?",
      options: [
        "Maydonni boʻyash uchun",
        "Forma yuborilganda qiymat shu nom ostida yetib borishi uchun",
        "Maydonni yorliq bilan bogʻlash uchun",
        "Sahifa yangilanganda maydon yoʻqolib qolmasligi uchun",
      ],
      correct: 1,
      explanation:
        "Forma “nom — qiymat” juftliklarini yuboradi. `name` atributi yoʻq maydon yuborilmaydi.",
    },
    {
      prompt: "Koʻp qatorli matn — sharh yoki fikr uchun qaysi teg mos keladi?",
      options: ['`<input type="text">`', "`<textarea>`", "`<select>`", "`<label>`"],
      correct: 1,
      explanation:
        "text turidagi `input` bir qator uchun, `textarea` esa uzun matn uchun moʻljallangan.",
    },
  ],
};
