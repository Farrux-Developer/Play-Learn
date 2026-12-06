import type { Lesson } from "@/content/schema";

const statusCode = `const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

const families = {
  1: "Informational",
  2: "Success",
  3: "Redirection",
  4: "Client Error",
  5: "Server Error",
};

function describeStatus(code) {
  const text = reasons[code] ?? families[Math.floor(code / 100)] ?? "Unknown";

  return \`\${code} \${text}\`;
}
`;

export const http: Lesson = {
  id: "backend-http",
  slug: "http",
  title: "HTTP: mijoz va server qanday muloqot qiladi",
  summary: "Soʻrov va javob nimalardan iborat, metodlar va holat kodlari nimani bildiradi.",
  minutes: 50,
  tasks: [
    {
      id: "backend-http-1",
      type: "code",
      language: "javascript",
      title: "Soʻrov satrini tahlil qilish",
      prompt: `Har qanday HTTP soʻrovning birinchi satri shunday koʻrinadi: \`GET /users/42?active=true&page=2 HTTP/1.1\`. Unda metod, manzil
(“?” dan keyingi parametrlari bilan) va protokol versiyasi bor. \`{ method, path, query, version }\` obyektini qaytaradigan
\`parseRequestLine(line)\` funksiyasini yozing: \`path\` — parametrsiz manzil, \`query\` — parametrlar obyekti (qiymatlari — satrlar),
\`version\` — masalan \`"HTTP/1.1"\`. Parametrlar boʻlmasa, \`query\` — boʻsh obyekt.`,
      hints: [
        'Satrni boʻshliqlar boʻyicha boʻling: `const [method, target, version] = line.split(" ");`.',
        'Parametrli manzilni `new URL(target, "http://localhost")` tahlil qila oladi: unda `pathname` va `searchParams` bor.',
        "Parametrlarni obyektga `Object.fromEntries(url.searchParams)` aylantiradi.",
      ],
      starter:
        "function parseRequestLine(line) {\n  // { method, path, query, version } ni qaytaring\n}\n",
      solution: `function parseRequestLine(line) {
  const [method, target, version] = line.split(" ");
  const url = new URL(target, "http://localhost");

  return { method, path: url.pathname, query: Object.fromEntries(url.searchParams), version };
}
`,
      tests: [
        {
          name: "Parametrli soʻrov",
          code: 'expect(parseRequestLine("GET /users/42?active=true&page=2 HTTP/1.1")).toEqual({ method: "GET", path: "/users/42", query: { active: "true", page: "2" }, version: "HTTP/1.1" });',
        },
        {
          name: "Parametrsiz soʻrov",
          code: 'expect(parseRequestLine("POST /users HTTP/1.1")).toEqual({ method: "POST", path: "/users", query: {}, version: "HTTP/1.1" });',
        },
        {
          name: "Parametrlardagi oʻzbekcha harflar dekodlanadi",
          code: 'expect(parseRequestLine("GET /search?q=cho%CA%BBl HTTP/1.1").query).toEqual({ q: "choʻl" });',
        },
      ],
    },
    {
      id: "backend-http-2",
      type: "code",
      language: "javascript",
      title: "Holat kodini ochib berish",
      prompt: `Serverning har bir javobi uch xonali **holat kodi** bilan boshlanadi. Birinchi raqam oilani belgilaydi: 1xx — axborot kodlari,
2xx — muvaffaqiyat, 3xx — yoʻnaltirish, 4xx — mijoz xatosi, 5xx — server xatosi. “404 Not Found” koʻrinishidagi satrni qaytaradigan
\`describeStatus(code)\` funksiyasini yozing:
- \`reasons\` jadvalidagi (u tayyor) maʼlum kodlar uchun — ularning rasmiy nomi;
- qolganlari uchun — \`families\` jadvalidagi oila nomi (masalan, \`"418 Client Error"\`);
- oila ham boʻlmasa — \`Unknown\` soʻzi.`,
      hints: [
        "Kod boʻyicha nom: `reasons[code]`. U boʻlmasa, `undefined` qaytadi va `??` operatori ishga tushadi.",
        "Oila: `families[Math.floor(code / 100)]` — masalan, 418 uchun bu `families[4]`.",
      ],
      starter: `const reasons = {
  200: "OK",
  201: "Created",
  204: "No Content",
  301: "Moved Permanently",
  304: "Not Modified",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  429: "Too Many Requests",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

const families = {
  1: "Informational",
  2: "Success",
  3: "Redirection",
  4: "Client Error",
  5: "Server Error",
};

function describeStatus(code) {
  // "404 Not Found" kabi satrni qaytaring
}
`,
      solution: statusCode,
      tests: [
        {
          name: "Maʼlum kodlar",
          code: 'expect(describeStatus(200)).toBe("200 OK"); expect(describeStatus(404)).toBe("404 Not Found"); expect(describeStatus(500)).toBe("500 Internal Server Error");',
        },
        {
          name: "Nomaʼlum kod oila nomini oladi",
          code: 'expect(describeStatus(418)).toBe("418 Client Error"); expect(describeStatus(302)).toBe("302 Redirection"); expect(describeStatus(599)).toBe("599 Server Error");',
        },
        {
          name: "Umuman nomaʼlum kod",
          code: 'expect(describeStatus(999)).toBe("999 Unknown");',
        },
      ],
    },
    {
      id: "backend-http-3",
      type: "code",
      language: "javascript",
      title: "HTTP javobni yigʻamiz",
      prompt: `\`describeStatus\` funksiyasi tayyor. \`buildResponse(status, body)\` funksiyasini yozing: u HTTP javob matnini yigʻadi.
Satrlar “\\r\\n” belgilari bilan ajratiladi:
1. \`HTTP/1.1 \` va \`describeStatus(status)\` natijasi;
2. tana boʻlsa: \`Content-Type: application/json; charset=utf-8\`;
3. \`Content-Length: N\` — tananing **baytlardagi** uzunligi (masalan, ʻ belgisi ikki bayt egallaydi; baytlar sonini
\`new TextEncoder().encode(matn).length\` beradi);
4. boʻsh satr;
5. tana — \`JSON.stringify(body)\`.

\`body\` berilmagan boʻlsa (\`undefined\`), \`Content-Type\` sarlavhasi boʻlmaydi, \`Content-Length\` 0 ga teng, tana esa boʻsh.`,
      hints: [
        'Satrlarni massivga yigʻib, ulang: `lines.join("\\r\\n")`.',
        'Tana: `const text = body === undefined ? "" : JSON.stringify(body);`.',
        'Sarlavhalar bilan tana orasidagi boʻsh satr — shunchaki massivning boʻsh elementi `""`.',
      ],
      starter: `${statusCode.split("\nfunction buildResponse")[0]}
function buildResponse(status, body) {
  // Javob matnini qaytaring
}
`,
      solution: `${statusCode}
function buildResponse(status, body) {
  const text = body === undefined ? "" : JSON.stringify(body);
  const lines = [\`HTTP/1.1 \${describeStatus(status)}\`];
  if (body !== undefined) lines.push("Content-Type: application/json; charset=utf-8");
  lines.push(\`Content-Length: \${new TextEncoder().encode(text).length}\`, "", text);

  return lines.join("\\r\\n");
}
`,
      tests: [
        {
          name: "JSON tanali javob",
          code: 'expect(buildResponse(200, { ok: true })).toBe("HTTP/1.1 200 OK\\r\\nContent-Type: application/json; charset=utf-8\\r\\nContent-Length: 11\\r\\n\\r\\n{\\"ok\\":true}");',
        },
        {
          name: "Uzunlik harflarda emas, baytlarda hisoblanadi",
          code: 'expect(buildResponse(201, { a: "ʻ" })).toContain("Content-Length: 10\\r\\n");',
        },
        {
          name: "Tanasiz javob",
          code: 'expect(buildResponse(204)).toBe("HTTP/1.1 204 No Content\\r\\nContent-Length: 0\\r\\n\\r\\n");',
        },
      ],
    },
    {
      id: "backend-http-4",
      type: "choice",
      title: "Xavfsiz takrorlar",
      prompt:
        "Metodni takrorlash (masalan, aloqa uzilganidan keyin) bir marta bajarish bilan bir xil natija bersa, u **idempotent** deb ataladi. Barcha idempotent metodlarni tanlang.",
      options: [
        "GET — oʻqish",
        "POST — yangi yozuv yaratish",
        "PUT — yozuvni toʻliq almashtirish",
        "DELETE — yozuvni oʻchirish",
      ],
      correct: [0, 2, 3],
      explanation:
        "Yozuvni xohlagancha marta oʻqish yoki almashtirish mumkin — natija bitta. Oʻchirilgan narsani yana oʻchirish ham yangilik keltirmaydi. Takroriy POST esa ikkinchi yozuvni yaratadi: shuning uchun, masalan, toʻlov alohida idempotentlik kalitlari bilan himoya qilinadi.",
    },
  ],
  quiz: [
    {
      prompt: "HTTP soʻrov nimalardan iborat?",
      options: [
        "Metod va manzil, sarlavhalar hamda (majburiy boʻlmagan) tanadan",
        "Faqat manzildan",
        "Rasm va matndan",
        "Login va paroldan",
      ],
      correct: 0,
      explanation:
        "Metod nima qilish kerakligini, manzil — nima bilan ekanini aytadi, sarlavhalar xizmat maʼlumotlarini (maʼlumot turi, avtorizatsiya) uzatadi, tana esa maʼlumotlarni, masalan, forma yoki JSON ni olib boradi.",
    },
    {
      prompt: "Maʼnosiga koʻra qaysi metod yangi yozuv yaratish uchun mos keladi?",
      options: ["GET", "POST", "DELETE", "HEAD"],
      correct: 1,
      explanation:
        "`POST` server yangi resurs yaratadigan maʼlumotlarni yuboradi. `GET` faqat oʻqiydi va hech narsani oʻzgartirmasligi kerak.",
    },
    {
      prompt: "404 holat kodi nimani bildiradi?",
      options: [
        "Soʻralgan resurs topilmadi",
        "Soʻrov muvaffaqiyatli bajarildi",
        "Serverda ichki xato yuz berdi",
        "Tizimga kirish kerak",
      ],
      correct: 0,
      explanation:
        "4xx — mijoz xatolari: u notoʻgʻri joyga yoki notoʻgʻri tarzda murojaat qilgan. 404 — “bu manzilda hech narsa yoʻq”.",
    },
    {
      prompt: "401 va 403 kodlari nimasi bilan farq qiladi?",
      options: [
        "401 — mijoz oʻzini tanitmagan (kirmagan), 403 — mijoz maʼlum, lekin uning huquqi yoʻq",
        "Bular bir xil narsa",
        "401 — server xatosi, 403 — mijoz xatosi",
        "403 — mijoz kirmagan, 401 — huquq yoʻq",
      ],
      correct: 0,
      explanation:
        "“Unauthorized” (401) nomi tarixiy: aslida u “autentifikatsiyadan oʻtmagan” degani. “Forbidden” (403) esa — “siz maʼlumsiz, lekin sizga mumkin emas”.",
    },
    {
      prompt: "HTTPS HTTPdan nimasi bilan farq qiladi?",
      options: [
        "Mijoz va server orasidagi maʼlumotlar shifrlanadi, server esa oʻzining haqiqiyligini sertifikat bilan tasdiqlaydi",
        "HTTPS tezroq ishlaydi",
        "HTTPS sarlavhalardan foydalanmaydi",
        "HTTPSdan faqat rasmlar uchun foydalanish mumkin",
      ],
      correct: 0,
      explanation:
        "S harfi — secure (xavfsiz). Shifrlashsiz parollar va maʼlumotlarni tarmoqda tutib olish mumkin, shuning uchun zamonaviy saytlar faqat HTTPS orqali ishlaydi.",
    },
  ],
};
