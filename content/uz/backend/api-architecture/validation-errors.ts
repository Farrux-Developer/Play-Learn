import type { Lesson } from "@/content/schema";

const validationError = `class ValidationError extends Error {
  constructor(errors) {
    super("Validation failed");
    this.errors = errors;
  }
}
`;

export const validationErrors: Lesson = {
  id: "backend-validation-errors",
  slug: "validation-errors",
  title: "Maʼlumotlarni tekshirish, xatolar va middleware",
  summary:
    "Nega server kiruvchi maʼlumotlarga ishonmasligi kerak, ular qanday tekshiriladi va soʻrovni qayta ishlash boʻgʻinlar zanjiridan qanday quriladi.",
  minutes: 55,
  tasks: [
    {
      id: "backend-validation-errors-1",
      type: "code",
      language: "javascript",
      title: "Roʻyxatdan oʻtishni tekshirish",
      prompt: `\`validateUser(data)\` funksiyasini yozing: u roʻyxatdan oʻtish maʼlumotlarini tekshiradi va **xatolar massivini** qaytaradi. Xato —
\`{ field, message }\` obyekti; bunda \`field\` — maydon nomi, \`message\` — odamga tushunarli izoh (matnini oʻzingiz oʻylab toping).
Toʻgʻri maʼlumotlar uchun boʻsh massiv qaytarish kerak. Qoidalar:
- \`name\` — chetlaridagi boʻshliqlar olib tashlangach, **kamida ikkita belgi** qoladigan satr;
- \`email\` — “nimadir@nimadir.nimadir” koʻrinishidagi boʻshliqsiz satr (\`/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/\` regulyar ifodasi mos keladi);
- \`age\` — majburiy boʻlmagan maydon: u **bor** boʻlsa (\`undefined\` emas), 0 dan 120 gacha boʻlgan butun son boʻlishi kerak.

Xatolar maydonlar tartibida keladi: \`name\`, \`email\`, \`age\`.`,
      hints: [
        '`const errors = [];` dan boshlang va har bir maydon uchun obyekt qoʻshing: `errors.push({ field: "name", message: "…" })`.',
        'Tur `typeof` operatori bilan tekshiriladi: `typeof data.name === "string"`. Butun sonlar uchun — `Number.isInteger(data.age)`.',
        "`data` boʻsh obyekt `{}` boʻlib kelishi mumkinligini unutmang: unda `name` va `email` — `undefined`.",
      ],
      starter:
        "function validateUser(data) {\n  // { field, message } xatolari massivini qaytaring\n}\n",
      solution: `function validateUser(data) {
  const errors = [];

  if (typeof data.name !== "string" || data.name.trim().length < 2) {
    errors.push({ field: "name", message: "Ism kamida 2 ta belgidan iborat boʻlishi kerak" });
  }
  if (typeof data.email !== "string" || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(data.email)) {
    errors.push({ field: "email", message: "Pochta manzili notoʻgʻri" });
  }
  if (data.age !== undefined && !(Number.isInteger(data.age) && data.age >= 0 && data.age <= 120)) {
    errors.push({ field: "age", message: "Yosh — 0 dan 120 gacha boʻlgan butun son" });
  }

  return errors;
}
`,
      tests: [
        {
          name: "Toʻgʻri maʼlumotlar — xato yoʻq",
          code: 'expect(validateUser({ name: "Lola", email: "anna@example.com", age: 30 })).toEqual([]);',
        },
        {
          name: "Yosh majburiy emas",
          code: 'expect(validateUser({ name: "Lola", email: "anna@example.com" })).toEqual([]);',
        },
        {
          name: "Boʻsh obyekt: ism va pochta xatolari",
          code: "expect(validateUser({}).map((error) => error.field)).toEqual(['name', 'email']);",
        },
        {
          name: "Boʻshliqlar bilan oʻralgan juda qisqa ism",
          code: 'expect(validateUser({ name: "  a ", email: "a@b.cc" }).map((e) => e.field)).toEqual(["name"]);',
        },
        {
          name: "Yaroqsiz pochta",
          code: 'expect(validateUser({ name: "Lola", email: "anna@example" }).map((e) => e.field)).toEqual(["email"]); expect(validateUser({ name: "Lola", email: "a b@c.dd" }).map((e) => e.field)).toEqual(["email"]);',
        },
        {
          name: "Yaroqsiz yosh: kasr, manfiy, satr, haddan tashqari katta",
          code: 'for (const age of [3.5, -1, "30", 121, null]) { expect(validateUser({ name: "Lola", email: "a@b.cc", age }).map((e) => e.field), String(age)).toEqual(["age"]); }',
        },
        {
          name: "Har bir xatoning tushunarli xabari bor",
          code: 'for (const error of validateUser({})) { expect(typeof error.message).toBe("string"); expect(error.message.length).toBeGreaterThan(5); }',
        },
      ],
    },
    {
      id: "backend-validation-errors-2",
      type: "code",
      language: "javascript",
      title: "Middleware zanjiri",
      prompt: `Serverda soʻrovni qayta ishlash boʻgʻinlardan — **middleware** (oraliq qayta ishlovchilar)dan yigʻiladi. Har bir boʻgʻin —
\`(ctx, next)\` funksiyasi: u soʻrov konteksti \`ctx\` bilan nimadir qiladi, soʻng boshqaruvni keyingi boʻgʻinga uzatish uchun \`next()\` ni chaqiradi.
\`next()\` dan qaytgach, “qaytish yoʻlida” amallar bajarish mumkin.

\`runMiddleware(middlewares, ctx)\` funksiyasini yozing: u boʻgʻinlarni navbat bilan ishga tushirib, har biriga \`ctx\` va oʻzining \`next\` funksiyasini uzatadi
hamda promis qaytaradi (\`async\` funksiya). Boʻgʻinlar asinxron boʻlishi mumkin: \`await next()\` zanjirning qolgan qismi tugashini kutishi kerak.
Boʻgʻin \`next\` ni chaqirmasa, zanjir davom etmaydi.`,
      hints: [
        "Ichki `dispatch(index)` funksiyasini yarating: boʻgʻinlar qolmagan boʻlsa — chiqish, aks holda `middlewares[index](ctx, () => dispatch(index + 1))` ni chaqirish.",
        "Boʻgʻin chaqiruvining natijasini kutish kerak: `await middlewares[index](ctx, …)`.",
        "Zanjirni `return dispatch(0);` buyrugʻi bilan ishga tushiring.",
      ],
      starter: "async function runMiddleware(middlewares, ctx) {\n  // Kodingiz\n}\n",
      solution: `async function runMiddleware(middlewares, ctx) {
  async function dispatch(index) {
    if (index >= middlewares.length) return;
    await middlewares[index](ctx, () => dispatch(index + 1));
  }

  return dispatch(0);
}
`,
      tests: [
        {
          name: "Boʻgʻinlar “piyoz” kabi ishlaydi: kirish, kirish, chiqish, chiqish",
          code: 'const log = []; await runMiddleware([async (ctx, next) => { log.push("1 oldin"); await next(); log.push("1 keyin"); }, async (ctx, next) => { log.push("2 oldin"); await next(); log.push("2 keyin"); }, async () => { log.push("qayta ishlovchi"); }], {}); expect(log).toEqual(["1 oldin", "2 oldin", "qayta ishlovchi", "2 keyin", "1 keyin"]);',
        },
        {
          name: "Boʻgʻinlar kontekst orqali maʼlumot almashadi",
          code: 'const ctx = {}; await runMiddleware([(ctx, next) => { ctx.user = "Lola"; return next(); }, (ctx) => { ctx.greeting = "Salom, " + ctx.user; }], ctx); expect(ctx.greeting).toBe("Salom, Lola");',
        },
        {
          name: "Boʻgʻin next ni chaqirmay, zanjirni toʻxtatishi mumkin",
          code: 'const log = []; await runMiddleware([() => { log.push("tekshiruvdan oʻtmadi"); }, () => { log.push("bu yerga yetib kelmaydi"); }], {}); expect(log).toEqual(["tekshiruvdan oʻtmadi"]);',
        },
        {
          name: "Asinxron boʻgʻinlar bir-birini kutadi",
          code: 'const log = []; await runMiddleware([async (ctx, next) => { await wait(5); log.push("sekin"); await next(); }, async () => { log.push("tez"); }], {}); expect(log).toEqual(["sekin", "tez"]);',
        },
        { name: "Boʻsh zanjir xato bermaydi", code: "await runMiddleware([], {});" },
      ],
    },
    {
      id: "backend-validation-errors-3",
      type: "code",
      language: "javascript",
      title: "Xatolar tashqariga — ortiqcha sirlarsiz",
      prompt: `\`ValidationError\` klassi (\`errors\` massivini saqlaydi) tayyor. \`safeHandler(handler)\` funksiyasini yozing: u soʻrovni
qayta ishlovchini oʻrab, yangi \`async\` funksiyani — \`(request) => javob\` ni qaytaradi:
- qayta ishlovchi javob qaytargan boʻlsa — uni oʻzgarishsiz qaytarish;
- u \`ValidationError\` chiqargan boʻlsa — \`{ status: 400, body: { errors: error.errors } }\` ni qaytarish;
- **boshqa har qanday** xato chiqargan boʻlsa — \`{ status: 500, body: { error: "Internal Server Error" } }\` ni qaytarish.
Ichki xatoning tafsilotlarini (matn, parollar, yoʻllar) mijozga koʻrsatib boʻlmaydi: ular server jurnalida qolsin.`,
      hints: [
        "Chaqiruvni `try … catch` ga oʻrang: `try` ichida `return await handler(request);`.",
        "Xato turi `error instanceof ValidationError` orqali tekshiriladi.",
        "Qolgan xatolar uchun `console.error(error)` ni chaqirish mumkin — bu dasturchi uchun “jurnalga yozish”.",
      ],
      starter: `${validationError}
function safeHandler(handler) {
  // async funksiyani qaytaring: (request) => javob
}
`,
      solution: `${validationError}
function safeHandler(handler) {
  return async (request) => {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof ValidationError) {
        return { status: 400, body: { errors: error.errors } };
      }
      console.error(error);

      return { status: 500, body: { error: "Internal Server Error" } };
    }
  };
}
`,
      tests: [
        {
          name: "Oddiy javob oʻzgarishsiz oʻtadi",
          code: "const handler = safeHandler(async () => ({ status: 200, body: { ok: true } })); expect(await handler({})).toEqual({ status: 200, body: { ok: true } });",
        },
        {
          name: "Tekshiruv xatosi roʻyxatli 400 ga aylanadi",
          code: 'const errors = [{ field: "email", message: "Notoʻgʻri manzil" }]; const handler = safeHandler(async () => { throw new ValidationError(errors); }); expect(await handler({})).toEqual({ status: 400, body: { errors } });',
        },
        {
          name: "Ichki xato — tafsilotlarsiz 500",
          code: 'const handler = safeHandler(async () => { throw new Error("baza paroli: qwerty123"); }); const response = await handler({}); expect(response.status).toBe(500); expect(JSON.stringify(response.body)).not.toContain("qwerty123"); expect(response.body).toEqual({ error: "Internal Server Error" });',
        },
        {
          name: "Oddiy (async boʻlmagan) qayta ishlovchilar bilan ham ishlaydi",
          code: "const handler = safeHandler(() => ({ status: 204 })); expect(await handler({})).toEqual({ status: 204 });",
        },
        {
          name: "Soʻrov qayta ishlovchiga uzatiladi",
          code: "const handler = safeHandler(async (request) => ({ status: 200, body: request.id })); expect((await handler({ id: 7 })).body).toBe(7);",
        },
      ],
    },
    {
      id: "backend-validation-errors-4",
      type: "choice",
      title: "Qaysi kodni qaytarish kerak",
      prompt:
        "Foydalanuvchi tizimga kirgan, lekin oʻziga tegishli boʻlmagan, huquqi yoʻq yozuvni oʻchirmoqchi. Javobning qaysi holat kodi mos keladi?",
      options: ["200 OK", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
      correct: [2],
      explanation:
        "Server kimligingizni biladi (demak, 401 emas) va resurs mavjud, lekin amal sizga taqiqlangan — bu 403. Baʼzan server begona yozuvlar borligini oshkor qilmaslik uchun ataylab 404 deb javob beradi, lekin “darslik boʻyicha” 403 mos keladi.",
    },
  ],
  quiz: [
    {
      prompt:
        "Saytdagi forma maʼlumotlarni tekshirib boʻlgan boʻlsa ham, nega ularni serverda tekshirish kerak?",
      options: [
        "Brauzerdagi tekshiruvni chetlab oʻtish mumkin: yovuz niyatli odam formangizni chetlab, soʻrovni toʻgʻridan toʻgʻri yuboradi",
        "Serverlar brauzerlarga ularning tezligi sababli ishonmaydi",
        "Brauzerlar maʼlumotlarni tekshira olmaydi",
        "Bu sababsiz rasmiy talab",
      ],
      correct: 0,
      explanation:
        "Brauzerdagi tekshiruv odamga qulay boʻlishi uchun kerak. U himoya emas: soʻrovni istalgan dastur bilan yigʻish mumkin. Haqiqiy tekshiruvni server bajaradi.",
    },
    {
      prompt: "400 Bad Request kodi nimani bildiradi?",
      options: [
        "Soʻrov notoʻgʻri tuzilgan: masalan, maʼlumotlar tekshiruvdan oʻtmagan",
        "Server buzildi",
        "Tizimga kirish kerak",
        "Resurs koʻchirilgan",
      ],
      correct: 0,
      explanation:
        "Bu mijozning xatosi: oʻsha soʻrovni takrorlash befoyda, maʼlumotlarni tuzatish kerak. Javobga aynan nima notoʻgʻri ekanini qoʻshish foydali.",
    },
    {
      prompt:
        'Bu kodning nimasi xavfli?\n```\ndb.query("SELECT * FROM users WHERE email = \'" + email + "\'")\n```',
      options: [
        "Pochta satri soʻrovga toʻgʻridan toʻgʻri qoʻyiladi: bu SQL-inyeksiya",
        "Soʻrov juda uzun",
        "`email` ustuni mavjud emas",
        "Hech qanday xavf yoʻq",
      ],
      correct: 0,
      explanation:
        "Agar email `x' OR '1'='1` boʻlib chiqsa, shart doim rost boʻlib qoladi. Baza qiymatlarni hech qachon buyruq deb qabul qilmasligi uchun ularni **soʻrov parametrlari** (`WHERE email = ?`) bilan uzatish kerak.",
    },
    {
      prompt: "Soʻrovni qayta ishlash zanjirida middleware nima qiladi?",
      options: [
        "Umumiy amalni bajaradi (jurnal, kirishni tekshirish, tanani tahlil qilish) va `next()` ni chaqirib, boshqaruvni keyinga uzatadi",
        "Foydalanuvchilar maʼlumotlarini saqlaydi",
        "Interfeysni chizadi",
        "Maʼlumotlar bazasining oʻrnini bosadi",
      ],
      correct: 0,
      explanation:
        "Umumiy qadamlar (jurnalga yozish, avtorizatsiya, vaqtni oʻlchash) alohida boʻgʻinlarga chiqariladi va har bir qayta ishlovchi ularni takrorlamaydi.",
    },
    {
      prompt: "Serverda kutilmagan ichki xato yuz berganda mijozga nima berish kerak?",
      options: [
        "500 kodi va umumiy xabar, tafsilotlarni esa server jurnaliga yozish",
        "Xatoning toʻliq matni va faylga yoʻl",
        "Mijoz oʻzi tushunib olishi uchun baza paroli",
        "Hech narsa: server qayta ishga tushishi kerak",
      ],
      correct: 0,
      explanation:
        "Ichki tafsilotlar (xato matni, jadvallar tuzilishi, yoʻllar) yovuz niyatli odamga tizim qanday tuzilganini aytib beradi. Mijozga — qisqa, dasturchiga — batafsil, jurnalga.",
    },
  ],
};
