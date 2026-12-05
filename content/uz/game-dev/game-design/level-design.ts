import type { Lesson } from "@/content/schema";

export const levelDesign: Lesson = {
  id: "game-level-design",
  slug: "level-design",
  title: "Darajalar dizayni va oʻyinchini oʻrgatish",
  summary:
    "Darajani oʻtib boʻladigan va oʻyinchini uzun tushuntirishlarsiz oʻynashga oʻrgatadigan qilib qanday qurish kerak.",
  minutes: 55,
  tasks: [
    {
      id: "game-level-design-1",
      type: "code",
      language: "javascript",
      title: "Labirintni tekshirish",
      prompt: `Labirint-daraja satrlar roʻyxati bilan berilgan: \`#\` — devor, \`.\` — pol, \`S\` — start, \`E\` — chiqish. \`checkLevel(grid)\` funksiyasini yozing:
u **muammo kodlari** massivini qaytaradi (daraja joyida boʻlsa — boʻsh):
- \`"ragged"\` — satrlar uzunligi har xil (bu holda faqat shu kodni qaytaring);
- \`"start"\` — start bitta emas (roppa-rosa bitta \`S\` boʻlishi kerak);
- \`"exit"\` — chiqish bitta emas (roppa-rosa bitta \`E\` boʻlishi kerak);
- \`"unreachable"\` — start va chiqish toʻgʻri berilgan, lekin \`S\` dan \`E\` ga yetib boʻlmaydi. Kataklar boʻylab yuqoriga, pastga, chapga, oʻngga yurish mumkin, lekin devor orqali emas.

Kodlar \`start\`, \`exit\`, \`unreachable\` tartibida keladi. Yoʻlni tekshirish uchun eniga qarab aylanib chiqishdan foydalaning (graflar haqidagi darsdagidek).`,
      hints: [
        'Belgilarni sanang: `grid.join("").split("S").length - 1` — `S` lar soni.',
        '`S` va `E` ning koordinatalarini toping, soʻng `S` dan eniga qarab aylanib chiqishni boshlang: kataklar navbati va borilgan kataklar toʻplami (katak kaliti — `"x,y"` satri).',
        "Qoʻshni kataklar — `[0, 1], [0, -1], [1, 0], [-1, 0]` siljishlari; chegaradan chiqmang va `#` ga kirmang.",
      ],
      starter: "function checkLevel(grid) {\n  // Muammo kodlari massivini qaytaring\n}\n",
      solution: `function checkLevel(grid) {
  if (grid.some((row) => row.length !== grid[0].length)) return ["ragged"];

  const cells = grid.join("");
  const starts = cells.split("S").length - 1;
  const exits = cells.split("E").length - 1;
  const problems = [];
  if (starts !== 1) problems.push("start");
  if (exits !== 1) problems.push("exit");
  if (problems.length > 0) return problems;

  let queue = [];
  grid.forEach((row, y) => {
    if (row.includes("S")) queue = [[row.indexOf("S"), y]];
  });
  const seen = new Set([queue[0].join(",")]);

  while (queue.length > 0) {
    const [x, y] = queue.shift();
    if (grid[y][x] === "E") return [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const inside = ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length;
      if (inside && grid[ny][nx] !== "#" && !seen.has(nx + "," + ny)) {
        seen.add(nx + "," + ny);
        queue.push([nx, ny]);
      }
    }
  }

  return ["unreachable"];
}
`,
      tests: [
        {
          name: "Oʻtib boʻladigan daraja",
          code: 'expect(checkLevel(["S.#.", "..#E", "...."])).toEqual([]);',
        },
        {
          name: "Chiqish devor bilan toʻsilgan",
          code: 'expect(checkLevel(["S#E", "###"])).toEqual(["unreachable"]);',
        },
        {
          name: "Start yoki chiqish yoʻq",
          code: 'expect(checkLevel(["...", ".E."])).toEqual(["start"]); expect(checkLevel(["S..", "..."])).toEqual(["exit"]); expect(checkLevel(["...", "..."])).toEqual(["start", "exit"]);',
        },
        {
          name: "Bir nechta start",
          code: 'expect(checkLevel(["S.S", "..E"])).toEqual(["start"]);',
        },
        {
          name: "Satrlar uzunligi har xil",
          code: 'expect(checkLevel(["S..", "..", "..E"])).toEqual(["ragged"]);',
        },
        {
          name: "Yoʻl uzun va egri-bugri",
          code: 'expect(checkLevel(["S.###", "#.#..", "#.#.#", "#...E"])).toEqual([]);',
        },
      ],
    },
    {
      id: "game-level-design-2",
      type: "code",
      language: "javascript",
      title: "Oʻyinchini qanday tartibda oʻrgatish kerak",
      prompt: `Yangi mexanikalar asta-sekin kiritiladi: oʻyinchi oddiy sakrashni oʻzlashtirmaguncha undan ikki karra sakrashni talab qilib boʻlmaydi. Har bir mexanikaning
**old shartlari** bor: oʻyinchi oldinroq bilib olishi kerak boʻlgan mexanikalar. Ular \`{ mexanika: [old shartlar] }\` obyekti bilan tasvirlanadi, masalan
\`{ "sakrash": [], "ikki karra sakrash": ["sakrash"] }\`. \`teachingOrder(mechanics)\` funksiyasini yozing: u mexanika nomlari massivini
oʻrgatish tartibida qaytaradi, bunda **har bir mexanika oʻzining barcha old shartlaridan keyin turadi**. Bogʻliqliklarda yopiq aylana boʻlsa (A uchun B kerak, B uchun esa A) —
\`null\` qaytaring. Mustaqil mexanikalar orasidagi aniq tartib muhim emas.`,
      hints: [
        "Chuqurlikka qarab aylanib chiqish: har bir mexanika uchun avval uning barcha old shartlarini tartib bilan joylang, soʻng oʻzini qoʻshing.",
        "Ikkita toʻplam yarating: `done` (allaqachon roʻyxatda) va `visiting` (hozir qayta ishlanmoqda). `visiting` dagi mexanikaga qaytib kelsangiz — bu aylana.",
        "Aylana topilsa, buni belgilab qoʻying va oxirida `null` qaytaring.",
      ],
      starter:
        "function teachingOrder(mechanics) {\n  // Nomlar massivini yoki null ni qaytaring\n}\n",
      solution: `function teachingOrder(mechanics) {
  const order = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name) {
    if (done.has(name)) return true;
    if (visiting.has(name)) return false;

    visiting.add(name);
    for (const required of mechanics[name] ?? []) {
      if (!visit(required)) return false;
    }
    visiting.delete(name);
    done.add(name);
    order.push(name);

    return true;
  }

  for (const name of Object.keys(mechanics)) {
    if (!visit(name)) return null;
  }

  return order;
}
`,
      tests: [
        {
          name: "Old shartlar doim oldinroq turadi",
          code: 'const mechanics = { "devorda sirpanish": ["devor", "ikki karra sakrash"], "ikki karra sakrash": ["sakrash"], "devor": ["sakrash"], "sakrash": [] }; const order = teachingOrder(mechanics); expect([...order].sort()).toEqual(Object.keys(mechanics).sort()); for (const [name, required] of Object.entries(mechanics)) { for (const need of required) { expect(order.indexOf(need), `${need} ${name} dan oldin`).toBeLessThan(order.indexOf(name)); } }',
        },
        {
          name: "Mustaqil mexanikalarning hammasi qoladi",
          code: 'expect(teachingOrder({ "yugurish": [], "sakrash": [] }).sort()).toEqual(["sakrash", "yugurish"]);',
        },
        {
          name: "Yopiq aylanani oʻrganib boʻlmaydi",
          code: 'expect(teachingOrder({ "a": ["b"], "b": ["a"] })).toBeNull(); expect(teachingOrder({ "a": ["a"] })).toBeNull();',
        },
        {
          name: "Alohida tasvirlanmagan old shart ham tartibga kiradi",
          code: 'const order = teachingOrder({ "ikki karra sakrash": ["sakrash"] }); expect(order).toEqual(["sakrash", "ikki karra sakrash"]);',
        },
        { name: "Boʻsh oʻyin — boʻsh tartib", code: "expect(teachingOrder({})).toEqual([]);" },
      ],
    },
    {
      id: "game-level-design-3",
      type: "code",
      language: "javascript",
      title: "Oʻyinchilar qayerda tiqilib qoladi",
      prompt: `Pleytestdan soʻng sizda har bir daraja boʻyicha maʼlumot bor: \`{ level, tries, wins }\` (nechta urinish boʻlgani va ulardan nechtasi gʻalaba bilan tugagani).
\`hardLevels(reports, limit)\` funksiyasini yozing: u muvaffaqiyatsizliklar ulushi \`limit\` dan **qatʼiy katta** boʻlgan darajalarning **nomlarini** qaytaradi
(masalan, 0.6 — bu 60%), eng qiyinlaridan boshlab (muvaffaqiyatsizliklar ulushi kamayishi boʻyicha; teng boʻlsa — nomi boʻyicha). Muvaffaqiyatsizliklar ulushi — \`1 − wins / tries\`.
Urinishsiz darajalarni (\`tries = 0\`) tashlab keting.`,
      hints: [
        "Avval `tries > 0` boʻlgan darajalarni saralab oling.",
        "Har biriga muvaffaqiyatsizliklar ulushini qoʻshing va saralang: `(a, b) => b.failRate - a.failRate || a.level.localeCompare(b.level)`.",
      ],
      starter:
        "function hardLevels(reports, limit) {\n  // Daraja nomlari massivini qaytaring\n}\n",
      solution: `function hardLevels(reports, limit) {
  return reports
    .filter((report) => report.tries > 0)
    .map((report) => ({ level: report.level, failRate: 1 - report.wins / report.tries }))
    .filter((report) => report.failRate > limit)
    .sort((a, b) => b.failRate - a.failRate || a.level.localeCompare(b.level))
    .map((report) => report.level);
}
`,
      tests: [
        {
          name: "Juda qiyin darajalarni topadi",
          code: 'const reports = [{ level: "1-1", tries: 20, wins: 18 }, { level: "1-2", tries: 20, wins: 5 }, { level: "1-3", tries: 10, wins: 2 }, { level: "1-4", tries: 10, wins: 6 }]; expect(hardLevels(reports, 0.6)).toEqual(["1-3", "1-2"]);',
        },
        {
          name: "Tartib: eng qiyinlari birinchi, teng boʻlsa nomi boʻyicha",
          code: 'const reports = [{ level: "b", tries: 10, wins: 2 }, { level: "a", tries: 10, wins: 2 }, { level: "c", tries: 10, wins: 0 }]; expect(hardLevels(reports, 0.5)).toEqual(["c", "a", "b"]);',
        },
        {
          name: "Chegara qatʼiy: roppa-rosa limit hisobga olinmaydi",
          code: 'expect(hardLevels([{ level: "x", tries: 10, wins: 4 }], 0.6)).toEqual([]);',
        },
        {
          name: "Urinishsiz darajalar tashlab ketiladi",
          code: 'expect(hardLevels([{ level: "yangi", tries: 0, wins: 0 }], 0)).toEqual([]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Oʻyinchini yangi mexanikaga oʻrgatishning eng yaxshi yoʻli qanday?",
      options: [
        "Uni oʻzi sinab koʻrishi uchun xavfsiz imkoniyat berish, soʻng koʻnikmani tekshirish va shundan keyingina murakkablashtirish",
        "Oʻyin boshlanishidan oldin qoidalar yozilgan uzun matnni koʻrsatish",
        "Umuman tushuntirmaslik: oʻzlari topib olsin",
        "Darhol eng qiyin vaziyatga qoʻyish",
      ],
      correct: 0,
      explanation:
        "Odamlar harakat orqali oʻrganadi. “Tanishuv — tekshiruv — burilish” (teach, test, twist) sxemasi mexanikani yoʻriqnoma oʻqimasdan oʻzlashtirish imkonini beradi.",
    },
    {
      prompt: "Mexanikaga oʻrgatish sxemasidagi “burilish” (twist) nimani anglatadi?",
      options: [
        "Tanish mexanikaning kutilmagan, lekin halol murakkablashuvi; u mexanikani yangicha qoʻllashni talab qiladi",
        "Darajada kameraning burilishi",
        "Bosh qahramonning almashishi",
        "Mexanikani oʻyindan olib tashlash",
      ],
      correct: 0,
      explanation:
        "Avval oʻyinchi chuqurlar ustidan sakraydi, keyin harakatlanuvchi platformali chuqurlar ustidan. Tanish narsa yangi maʼno kasb etadi: oʻyinchiga qiziq va u sarosimaga tushmaydi.",
    },
    {
      prompt: "Oʻyinlarda nazorat nuqtalari (chekpointlar) nima uchun kerak?",
      options: [
        "Muvaffaqiyatsizlikdan soʻng oʻyinchi juda koʻp yutugʻini yoʻqotmasligi va alam bilan oʻyinni tashlab ketmasligi uchun",
        "Oʻtish vaqtini uzaytirish uchun",
        "Saqlashni taqiqlash uchun",
        "Reklama koʻrsatish uchun",
      ],
      correct: 0,
      explanation:
        "Xatoning bahosi sinovga mutanosib boʻlishi kerak: qisqa ortga qaytish “yana bir urinib koʻrish”ga, yarim soatlik yutuqni yoʻqotish esa toʻxtatishga undaydi.",
    },
    {
      prompt:
        "Pleytestlarda muayyan darajadagi muvaffaqiyatsizliklarning yuqori ulushi nimani koʻrsatadi?",
      options: [
        "Daraja, ehtimol, juda qiyin yoki tushunarsiz: oʻyinchilar aynan qayerda tiqilib qolayotganini aniqlash kerak",
        "Oʻyinchilar dangasa ekanini",
        "Daraja mukammal ekanini",
        "Oʻyinda xato yoʻqligini",
      ],
      correct: 0,
      explanation:
        "Maʼlumotlar qayerga qarash kerakligini aytadi. Lekin sabab turlicha boʻladi: juda qiyin, nima qilish tushunarsiz yoki ishora yoʻq. Aynan qaysi biri ekanini oʻyinchilarni kuzatish tushuntiradi.",
    },
    {
      prompt: "Pleytestda oʻyinchini qanday kuzatish kerak?",
      options: [
        "U qayerda adashayotganiga jimgina qarab turish va yordam bermaslik: ishoralar darajaning kamchiliklarini yashiradi",
        "Oʻyin davomida har bir harakatni tushuntirib turish",
        "Uning oʻrniga oʻynash",
        "Umuman qaramaslik, faqat sharhlarni oʻqish",
      ],
      correct: 0,
      explanation:
        "Yordam bersangiz, oʻyinchining muammosini hal qilasiz, lekin darajaning muammosini emas. Odam sizsiz qoqiladigan hamma narsa — aynan tuzatilishi kerak boʻlgan narsa.",
    },
  ],
};
