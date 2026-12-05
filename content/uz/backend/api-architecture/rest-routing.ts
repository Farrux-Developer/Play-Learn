import type { Lesson } from "@/content/schema";

const matchRouteCode = `function matchRoute(pattern, path) {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = path.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith(":")) params[expected.slice(1)] = decodeURIComponent(actual);
    else if (expected !== actual) return null;
  }

  return params;
}
`;

const routerCode = `function createRouter() {
  const routes = [];

  return {
    add(method, pattern, handler) {
      routes.push({ method, pattern, handler });
    },
    handle(method, path, body) {
      let pathMatched = false;
      for (const route of routes) {
        const params = matchRoute(route.pattern, path);
        if (params === null) continue;
        pathMatched = true;
        if (route.method === method) return route.handler({ params, body });
      }

      return pathMatched
        ? { status: 405, body: { error: "Method Not Allowed" } }
        : { status: 404, body: { error: "Not Found" } };
    },
  };
}
`;

export const restRouting: Lesson = {
  id: "backend-rest-routing",
  slug: "rest-routing",
  title: "REST API va marshrutlash",
  summary:
    "API manzillari va metodlari qanday loyihalanadi hamda server soʻrov uchun qaysi kodni bajarishni qanday tanlaydi.",
  minutes: 55,
  tasks: [
    {
      id: "backend-rest-routing-1",
      type: "code",
      language: "javascript",
      title: "Manzilni qolip bilan solishtirish",
      prompt: `Serverlar manzillarni qoliplar bilan tasvirlaydi: \`/users/:id/posts/:postId\`. Ikki nuqtali qismlar — **parametrlar**.
\`matchRoute(pattern, path)\` funksiyasini yozing: \`path\` manzili qolipga mos kelsa, parametrlar obyektini (qiymatlari — satrlar), aks holda \`null\` ni qaytaring.
Masalan, \`matchRoute("/users/:id", "/users/42")\` \`{ id: "42" }\` ni beradi. Parametrlarning qiymatlarini
\`decodeURIComponent\` funksiyasi bilan dekodlash kerak. Manzil va qolipdagi qismlar soni teng boʻlishi kerak; chetlardagi ortiqcha “/” belgilariga eʼtibor bermang.`,
      hints: [
        'Ikkala manzilni qismlarga boʻling: `pattern.split("/").filter(Boolean)`.',
        "Qismlar soni har xil boʻlsa — darhol `null`. Soʻng juft-juft solishtiring: qolipning `:` li qismi — parametr, aks holda qismlar mos kelishi kerak.",
        "Parametrning nomi — ikki nuqtasiz qism: `expected.slice(1)`.",
      ],
      starter:
        "function matchRoute(pattern, path) {\n  // Parametrlar obyektini yoki null ni qaytaring\n}\n",
      solution: matchRouteCode,
      tests: [
        {
          name: "Bitta parametr",
          code: 'expect(matchRoute("/users/:id", "/users/42")).toEqual({ id: "42" });',
        },
        {
          name: "Bir nechta parametr",
          code: 'expect(matchRoute("/users/:id/posts/:postId", "/users/7/posts/15")).toEqual({ id: "7", postId: "15" });',
        },
        {
          name: "Mos kelmaydi: boshqa qism yoki boshqa uzunlik",
          code: 'expect(matchRoute("/users/:id", "/posts/42")).toBeNull(); expect(matchRoute("/users/:id", "/users/42/posts")).toBeNull(); expect(matchRoute("/users/:id", "/users")).toBeNull();',
        },
        {
          name: "Ildiz va parametrsiz manzillar",
          code: 'expect(matchRoute("/", "/")).toEqual({}); expect(matchRoute("/health", "/health/")).toEqual({});',
        },
        {
          name: "Oʻzbekcha parametr dekodlanadi",
          code: 'expect(matchRoute("/users/:name", "/users/A%CA%BCzam")).toEqual({ name: "Aʼzam" });',
        },
      ],
    },
    {
      id: "backend-rest-routing-2",
      type: "code",
      language: "javascript",
      title: "Marshrutizator",
      prompt: `\`matchRoute\` funksiyasi tayyor. \`createRouter()\` funksiyasini yozing: u ikki metodli obyekt qaytaradi:
- \`add(method, pattern, handler)\` — marshrutni roʻyxatga olish;
- \`handle(method, path, body)\` — marshrutni topib, uning \`handler({ params, body })\` funksiyasini chaqirish; qayta ishlovchi nima qaytarsa, shuni qaytarish.

Mos manzil umuman boʻlmasa, \`{ status: 404, body: { error: "Not Found" } }\` ni qaytaring. Manzil mos kelsa-yu,
unda bunday metod boʻlmasa, \`{ status: 405, body: { error: "Method Not Allowed" } }\` ni qaytaring.`,
      hints: [
        "Marshrutlarni `{ method, pattern, handler }` obyektlari massivida saqlash mumkin.",
        "Marshrutlarni aylanib chiqing: har biri uchun `matchRoute(route.pattern, path)` ni chaqiring. Metod boshqa boʻlsa ham, manzil mos kelganini eslab qoling (`pathMatched = true`).",
        "Manzil ham, metod ham mos kelsa — `return route.handler({ params, body })`.",
      ],
      starter: `${matchRouteCode}
function createRouter() {
  // { add, handle } ni qaytaring
}
`,
      solution: `${matchRouteCode}
${routerCode}`,
      tests: [
        {
          name: "Mos qayta ishlovchini parametrlar bilan chaqiradi",
          code: 'const router = createRouter(); router.add("GET", "/hello/:name", ({ params }) => ({ status: 200, body: "Salom, " + params.name })); expect(router.handle("GET", "/hello/Lola")).toEqual({ status: 200, body: "Salom, Lola" });',
        },
        {
          name: "Soʻrov tanasini uzatadi",
          code: 'const router = createRouter(); router.add("POST", "/echo", ({ body }) => ({ status: 201, body })); expect(router.handle("POST", "/echo", { a: 1 })).toEqual({ status: 201, body: { a: 1 } });',
        },
        {
          name: "Nomaʼlum manzil — 404",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200 })); expect(router.handle("GET", "/b")).toEqual({ status: 404, body: { error: "Not Found" } });',
        },
        {
          name: "Manzil maʼlum, metod notoʻgʻri — 405",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200 })); expect(router.handle("DELETE", "/a")).toEqual({ status: 405, body: { error: "Method Not Allowed" } });',
        },
        {
          name: "Bitta manzil — turli metodlar",
          code: 'const router = createRouter(); router.add("GET", "/a", () => ({ status: 200, body: "oʻqiymiz" })); router.add("POST", "/a", () => ({ status: 201, body: "yaratamiz" })); expect(router.handle("POST", "/a").body).toBe("yaratamiz"); expect(router.handle("GET", "/a").body).toBe("oʻqiymiz");',
        },
      ],
    },
    {
      id: "backend-rest-routing-3",
      type: "code",
      language: "javascript",
      title: "Foydalanuvchilar REST APIsi",
      prompt: `Haqiqiy mini-APIni yigʻing. \`createRouter\` va \`matchRoute\` tayyor. \`createUsersApi()\` funksiyasini yozing: u
\`(method, path, body) => javob\` funksiyasini qaytaradi; bu funksiya foydalanuvchilarni xotirada saqlaydi (identifikatorlari 1, 2, 3, …) va quyidagilarni qoʻllab-quvvatlaydi:
- \`GET /users\` → \`200\`, tana — barcha foydalanuvchilar massivi \`{ id, name }\`;
- \`{ name }\` tanali \`POST /users\` → \`201\`, tana — yaratilgan foydalanuvchi; \`name\` satr boʻlmasa yoki boʻsh boʻlsa — \`400\` va \`{ error: "name is required" }\`;
- \`GET /users/:id\` → \`200\` va foydalanuvchi, bunday foydalanuvchi boʻlmasa — \`404\` va \`{ error: "User not found" }\`;
- \`DELETE /users/:id\` → tanasiz \`204\` (\`body\` berilmagan), bunday foydalanuvchi boʻlmasa — \`404\` va oʻsha xabar.

Qolgan hammasini (boshqa manzil va metodlarni) marshrutizator qayta ishlasin.`,
      hints: [
        "`const users = [];` va `let nextId = 1;` ni eʼlon qiling, soʻng toʻrtta marshrutni `router.add(...)` orqali roʻyxatga oling.",
        "Manzil parametri satr boʻlib keladi: uni `Number(params.id)` bilan solishtiring.",
        "Soʻrovni shunchaki marshrutizatorga uzatadigan funksiyani qaytaring: `(method, path, body) => router.handle(method, path, body)`.",
      ],
      starter: `${matchRouteCode}
${routerCode}
function createUsersApi() {
  // (method, path, body) => javob funksiyasini qaytaring
}
`,
      solution: `${matchRouteCode}
${routerCode}
function createUsersApi() {
  const router = createRouter();
  const users = [];
  let nextId = 1;

  router.add("GET", "/users", () => ({ status: 200, body: [...users] }));

  router.add("POST", "/users", ({ body }) => {
    const name = body?.name;
    if (typeof name !== "string" || name.trim() === "") {
      return { status: 400, body: { error: "name is required" } };
    }
    const user = { id: nextId++, name: name.trim() };
    users.push(user);

    return { status: 201, body: user };
  });

  router.add("GET", "/users/:id", ({ params }) => {
    const user = users.find((item) => item.id === Number(params.id));

    return user ? { status: 200, body: user } : { status: 404, body: { error: "User not found" } };
  });

  router.add("DELETE", "/users/:id", ({ params }) => {
    const index = users.findIndex((item) => item.id === Number(params.id));
    if (index === -1) return { status: 404, body: { error: "User not found" } };
    users.splice(index, 1);

    return { status: 204 };
  });

  return (method, path, body) => router.handle(method, path, body);
}
`,
      tests: [
        {
          name: "Foydalanuvchilarni yaratish va oʻqish",
          code: 'const api = createUsersApi(); expect(api("GET", "/users")).toEqual({ status: 200, body: [] }); expect(api("POST", "/users", { name: "Lola" })).toEqual({ status: 201, body: { id: 1, name: "Lola" } }); expect(api("POST", "/users", { name: "Bobur" }).body.id).toBe(2); expect(api("GET", "/users").body).toEqual([{ id: 1, name: "Lola" }, { id: 2, name: "Bobur" }]);',
        },
        {
          name: "Bitta foydalanuvchini oʻqish va 404 xatosi",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Lola" }); expect(api("GET", "/users/1")).toEqual({ status: 200, body: { id: 1, name: "Lola" } }); expect(api("GET", "/users/99")).toEqual({ status: 404, body: { error: "User not found" } });',
        },
        {
          name: "Yaratishda ismni tekshirish",
          code: 'const api = createUsersApi(); expect(api("POST", "/users", {})).toEqual({ status: 400, body: { error: "name is required" } }); expect(api("POST", "/users", { name: "   " }).status).toBe(400); expect(api("GET", "/users").body).toEqual([]);',
        },
        {
          name: "Oʻchirish",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Lola" }); api("POST", "/users", { name: "Bobur" }); const removed = api("DELETE", "/users/1"); expect(removed.status).toBe(204); expect(removed.body).toBeUndefined(); expect(api("GET", "/users").body).toEqual([{ id: 2, name: "Bobur" }]); expect(api("DELETE", "/users/1").status).toBe(404);',
        },
        {
          name: "Oʻchirilgandan keyin identifikatorlar qayta ishlatilmaydi",
          code: 'const api = createUsersApi(); api("POST", "/users", { name: "Lola" }); api("DELETE", "/users/1"); expect(api("POST", "/users", { name: "Bobur" }).body.id).toBe(2);',
        },
        {
          name: "Ortiqcha metodlarni marshrutizator rad etadi",
          code: 'const api = createUsersApi(); expect(api("PUT", "/users").status).toBe(405); expect(api("GET", "/groups").status).toBe(404);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "RESTning “resurslar — bu otlar” tamoyili nimani anglatadi?",
      options: [
        "Manzilda obyekt nomlanadi (`/users/42`), amal esa HTTP metodi bilan ifodalanadi",
        "Manzilda feʼl yoziladi: `/getUser`",
        "Manzillar faqat raqamlardan iborat boʻlishi kerak",
        "HTTP metodlari ishlatilmaydi",
      ],
      correct: 0,
      explanation:
        "RESTda `/getUser?id=42` va `/deleteUser?id=42` oʻrniga `GET /users/42` va `DELETE /users/42` yoziladi: obyekt manzilda, amal — metodda.",
    },
    {
      prompt: "REST APIda qaysi soʻrov yangi foydalanuvchi yaratadi?",
      options: ["`POST /users`", "`GET /users/new`", "`PUT /users/create`", "`DELETE /users`"],
      correct: 0,
      explanation:
        "Yaratish — toʻplamga (`/users`) yuboriladigan `POST`. Server identifikatorni oʻzi tayinlaydi va yangi yozuv bilan `201 Created` ni qaytaradi.",
    },
    {
      prompt:
        "Resurs muvaffaqiyatli oʻchirilgach, javob tanasi kerak boʻlmasa, qaysi javob kodi mos keladi?",
      options: ["204 No Content", "201 Created", "404 Not Found", "301 Moved Permanently"],
      correct: 0,
      explanation:
        "“Muvaffaqiyatli, lekin qaytaradigan narsa yoʻq” — bu 204. Oʻchiradigan narsa boʻlmagan boʻlsa esa, 404 kerak.",
    },
    {
      prompt: "405 Method Not Allowed kodi nimani bildiradi?",
      options: [
        "Bunday manzil bor, lekin unga bu metod bilan murojaat qilib boʻlmaydi",
        "Manzil mavjud emas",
        "Server ishdan chiqdi",
        "Tizimga kirish kerak",
      ],
      correct: 0,
      explanation:
        "`/users/1` manzili uchun `GET` va `DELETE` ruxsat etilgan boʻlsa, `POST` 405 ni oladi. 404 dan farqi: manzil maʼlum.",
    },
    {
      prompt:
        "APIga filtrlar va sahifa raqamini, masalan, “faqat faollar, 2-sahifa”ni qanday uzatgan maʼqul?",
      options: [
        "Soʻrov parametrlarida: `GET /users?active=true&page=2`",
        "`GET` soʻrovining tanasida",
        "Metod nomida",
        "Har bir filtr uchun alohida sarlavhada",
      ],
      correct: 0,
      explanation:
        "Soʻrov parametrlari (query) — filtrlar, saralash va sahifalab chiqarish uchun standart joy: manzil tushunarli boʻlib qoladi, havolani esa saqlab qoʻyish mumkin.",
    },
  ],
};
