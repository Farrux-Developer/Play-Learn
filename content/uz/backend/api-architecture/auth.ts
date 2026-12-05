import type { Lesson } from "@/content/schema";

const fnv = `function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const symbol of text) {
    hash ^= symbol.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(16).padStart(8, "0");
}
`;

const passwordCode = `function hashPassword(password, salt) {
  return fnv1a(salt + ":" + password);
}

function verifyPassword(password, salt, hash) {
  return hashPassword(password, salt) === hash;
}
`;

const tokenHelpers = `const encode = (value) => btoa(JSON.stringify(value));
const decode = (text) => JSON.parse(atob(text));
`;

export const auth: Lesson = {
  id: "backend-auth",
  slug: "auth",
  title: "Autentifikatsiya va avtorizatsiya",
  summary:
    "Server kimligingizni qanday biladi, parollarni qanday saqlaydi va sizga nimalar ruxsat etilgan.",
  minutes: 60,
  tasks: [
    {
      id: "backend-auth-1",
      type: "code",
      language: "javascript",
      title: "Xesh-funksiya",
      prompt: `**Xesh-funksiya** har qanday matnni qisqa “barmoq izi” satriga aylantiradi: bir xil matn doim bir xil iz beradi,
iz boʻyicha matnni tiklab boʻlmaydi. \`fnv1a(text)\` oʻquv funksiyasini yozing (FNV-1a algoritmi, 32 bit):
1. \`hash = 0x811c9dc5\` (boshlangʻich son);
2. matnning har bir belgisi uchun: \`hash ^= belgi kodi\`, soʻng \`hash = Math.imul(hash, 0x01000193)\`;
3. \`(hash >>> 0).toString(16).padStart(8, "0")\` ni — sakkizta oʻn oltilik raqamni qaytaring.

**Bu himoya emas, oʻquv misoli!** Haqiqiy tizimlarda maxsus sekin algoritmlar qoʻllanadi (bcrypt, scrypt, Argon2).`,
      hints: [
        "Belgi kodini `symbol.codePointAt(0)` beradi. Belgilarni `for (const symbol of text)` sikli bilan aylanib chiqing.",
        "`^=` — oʻzlashtirishli bitma-bit “istisno qiluvchi YOKI”, `Math.imul` — 32 bitli butun sonlarni koʻpaytirish.",
        "`>>> 0` natijani musbat 32 bitli songa, `.toString(16)` esa 16 asosli yozuvga aylantiradi.",
      ],
      starter:
        "function fnv1a(text) {\n  // Sakkizta oʻn oltilik raqamdan iborat satrni qaytaring\n}\n",
      solution: fnv,
      tests: [
        {
          name: "Boʻsh satrning xeshi boshlangʻich qiymatga teng",
          code: 'expect(fnv1a("")).toBe("811c9dc5");',
        },
        { name: "“a” harfining xeshi", code: 'expect(fnv1a("a")).toBe("e40c292c");' },
        { name: "“foobar” soʻzining xeshi", code: 'expect(fnv1a("foobar")).toBe("bf9cf968");' },
        {
          name: "Matndagi har qanday oʻzgarish izni oʻzgartiradi",
          code: 'expect(fnv1a("parol1")).not.toBe(fnv1a("parol2")); expect(fnv1a("parol1")).toBe(fnv1a("parol1"));',
        },
      ],
    },
    {
      id: "backend-auth-2",
      type: "code",
      language: "javascript",
      title: "Tuzli parol",
      prompt: `Parollar oʻz holicha emas, xesh koʻrinishida saqlanadi. Lekin ikki kishining paroli bir xil boʻlsa, xeshlar mos keladi, yovuz niyatli odam esa
ommabop parollarning xeshlarini oldindan hisoblab qoʻyadi. Shuning uchun parolga tasodifiy satr — **tuz** qoʻshiladi, har bir foydalanuvchiga oʻziniki.
\`fnv1a\` funksiyasi tayyor. Quyidagilarni yozing:
- \`hashPassword(password, salt)\` — \`salt + ":" + password\` satrining xeshi;
- \`verifyPassword(password, salt, hash)\` — kiritilgan parolning shu tuz bilan olingan xeshi saqlangani bilan mos kelsa, \`true\`.`,
      hints: [
        '`hashPassword` — atigi bitta satr: `return fnv1a(salt + ":" + password);`.',
        "`verifyPassword` kiritilgan parolning xeshini hisoblab, uni saqlangani bilan `===` orqali solishtiradi.",
      ],
      starter: `${fnv}
function hashPassword(password, salt) {
  // Xeshni qaytaring
}

function verifyPassword(password, salt, hash) {
  // true yoki false ni qaytaring
}
`,
      solution: `${fnv}
${passwordCode}`,
      tests: [
        {
          name: "Bir xil tuzli bir xil parol bir xil xesh beradi",
          code: 'expect(hashPassword("secret", "s1")).toBe(hashPassword("secret", "s1"));',
        },
        {
          name: "Boshqa tuz — oʻsha parolda boshqa xesh",
          code: 'expect(hashPassword("secret", "s1")).not.toBe(hashPassword("secret", "s2"));',
        },
        {
          name: "Xeshda parol yoʻq",
          code: 'expect(hashPassword("secret", "s1")).not.toContain("secret");',
        },
        {
          name: "Toʻgʻri parol qabul qilinadi, notoʻgʻrisi rad etiladi",
          code: 'const hash = hashPassword("FaqatMen0", "ab12"); expect(verifyPassword("FaqatMen0", "ab12", hash)).toBe(true); expect(verifyPassword("faqatmen0", "ab12", hash)).toBe(false);',
        },
      ],
    },
    {
      id: "backend-auth-3",
      type: "code",
      language: "javascript",
      title: "Imzolangan token",
      prompt: `Kirgandan soʻng server **token** beradi; mijoz uni koʻrsatib, kimligini tasdiqlaydi. Token nuqta bilan ajratilgan ikki qismdan iborat:
“maʼlumot.imzo”. Maʼlumot — \`encode\` funksiyasi bilan matnga aylantirilgan \`payload\`. Imzo — \`fnv1a(maʼlumot + secret)\`: sirni faqat server
biladi, shuning uchun imzoni qalbakilashtirib boʻlmaydi. \`fnv1a\`, \`encode\` va \`decode\` funksiyalari tayyor. Quyidagilarni yozing:
- \`createToken(payload, secret)\` — “maʼlumot.imzo” satrini qaytarish;
- \`verifyToken(token, secret, now)\` — token haqiqiy boʻlsa, \`payload\` ni, qolgan hollarda \`null\` ni qaytarish: imzo mos kelmadi,
token shikastlangan (tahlil xato chiqarishi mumkin) yoki uning **muddati oʻtgan** — \`payload\` da \`exp\` maydoni (soniyalar) bor va \`exp <= now\`.`,
      hints: [
        'Tahlil uchun `token.split(".")` dan foydalaning: roppa-rosa ikki qism chiqishi kerak.',
        "Imzoni olingan maʼlumotdan oʻz siringiz bilan qayta hisoblang va yuborilgani bilan solishtiring.",
        "`decode` yaroqsiz matnda xato chiqarishi mumkin: uni `try … catch` ga oʻrab, `null` qaytaring.",
        "Muddat: `if (payload.exp !== undefined && payload.exp <= now) return null;`.",
      ],
      starter: `${fnv}
${tokenHelpers}
function createToken(payload, secret) {
  // "maʼlumot.imzo" ni qaytaring
}

function verifyToken(token, secret, now) {
  // payload yoki null ni qaytaring
}
`,
      solution: `${fnv}
${tokenHelpers}
function createToken(payload, secret) {
  const data = encode(payload);

  return data + "." + fnv1a(data + secret);
}

function verifyToken(token, secret, now) {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [data, signature] = parts;
  if (fnv1a(data + secret) !== signature) return null;

  let payload;
  try {
    payload = decode(data);
  } catch {
    return null;
  }
  if (payload.exp !== undefined && payload.exp <= now) return null;

  return payload;
}
`,
      tests: [
        {
          name: "Haqiqiy token maʼlumotni qaytaradi",
          code: 'const token = createToken({ userId: 7, role: "member" }, "sir"); expect(verifyToken(token, "sir", 1000)).toEqual({ userId: 7, role: "member" });',
        },
        {
          name: "Qalbaki maʼlumot rad etiladi",
          code: 'const token = createToken({ userId: 7, role: "member" }, "sir"); const signature = token.split(".")[1]; const forged = encode({ userId: 7, role: "admin" }) + "." + signature; expect(verifyToken(forged, "sir", 1000)).toBeNull();',
        },
        {
          name: "Begona sir toʻgʻri kelmaydi",
          code: 'const token = createToken({ userId: 7 }, "sir"); expect(verifyToken(token, "boshqa", 1000)).toBeNull();',
        },
        {
          name: "Muddati oʻtgan token rad etiladi, amaldagisi qabul qilinadi",
          code: 'const token = createToken({ userId: 7, exp: 2000 }, "k"); expect(verifyToken(token, "k", 1999)).toEqual({ userId: 7, exp: 2000 }); expect(verifyToken(token, "k", 2000)).toBeNull(); expect(verifyToken(token, "k", 5000)).toBeNull();',
        },
        {
          name: "Token oʻrnidagi yaroqsiz matn xatoga olib kelmaydi",
          code: 'expect(verifyToken("axlat", "k", 1)).toBeNull(); expect(verifyToken("a.b.c", "k", 1)).toBeNull(); expect(verifyToken("%%%." + fnv1a("%%%k"), "k", 1)).toBeNull();',
        },
      ],
    },
    {
      id: "backend-auth-4",
      type: "code",
      language: "javascript",
      title: "Kirish huquqlari",
      prompt: `**Avtorizatsiya** allaqachon maʼlum boʻlgan odamga nima **ruxsat etilganini** hal qiladi. \`canAccess(user, action, post)\` funksiyasini yozing:
\`user\` — \`null\` (mehmon) yoki \`{ id, role }\`; \`action\` — \`"read"\`, \`"edit"\` yoki \`"delete"\`; \`post\` — \`{ authorId, published }\`.
Qoidalar:
- **mehmon** faqat **eʼlon qilingan** yozuvlarni oʻqiy oladi;
- **admin** hamma narsani qila oladi;
- **editor** istalgan yozuvni oʻqiy va tahrirlay oladi, lekin faqat oʻzinikini oʻchira oladi;
- **member** eʼlon qilingan yozuvlarni va oʻzining istalgan yozuvini oʻqiy oladi, faqat oʻzinikini tahrirlay va oʻchira oladi.

\`true\` yoki \`false\` ni qaytaring.`,
      hints: [
        "Avval mehmonni (`user === null`), soʻng `admin` ni koʻrib chiqing.",
        "`const isOwner = post.authorId === user.id;` va `const canRead = post.published || isOwner;` ni eʼlon qilish qulay.",
        'Qolgan rollar uchun — `if (user.role === "editor") { … }`, oxirida esa — `member` qoidalari.',
      ],
      starter: "function canAccess(user, action, post) {\n  // true yoki false ni qaytaring\n}\n",
      solution: `function canAccess(user, action, post) {
  if (user === null) return action === "read" && post.published;
  if (user.role === "admin") return true;

  const isOwner = post.authorId === user.id;
  if (user.role === "editor") {
    return action === "read" || action === "edit" || isOwner;
  }

  // member
  if (action === "read") return post.published || isOwner;

  return isOwner;
}
`,
      tests: [
        {
          name: "Mehmon faqat eʼlon qilinganini oʻqiydi",
          code: 'expect(canAccess(null, "read", { authorId: 1, published: true })).toBe(true); expect(canAccess(null, "read", { authorId: 1, published: false })).toBe(false); expect(canAccess(null, "edit", { authorId: 1, published: true })).toBe(false);',
        },
        {
          name: "Aʼzo faqat oʻz yozuvlarini boshqaradi",
          code: 'const me = { id: 2, role: "member" }; const mine = { authorId: 2, published: false }; const other = { authorId: 3, published: true }; expect(canAccess(me, "edit", mine)).toBe(true); expect(canAccess(me, "delete", mine)).toBe(true); expect(canAccess(me, "edit", other)).toBe(false); expect(canAccess(me, "delete", other)).toBe(false);',
        },
        {
          name: "Aʼzo begona yozuvlardan faqat eʼlon qilinganini, oʻzinikidan esa istalganini oʻqiydi",
          code: 'const me = { id: 2, role: "member" }; expect(canAccess(me, "read", { authorId: 3, published: true })).toBe(true); expect(canAccess(me, "read", { authorId: 3, published: false })).toBe(false); expect(canAccess(me, "read", { authorId: 2, published: false })).toBe(true);',
        },
        {
          name: "Muharrir hammasini tahrirlaydi, lekin faqat oʻzinikini oʻchiradi",
          code: 'const editor = { id: 5, role: "editor" }; const other = { authorId: 3, published: false }; expect(canAccess(editor, "read", other)).toBe(true); expect(canAccess(editor, "edit", other)).toBe(true); expect(canAccess(editor, "delete", other)).toBe(false); expect(canAccess(editor, "delete", { authorId: 5, published: true })).toBe(true);',
        },
        {
          name: "Administratorga hamma narsa mumkin",
          code: 'const admin = { id: 1, role: "admin" }; const post = { authorId: 9, published: false }; for (const action of ["read", "edit", "delete"]) { expect(canAccess(admin, action, post), action).toBe(true); }',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Autentifikatsiya avtorizatsiyadan nimasi bilan farq qiladi?",
      options: [
        "Autentifikatsiya kimligingizni, avtorizatsiya esa sizga nima ruxsat etilganini aniqlaydi",
        "Bular bir xil narsa",
        "Autentifikatsiya huquqlarni, avtorizatsiya esa shaxsni tekshiradi",
        "Autentifikatsiya — odamlar uchun, avtorizatsiya — dasturlar uchun",
      ],
      correct: 0,
      explanation:
        "Kirishdagi pasport — autentifikatsiya (“siz oʻzingizni kim deb tanitsangiz, oʻshasiz”), muayyan xonaga ruxsatnoma — avtorizatsiya (“bu yerga kirishingiz mumkin”).",
    },
    {
      prompt: "Foydalanuvchilarning parollarini qanday saqlab boʻlmaydi?",
      options: [
        "Maʼlumotlar bazasida ochiq holda",
        "Tuzli xesh koʻrinishida",
        "Umuman saqlamay, kirishni ishonchli xizmatga topshirish",
        "Argon2 kabi sekin algoritm natijasi koʻrinishida",
      ],
      correct: 0,
      explanation:
        "Baza oʻgʻirlansa (bunday boʻlib turadi), ochiq parollar yovuz niyatli odamning qoʻliga tushadi, koʻp odamlar esa ulardan boshqa saytlarda ham foydalanadi. Faqat tuzli xesh saqlanadi.",
    },
    {
      prompt: "Parolni xeshlashda “tuz” nima uchun kerak?",
      options: [
        "Bir xil parollar har xil xesh berishi va oldindan hisoblangan jadvallardan foydalanib boʻlmasligi uchun",
        "Parol qisqaroq boʻlishi uchun",
        "Xeshni qayta parolga aylantirish mumkin boʻlishi uchun",
        "Parollarni tekshirish kerak boʻlmasligi uchun",
      ],
      correct: 0,
      explanation:
        "Har bir foydalanuvchining oʻz tasodifiy tuzi bor: paroli “qwerty” boʻlgan ikki kishi har xil xesh oladi va tayyor jadvallar boʻyicha ommaviy tanlash ishlamay qoladi.",
    },
    {
      prompt: "Tokenning imzosi (JWT dagi kabi) nimani himoya qiladi?",
      options: [
        "Maʼlumotni sezdirmay almashtirishdan, lekin oʻqishdan emas: mazmuni odatda ochiq",
        "Maʼlumotni oʻqishdan: token shifrlangan",
        "Serverni ortiqcha yuklamadan",
        "Parolni oʻgʻirlanishdan",
      ],
      correct: 0,
      explanation:
        "Imzo tokenni server bergani va u oʻzgartirilmaganini koʻrsatadi. Lekin ichidagi maʼlumot shifrlanmagan, faqat kodlangan, shuning uchun tokenga sirlarni (parollarni) qoʻyib boʻlmaydi.",
    },
    {
      prompt:
        "Foydalanuvchi tizimga kirgan, lekin administrator sahifasini ochmoqchi. Qaysi javob toʻgʻri?",
      options: [
        "403 Forbidden: u maʼlum, lekin huquqi yoʻq",
        "401 Unauthorized: u kirmagan",
        "200 OK va boʻsh sahifa",
        "500 Internal Server Error",
      ],
      correct: 0,
      explanation:
        "401 “oʻzingizni tanitmadingiz” degani, 403 esa — “siz maʼlumsiz, lekin bu sizga mumkin emas”.",
    },
  ],
};
