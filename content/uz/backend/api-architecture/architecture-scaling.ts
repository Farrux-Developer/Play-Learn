import type { Lesson } from "@/content/schema";

export const architectureScaling: Lesson = {
  id: "backend-architecture-scaling",
  slug: "architecture-scaling",
  title: "Arxitektura: qatlamlar, kesh va ortiqcha yuklamadan himoya",
  summary:
    "Server ilovasini tushunarli, tez va yuklamaga chidamli boʻladigan qilib qanday tuzish mumkin.",
  minutes: 60,
  tasks: [
    {
      id: "backend-architecture-scaling-1",
      type: "code",
      language: "javascript",
      title: "Eskisini siqib chiqaradigan kesh",
      prompt: `Tez-tez soʻraladigan maʼlumotlarni tez xotirada — **keshda** saqlash qulay. Lekin xotira cheklangan, shuning uchun kesh toʻlganda
eski narsani olib tashlash kerak. Ommabop qoida — **LRU** (*least recently used*): **eng uzoq vaqt ishlatilmagan** narsa siqib chiqariladi.

\`LruCache\` klassini yozing:
- \`constructor(capacity)\` — sigʻim;
- \`get(key)\` — qiymatni qaytarish (yoʻq boʻlsa — \`undefined\`) va kalitni “hozirgina ishlatilgan” deb belgilash;
- \`set(key, value)\` — qiymatni yozish (kalit avval boʻlgan boʻlsa, yangilash) va uni ham yangi deb belgilash; kalitlar sigʻimdan oshib ketsa, eng uzoq vaqt ishlatilmaganini oʻchirish;
- \`size\` xossasi — nechta kalit saqlanayotgani.

Maslahat: \`Map\` qoʻshilish tartibini eslab qoladi, eng eski kalit esa — birinchisi (\`map.keys().next().value\`).`,
      hints: [
        "Murojaat qilinganda kalitni “yangilang”: uni `Map` dan oʻchirib, qayta yozing — u oxirgi boʻlib qoladi.",
        "`set` da yozgandan soʻng `if (this.#map.size > this.#capacity)` ni tekshiring va birinchi kalitni oʻchiring: `this.#map.delete(this.#map.keys().next().value)`.",
        "`get` da avval `this.#map.has(key)` ni tekshiring, aks holda `undefined`.",
      ],
      starter: "class LruCache {\n  // Kodingiz\n}\n",
      solution: `class LruCache {
  #capacity;
  #map = new Map();

  constructor(capacity) {
    this.#capacity = capacity;
  }

  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);

    return value;
  }

  set(key, value) {
    this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#capacity) {
      this.#map.delete(this.#map.keys().next().value);
    }
  }

  get size() {
    return this.#map.size;
  }
}
`,
      tests: [
        {
          name: "Qiymatlarni saqlaydi va qaytaradi",
          code: "const cache = new LruCache(2); cache.set('a', 1); expect(cache.get('a')).toBe(1); expect(cache.get('yoʻq')).toBeUndefined();",
        },
        {
          name: "Eng eskisini siqib chiqaradi",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('b', 2); cache.set('c', 3); expect(cache.get('a')).toBeUndefined(); expect(cache.get('b')).toBe(2); expect(cache.get('c')).toBe(3); expect(cache.size).toBe(2);",
        },
        {
          name: "Oʻqish kalitni yangilaydi",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('b', 2); cache.get('a'); cache.set('c', 3); expect(cache.get('b')).toBeUndefined(); expect(cache.get('a')).toBe(1);",
        },
        {
          name: "Qayta yozish qiymatni yangilaydi va hajmni oshirmaydi",
          code: "const cache = new LruCache(2); cache.set('a', 1); cache.set('a', 10); expect(cache.get('a')).toBe(10); expect(cache.size).toBe(1);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-2",
      type: "code",
      language: "javascript",
      title: "Soʻrovlarni cheklagich",
      prompt: `Bitta mijoz (yoki yovuz niyatli odam) serverni soʻrovlarga koʻmib tashlamasligi uchun **tezlikni cheklash** (*rate limiting*) joriy etiladi.
\`createRateLimiter(limit, windowMs)\` funksiyasini yozing: u \`allow(clientId, now)\` metodli obyekt qaytaradi — soʻrovni qayta ishlash
mumkin boʻlsa, \`true\`, mijoz limitdan oshgan boʻlsa, \`false\`. \`now\` — millisekundlardagi joriy vaqt.

“Qatʼiy oyna” qoidasi: har bir mijozning oʻz oynasi bor, u mijozning birinchi soʻrovidan boshlanadi va \`windowMs\` davom etadi.
Oynada koʻpi bilan \`limit\` ta soʻrovga ruxsat beriladi. Oyna boshidan \`windowMs\` yoki undan koʻp vaqt oʻtgach, yangi oyna boshlanadi va hisob qaytadan ketadi.`,
      hints: [
        "Har bir mijoz uchun `Map` da `{ start, count }` obyektini saqlang.",
        "Yozuv boʻlmasa yoki `now - start >= windowMs` boʻlsa, yangi oyna boshlang: `{ start: now, count: 0 }`.",
        "Hisoblagichni oshiring va `count <= limit` ni qaytaring.",
      ],
      starter:
        "function createRateLimiter(limit, windowMs) {\n  // { allow(clientId, now) } ni qaytaring\n}\n",
      solution: `function createRateLimiter(limit, windowMs) {
  const clients = new Map();

  return {
    allow(clientId, now) {
      let entry = clients.get(clientId);
      if (!entry || now - entry.start >= windowMs) {
        entry = { start: now, count: 0 };
        clients.set(clientId, entry);
      }
      entry.count += 1;

      return entry.count <= limit;
    },
  };
}
`,
      tests: [
        {
          name: "Oynada koʻpi bilan limit ta soʻrovni oʻtkazadi",
          code: "const limiter = createRateLimiter(3, 1000); expect([0, 100, 200, 300, 400].map((t) => limiter.allow('a', t))).toEqual([true, true, true, false, false]);",
        },
        {
          name: "Yangi oynada hisob qaytadan boshlanadi",
          code: "const limiter = createRateLimiter(2, 1000); limiter.allow('a', 0); limiter.allow('a', 10); expect(limiter.allow('a', 20)).toBe(false); expect(limiter.allow('a', 1000)).toBe(true);",
        },
        {
          name: "Har bir mijozning oʻz hisoblagichi bor",
          code: "const limiter = createRateLimiter(1, 1000); expect(limiter.allow('a', 0)).toBe(true); expect(limiter.allow('b', 1)).toBe(true); expect(limiter.allow('a', 2)).toBe(false);",
        },
        {
          name: "Oyna chegarasi: roppa-rosa windowMs — endi yangi oyna",
          code: "const limiter = createRateLimiter(1, 500); limiter.allow('a', 100); expect(limiter.allow('a', 599)).toBe(false); expect(limiter.allow('a', 600)).toBe(true);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-3",
      type: "code",
      language: "javascript",
      title: "Sahifalab chiqarish",
      prompt: `Mijozga million yozuvni bitta javobda berib boʻlmaydi. Maʼlumotlar **sahifalab** beriladi. \`paginate(items, page, pageSize)\`
funksiyasini yozing: sahifalar **birdan** boshlab raqamlanadi. Quyidagi obyektni qaytaring:
\`{ items, page, pageSize, total, totalPages, hasNext, hasPrevious }\`; bunda \`items\` — shu sahifaning elementlari, \`total\` — jami
yozuvlar soni, \`totalPages\` — sahifalar soni (yuqoriga yaxlitlanadi), \`hasNext\` va \`hasPrevious\` — qoʻshni sahifalar bor-yoʻqligi.
Oraliqdan tashqaridagi sahifa uchun \`items\` — boʻsh massiv (xato kerak emas).`,
      hints: [
        "Sahifaning boshi: `(page - 1) * pageSize`. Elementlar: `items.slice(start, start + pageSize)`.",
        "Sahifalar soni: `Math.ceil(items.length / pageSize)`.",
        "`hasNext` — `page < totalPages`, `hasPrevious` — `page > 1`.",
      ],
      starter:
        "function paginate(items, page, pageSize) {\n  // { items, page, pageSize, total, totalPages, hasNext, hasPrevious } ni qaytaring\n}\n",
      solution: `function paginate(items, page, pageSize) {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrevious: page > 1,
  };
}
`,
      tests: [
        {
          name: "Birinchi sahifa",
          code: "expect(paginate([1, 2, 3, 4, 5], 1, 2)).toEqual({ items: [1, 2], page: 1, pageSize: 2, total: 5, totalPages: 3, hasNext: true, hasPrevious: false });",
        },
        {
          name: "Oxirgi toʻlmagan sahifa",
          code: "expect(paginate([1, 2, 3, 4, 5], 3, 2)).toEqual({ items: [5], page: 3, pageSize: 2, total: 5, totalPages: 3, hasNext: false, hasPrevious: true });",
        },
        {
          name: "Oraliqdan tashqaridagi sahifa — boʻsh",
          code: "const result = paginate([1, 2, 3], 9, 2); expect(result.items).toEqual([]); expect(result.hasNext).toBe(false);",
        },
        {
          name: "Boʻsh roʻyxat",
          code: "const result = paginate([], 1, 10); expect(result.items).toEqual([]); expect(result.totalPages).toBe(0); expect(result.hasNext).toBe(false);",
        },
      ],
    },
    {
      id: "backend-architecture-scaling-4",
      type: "order",
      title: "Soʻrovning qatlamlar boʻylab yoʻli",
      prompt:
        "Ishtirokchilarni foydalanuvchi soʻrovi server ilovasining qatlamlaridan oʻtadigan tartibda joylashtiring: mijozdan maʼlumotlargacha.",
      items: [
        "Mijoz (brauzer yoki ilova)",
        "Marshrutizator",
        "Kontroller (soʻrovni tahlil qilish va maʼlumotlarni tekshirish)",
        "Servis (biznes-mantiq)",
        "Repozitoriy (ombor bilan ishlash)",
        "Maʼlumotlar bazasi",
      ],
      explanation:
        "Har bir qatlam oʻz ishiga javob beradi: marshrutizator qayta ishlovchini tanlaydi, kontroller soʻrovni tahlil qilib tekshiradi, servisda soha qoidalari bor, repozitoriy saqlash tafsilotlarini yashiradi, baza esa saqlaydi. Javob shu zanjir boʻylab orqaga qaytadi.",
    },
  ],
  quiz: [
    {
      prompt: "Ilovani qatlamlarga (kontroller, servis, repozitoriy) boʻlish nima uchun kerak?",
      options: [
        "Har bir qatlamning oʻz masʼuliyati bor: kodni tushunish, testlash va oʻzgartirish osonroq",
        "Kod tezroq bajarilishi uchun",
        "Maʼlumotlar bazasidan foydalanib boʻlmasligi uchun",
        "Bu HTTP protokolining talabi",
      ],
      correct: 0,
      explanation:
        "Biznes-qoidalar SQL va soʻrov tahlili bilan aralashtirilmagan boʻlsa, ularni testlar bilan tekshirish oson va mantiqni qayta yozmasdan maʼlumotlar bazasini almashtirish mumkin.",
    },
    {
      prompt: "“Holatsiz server” (stateless) nimani anglatadi?",
      options: [
        "Server soʻrovlar orasida muayyan mijozning maʼlumotlarini xotirasida saqlamaydi: kerakli hamma narsa soʻrov bilan keladi yoki umumiy bazada yotadi",
        "Server hech qachon maʼlumotlarni oʻzgartirmaydi",
        "Server internetsiz ishlaydi",
        "Serverda maʼlumotlar bazasi yoʻq",
      ],
      correct: 0,
      explanation:
        "Bunday serverlar bir-birining oʻrnini bosa oladi: oʻntadan istalgani istalgan soʻrovga javob bera oladi. Shuning uchun yuklamani shunchaki yangi mashinalar qoʻshib taqsimlash mumkin.",
    },
    {
      prompt: "Gorizontal masshtablash nima?",
      options: [
        "Balanslagich soʻrovlarni ular orasida taqsimlaydigan yangi serverlar qoʻshish",
        "Quvvatliroq server sotib olish",
        "Shrift oʻlchamini kattalashtirish",
        "Ortiqcha kodni oʻchirish",
      ],
      correct: 0,
      explanation:
        "Vertikal masshtablash — quvvatliroq mashina sotib olish (tezda chegaraga taqaladi). Gorizontal masshtablash — mashinalar qoʻshish: u deyarli cheklanmagan, lekin holatsiz serverlarni talab qiladi.",
    },
    {
      prompt: "Kesh qaysi muammoni hal qiladi?",
      options: [
        "Allaqachon maʼlum narsani har safar qaytadan hisoblash yoki soʻrash shart emas: javob tez xotiradan olinadi",
        "U buzib kirishdan himoya qiladi",
        "U maʼlumotlarni doim yangi qiladi",
        "U maʼlumotlar bazasining oʻrnini bosadi",
      ],
      correct: 0,
      explanation:
        "Xotiradan oʻqish bazaga soʻrovdan minglab marta tezroq. Narxi — maʼlumotlar eskirishi mumkin, shuning uchun keshdagi yozuvlarning yashash muddati (TTL) va yangilash qoidalari bor.",
    },
    {
      prompt: "Server ilovalarida topshiriqlar navbati nima uchun ishlatiladi?",
      options: [
        "Uzoq davom etadigan vazifalar (xatlar, videoni qayta ishlash) fonda bajarilishi, foydalanuvchi esa darhol javob olishi uchun",
        "Soʻrovlar tasodifiy tartibda bajarilishi uchun",
        "Parollarni saqlash uchun",
        "Maʼlumotlar bazasini saralash uchun",
      ],
      correct: 0,
      explanation:
        "Xat 3 soniyada yuborilsa, foydalanuvchini kuttirishning maʼnosi yoʻq. Server topshiriqni navbatga qoʻyib, darhol javob beradi, fon ijrochisi esa uni keyinroq bajaradi.",
    },
  ],
};
