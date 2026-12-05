import type { Lesson } from "@/content/schema";

// The hero's states, shared by the state machine tests.
const heroTable = `const table = { idle: { move: 'run', jump: 'jump' }, run: { stop: 'idle', jump: 'jump' }, jump: { land: 'idle' } };`;

const buildGridCode = `function buildGrid(items, cellSize) {
  const grid = new Map();
  for (const item of items) {
    const key = Math.floor(item.x / cellSize) + "," + Math.floor(item.y / cellSize);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(item);
  }

  return grid;
}
`;

// Six points on a grid of 10-unit cells: p's cell is (1, 1).
const nearbyScene = `const items = [{ id: 'p', x: 15, y: 15 }, { id: 'a', x: 12, y: 18 }, { id: 'b', x: 5, y: 5 }, { id: 'c', x: 25, y: 15 }, { id: 'd', x: 35, y: 15 }, { id: 'e', x: 15, y: 45 }]; const [p, a, b, c, d, e] = items; const ids = (list) => list.map((item) => item.id).sort();`;

export const statePerformance: Lesson = {
  id: "game-state-performance",
  slug: "state-performance",
  title: "Holatlar va unumdorlik",
  summary:
    "Chekli avtomat yordamida qahramon xatti-harakatini qanday tartibga solish va oʻyinning sekinlashishiga yoʻl qoʻymaslik: obyektlar puli va makon toʻri.",
  minutes: 60,
  tasks: [
    {
      id: "game-state-performance-1",
      type: "code",
      language: "javascript",
      title: "Qahramon avtomati",
      prompt: `\`createStateMachine(transitions, initial)\` funksiyasini yozing. \`transitions\` jadvali qaysi holatdan qaysi hodisa boʻyicha qaysi holatga oʻtish mumkinligini tasvirlaydi, masalan
\`{ idle: { move: "run" }, run: { stop: "idle" } }\`: \`idle\` dan \`move\` hodisasi boʻyicha \`run\` ga oʻtamiz. Funksiya uch imkoniyatli obyekt qaytaradi:
- \`state\` — joriy holat (allaqachon yozilgan);
- \`can(event)\` — joriy holatdan shu hodisa boʻyicha oʻtish boʻlsa, \`true\`;
- \`send(event)\` — ruxsat etilgan boʻlsa, oʻtishni bajaradi (aks holda hodisa eʼtiborga olinmaydi) va **joriy holatni** qaytaradi.`,
      hints: [
        "Keyingi holat: `transitions[current]?.[event]`. U `undefined` boʻlsa, oʻtish yoʻq.",
        "`can` `transitions[current]?.[event] !== undefined` ni qaytaradi; `send` `current` ni faqat oʻtish mavjud boʻlganda oʻzgartiradi.",
      ],
      starter: `function createStateMachine(transitions, initial) {
  let current = initial;

  return {
    get state() {
      return current;
    },
    can(event) {
      // Shu hodisa boʻyicha oʻtish bormi?
    },
    send(event) {
      // Oʻtishni bajaring va joriy holatni qaytaring
    },
  };
}
`,
      solution: `function createStateMachine(transitions, initial) {
  let current = initial;

  return {
    get state() {
      return current;
    },
    can(event) {
      return transitions[current]?.[event] !== undefined;
    },
    send(event) {
      const next = transitions[current]?.[event];
      if (next !== undefined) current = next;

      return current;
    },
  };
}
`,
      tests: [
        {
          name: "Avtomat berilgan holatdan boshlaydi",
          code: `${heroTable} expect(createStateMachine(table, 'idle').state).toBe('idle');`,
        },
        {
          name: "Ruxsat etilgan hodisa holatni oʻzgartiradi va uni qaytaradi",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); expect(machine.send('jump')).toBe('jump'); expect(machine.state).toBe('jump');`,
        },
        {
          name: "Taqiqlangan hodisa eʼtiborga olinmaydi",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); machine.send('jump'); expect(machine.send('move')).toBe('jump'); expect(machine.state).toBe('jump');`,
        },
        {
          name: "can oʻtish mumkin yoki yoʻqligini bildiradi",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); expect(machine.can('move')).toBe(true); expect(machine.can('land')).toBe(false); expect(machine.can('nimadir')).toBe(false);`,
        },
        {
          name: "Oʻtishlar zanjiri: yugurish, sakrash, qoʻnish",
          code: `${heroTable} const machine = createStateMachine(table, 'idle'); const path = ['move', 'jump', 'land', 'move', 'stop'].map((event) => machine.send(event)); expect(path).toEqual(['run', 'jump', 'idle', 'run', 'idle']);`,
        },
        {
          name: "Bitta jadvalli avtomatlar bir-biriga taʼsir qilmaydi",
          code: `${heroTable} const one = createStateMachine(table, 'idle'); const two = createStateMachine(table, 'idle'); one.send('jump'); expect(one.state).toBe('jump'); expect(two.state).toBe('idle');`,
        },
      ],
    },
    {
      id: "game-state-performance-2",
      type: "code",
      language: "javascript",
      title: "Oʻqlar puli",
      prompt: `Jangda yuzlab oʻq paydo boʻlib, yoʻqolib turganda, doimiy ravishda yangi obyektlar yaratish axlat yigʻuvchiga yuk tushiradi va oʻyin “qotib qola” boshlaydi.
Chora: bir xil obyektlardan qayta-qayta foydalanadigan **obyektlar puli**. \`createPool(create, reset)\` ni yozib tugating:
- \`acquire()\` — boʻsh obyektlar roʻyxati \`free\` dan obyekt oladi (\`free.pop()\`), roʻyxat boʻsh boʻlsa, \`create()\` ni chaqirib yangisini **yaratadi** va \`created\` hisoblagichini oshiradi;
- \`release(item)\` — \`reset(item)\` ni chaqirib obyektni dastlabki holatga keltiradi va uni boʻsh obyektlar roʻyxatiga qaytaradi.

\`created\` (butun vaqt davomida nechta obyekt yaratilgani) va \`free\` (hozir nechtasi boʻsh) xossalari allaqachon yozilgan.`,
      hints: [
        "`acquire` da: `if (free.length > 0) return free.pop();` soʻng `created += 1; return create();`.",
        "`release` da: `reset(item); free.push(item);`.",
      ],
      starter: `function createPool(create, reset) {
  const free = [];
  let created = 0;

  return {
    acquire() {
      // Kodingiz
    },
    release(item) {
      // Kodingiz
    },
    get created() {
      return created;
    },
    get free() {
      return free.length;
    },
  };
}
`,
      solution: `function createPool(create, reset) {
  const free = [];
  let created = 0;

  return {
    acquire() {
      if (free.length > 0) return free.pop();
      created += 1;

      return create();
    },
    release(item) {
      reset(item);
      free.push(item);
    },
    get created() {
      return created;
    },
    get free() {
      return free.length;
    },
  };
}
`,
      tests: [
        {
          name: "Boʻsh puldan obyektlar yaratiladi",
          code: "const pool = createPool(() => ({ alive: false }), (bullet) => { bullet.alive = false; }); const first = pool.acquire(); const second = pool.acquire(); expect(first).not.toBe(second); expect(pool.created).toBe(2); expect(pool.free).toBe(0);",
        },
        {
          name: "Boʻshatilgan obyekt qayta ishlatiladi",
          code: "const pool = createPool(() => ({ alive: false }), (bullet) => { bullet.alive = false; }); const bullet = pool.acquire(); pool.release(bullet); expect(pool.free).toBe(1); const again = pool.acquire(); expect(again).toBe(bullet); expect(pool.created).toBe(1); expect(pool.free).toBe(0);",
        },
        {
          name: "Boʻshatilganda obyekt dastlabki holatga keltiriladi",
          code: "let resets = 0; const pool = createPool(() => ({ alive: false }), (bullet) => { resets += 1; bullet.alive = false; }); const bullet = pool.acquire(); bullet.alive = true; pool.release(bullet); expect(resets).toBe(1); expect(bullet.alive).toBe(false);",
        },
        {
          name: "Navbatma-navbat ming marta otish — bitta yaratilgan obyekt",
          code: "const pool = createPool(() => ({ x: 0 }), (bullet) => { bullet.x = 0; }); for (let i = 0; i < 1000; i++) { const bullet = pool.acquire(); bullet.x = i; pool.release(bullet); } expect(pool.created).toBe(1);",
        },
        {
          name: "Bir vaqtda tirik oʻqlar soni yaratilganlar soniga teng",
          code: "const pool = createPool(() => ({}), () => {}); const live = [pool.acquire(), pool.acquire(), pool.acquire()]; live.forEach((bullet) => pool.release(bullet)); const again = [pool.acquire(), pool.acquire(), pool.acquire()]; expect(pool.created).toBe(3); expect(new Set(again).size).toBe(3);",
        },
      ],
    },
    {
      id: "game-state-performance-3",
      type: "code",
      language: "javascript",
      title: "Makon toʻri",
      prompt: `Buyumlarning barcha juftliklarini tekshirish juda uzoq, shuning uchun dunyo \`cellSize\` oʻlchamli kvadrat **kataklarga** boʻlinadi. Buyum katakka koordinatalari boʻyicha tushadi: X boʻyicha katak raqami \`Math.floor(x / cellSize)\`, Y boʻyicha ham shunday.
\`buildGrid(items, cellSize)\` funksiyasini yozing. Har bir buyum — \`{ id, x, y }\`. Funksiya \`Map\` obyektini qaytaradi, unda **kalit** — \`"ustun,qator"\` koʻrinishidagi satr (masalan, \`"0,0"\` yoki \`"-1,2"\`),
**qiymat** esa — shu katakdagi buyumlarning kirish roʻyxatidagi tartibda joylashgan massivi.
Manfiy koordinatalar uchun aynan \`Math.floor\` kerak: \`-0.1\` soni \`0\` ga emas, \`-1\` katakka tegishli.`,
      hints: [
        'Kalit: `Math.floor(item.x / cellSize) + "," + Math.floor(item.y / cellSize)`.',
        "Katak `Map` da hali boʻlmasa, avval u yerga boʻsh massiv qoʻying: `if (!grid.has(key)) grid.set(key, []);`.",
      ],
      starter:
        'function buildGrid(items, cellSize) {\n  // Map ni qaytaring: "ustun,qator" kaliti → buyumlar massivi\n}\n',
      solution: buildGridCode,
      tests: [
        {
          name: "Buyumlar kataklarga taqsimlanadi",
          code: "const a = { id: 'a', x: 1, y: 1 }; const b = { id: 'b', x: 9, y: 2 }; const c = { id: 'c', x: 12, y: 3 }; const grid = buildGrid([a, b, c], 10); expect(grid).toBeInstanceOf(Map); expect(grid.get('0,0')).toEqual([a, b]); expect(grid.get('1,0')).toEqual([c]); expect(grid.size).toBe(2);",
        },
        {
          name: "Katak raqami ikkala oʻq boʻyicha hisoblanadi",
          code: "const a = { id: 'a', x: 25, y: 31 }; const grid = buildGrid([a], 10); expect(grid.get('2,3')).toEqual([a]);",
        },
        {
          name: "Manfiy koordinatalar manfiy kataklarga tushadi",
          code: "const a = { id: 'a', x: -1, y: -1 }; const b = { id: 'b', x: 1, y: 1 }; const grid = buildGrid([a, b], 10); expect(grid.get('-1,-1')).toEqual([a]); expect(grid.get('0,0')).toEqual([b]);",
        },
        { name: "Boʻsh roʻyxat — boʻsh toʻr", code: "expect(buildGrid([], 10).size).toBe(0);" },
        {
          name: "Katak oʻlchami hisobga olinadi",
          code: "const a = { id: 'a', x: 5, y: 5 }; const b = { id: 'b', x: 15, y: 5 }; expect(buildGrid([a, b], 10).size).toBe(2); expect(buildGrid([a, b], 20).size).toBe(1);",
        },
      ],
    },
    {
      id: "game-state-performance-4",
      type: "code",
      language: "javascript",
      title: "Toʻrdagi qoʻshnilar",
      prompt: `\`buildGrid\` funksiyasi allaqachon yozilgan. Endi \`getNearby(grid, item, cellSize)\` ni yozing: u buyum katagi atrofidagi **uchga uch katakdan**
(katakning oʻzi va sakkizta qoʻshnisi) barcha buyumlar massivini qaytaradi, **\`item\` ning oʻzidan tashqari**. Faqat shu buyumlar toʻqnashuv uchun yetarlicha yaqin boʻlishi mumkin. Natijadagi tartib muhim emas.`,
      hints: [
        "Buyum katagini hisoblang: `cx = Math.floor(item.x / cellSize)`, `cy` — xuddi shunday. Soʻng −1 dan 1 gacha `dx` va `dy` boʻyicha ikkita ichma-ich sikl.",
        "Katak toʻrda boʻlmasligi mumkin: `grid.get(key)` `undefined` qaytaradi, bunday kataklarni tashlab keting. `item` ning oʻzini chiqarib tashlashni unutmang (`other !== item`).",
      ],
      starter: `${buildGridCode}
function getNearby(grid, item, cellSize) {
  // Qoʻshnilar massivini qaytaring
}
`,
      solution: `${buildGridCode}
function getNearby(grid, item, cellSize) {
  const cx = Math.floor(item.x / cellSize);
  const cy = Math.floor(item.y / cellSize);
  const nearby = [];

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const cell = grid.get((cx + dx) + "," + (cy + dy));
      if (cell === undefined) continue;
      for (const other of cell) {
        if (other !== item) nearby.push(other);
      }
    }
  }

  return nearby;
}
`,
      tests: [
        {
          name: "Oʻz katagi va qoʻshni kataklardagi buyumlar olinadi, uzoqdagilari emas",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(ids(getNearby(grid, p, 10))).toEqual(['a', 'b', 'c']);`,
        },
        {
          name: "Buyumning oʻzi natijaga kirmaydi",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(getNearby(grid, p, 10)).not.toContain(p);`,
        },
        {
          name: "Qoʻshnisi yoʻq buyum boʻsh roʻyxat oladi",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(getNearby(grid, e, 10)).toEqual([]);`,
        },
        {
          name: "Uzoqdagi buyum faqat oʻz qoʻshnilarini koʻradi",
          code: `${nearbyScene} const grid = buildGrid(items, 10); expect(ids(getNearby(grid, d, 10))).toEqual(['c']);`,
        },
        {
          name: "Qoʻshnilik nol chegarasi orqali ham ishlaydi",
          code: "const left = { id: 'l', x: -5, y: -5 }; const right = { id: 'r', x: 3, y: 3 }; const far = { id: 'f', x: 30, y: 30 }; const grid = buildGrid([left, right, far], 10); expect(getNearby(grid, left, 10)).toEqual([right]); expect(getNearby(grid, right, 10)).toEqual([left]);",
        },
      ],
    },
    {
      id: "game-state-performance-5",
      type: "number",
      title: "Kadr byudjeti",
      prompt: `Oʻyin soniyasiga 60 kadrda ishlashi kerak. **Hamma narsaga**: mantiqni yangilash, fizika va bitta kadrni chizishga necha millisekund bor?
Javobni millisekundning oʻndan bir ulushigacha yaxlitlang.`,
      answer: 16.7,
      tolerance: 0.1,
      explanation:
        "1000 ms ÷ 60 ≈ 16,7 ms. Kadr uzoqroq qayta ishlansa, oʻyin kadrlarni tashlab ketadi va chastota tushadi: 25 ms da soniyasiga atigi 40 kadr chiqadi. 120 kadr uchun byudjet ikki baravar kichik: 8,3 ms.",
    },
  ],
  quiz: [
    {
      prompt:
        "Nega chekli avtomat `isJumping`, `isRunning`, `isDead` kabi oʻnta mantiqiy oʻzgaruvchidan yaxshiroq?",
      options: [
        "Har lahzada u roppa-rosa bitta holatda turadi, ruxsat etilgan oʻtishlar esa ochiq tasvirlangan, shuning uchun imkonsiz birikmalar (“oʻlgan va sakrayapti”) boʻlmaydi",
        "U kamroq xotira egallaydi",
        "U kadrlarni tezroq chizadi",
        "U faqat menyu uchun kerak",
      ],
      correct: 0,
      explanation:
        "Oʻnta bayroq 1024 ta birikma beradi va ularning koʻpchiligi maʼnosiz. Avtomat faqat maʼnoli holatlar va ular orasidagi oʻtishlarni qoldiradi, demak, xato kamroq va kengaytirish osonroq.",
    },
    {
      prompt:
        "Avtomatga joriy holatda oʻtishi yoʻq hodisa yuborilsa, u nima qiladi?",
      options: [
        "Hodisani eʼtiborga olmaydi va avvalgi holatda qoladi",
        "Xato bilan qulaydi",
        "Tasodifiy holatga oʻtadi",
        "Qayta ishga tushadi",
      ],
      correct: 0,
      explanation:
        "Bu kamchilik emas, foydali xususiyat: masalan, sakrayotgan qahramon yerga qoʻnmaguncha yugurish buyrugʻi bilan “yugura” olmaydi. Ortiqcha bosishlar shunchaki taʼsir qilmaydi.",
    },
    {
      prompt: "Obyektlar puli qaysi muammoni hal qiladi?",
      options: [
        "Obyektlarni tez-tez yaratish va oʻchirish axlat yigʻuvchiga yuk tushirib, qotishlarga sabab boʻladi, pul esa obyektlardan qayta foydalanadi",
        "U videokarta ishini tezlashtiradi",
        "U rasmlar hajmini kichraytiradi",
        "U oʻyinni chiroyliroq qiladi",
      ],
      correct: 0,
      explanation:
        "Axlat yigʻuvchi keraksiz obyektlarni tozalash uchun baʼzan dasturni toʻxtatadi. Axlat deyarli hosil boʻlmasa (oʻqlar va zarrachalar pulda yashaydi), bunday toʻxtashlar boʻlmaydi.",
    },
    {
      prompt: "Makon toʻri toʻqnashuvlarni izlashni qanday tezlashtiradi?",
      options: [
        "Har bir buyum qolgan hammasi bilan emas, faqat oʻz katagi va qoʻshni kataklardagi buyumlar bilan tekshiriladi",
        "U buyumlarni kichraytiradi",
        "U chizishning oʻrnini bosadi",
        "U kameradan uzoqdagi toʻqnashuvlarni oʻchiradi",
      ],
      correct: 0,
      explanation:
        "n × (n − 1) / 2 ta tekshiruv oʻrniga taxminan n × (qoʻshnilar soni) qoladi. Mingta buyum uchun bu taxminan oʻn baravar kam ish, katta sahnalar uchun esa yutuq yanada salmoqli.",
    },
    {
      prompt: "Oʻyin sekin ishlayapti. Nimadan boshlash toʻgʻri?",
      options: [
        "Kadr vaqti nimaga ketayotganini oʻlchash (brauzer profayleri) va eng ogʻir joyni optimallashtirish",
        "Darhol butun fizikani qayta yozish",
        "Barcha rasmlarni olib tashlash",
        "Ekrandagi piksellar sonini tavakkaliga ikki baravar kamaytirish",
      ],
      correct: 0,
      explanation:
        "Tor joy kamdan-kam siz kutgan joyda boʻladi. Avval oʻlchang, keyin haqiqatan ogʻir boʻlgan narsani tuzating va yana oʻlchang: shunda keraksiz “yaxshilashlar”ga vaqt sarflamaysiz.",
    },
  ],
};
