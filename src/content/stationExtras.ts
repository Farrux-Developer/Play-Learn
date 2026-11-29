export interface StageCheckpointSpec {
  question: string;
  options: [string, string, string];
  correctIdx: 0 | 1 | 2;
  winNote: string;
  retryHint: string;
  projectFileName: string;
  projectMime: string;
  projectDesc: string;
}

export const STAGE_CHECKPOINT_BY_TRACK: Record<string, StageCheckpointSpec> = {
  samarqand: {
    question: 'Qaysi parol va havola tekshiruvi juftligi hisobingizni eng xavfsiz saqlaydi?',
    options: [
      'Bir xil qisqa parol + nomaʼlum http:// havola',
      '4 soʻzli noyob parol frazasi + 2FA + HTTPS domenini tekshirish',
      'Tugʻilgan yil + parolni ochiq saqlash',
    ],
    correctIdx: 1,
    winNote: 'Barakalla! Uzun noyob fraza, 2FA va HTTPS domeni tekshiruvi raqamli xavfsizlik asosidir.',
    retryHint: 'Noyob uzun parol frazasi, 2FA va https:// manzilini tekshirish variantini tanlang.',
    projectFileName: 'samarqand-kompyuter-xavfsizlik.txt',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: '1-bosqich: Apparat konfiguratsiyasi va raqamli gigiyena rejasi',
  },
  buxoro: {
    question: 'Robot bir xil 5 ta oldinga yurish va chapga burilishni 4 marta takrorlashi uchun eng toza algoritm qaysi?',
    options: [
      'Bir xil 6 qatorni 4 marta koʻchirib 24 qator yozish',
      '`takrorla(4) { takrorla(5) { yur() } chap() }` ichma-ich sikli',
      'Shartsiz cheksiz `toki (rost)` sikli',
    ],
    correctIdx: 1,
    winNote: 'Ajoyib! Sikl va ichma-ich sikl algoritmni qisqa, oʻqishga oson va xatosiz qiladi.',
    retryHint: 'Takrorlanishni qisqartiradigan aniq `takrorla()` tuzilmasini tanlang.',
    projectFileName: 'buxoro-robot-algoritm.algo',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: '2-bosqich: Sikl va shartli robot marshruti algoritmi',
  },
  xiva: {
    question: 'Python da foydalanuvchidan olingan `input()` qiymatini songa aylantirish va `for` blokini ajratish qanday yoziladi?',
    options: [
      '`int(input())` va 4 boʻsh joy chekinish',
      '`str(input())` va hech qanday boʻsh joysiz',
      '`input() + 1` va `;` nuqtali vergul',
    ],
    correctIdx: 0,
    winNote: 'Toʻgʻri! `input()` matn qaytaradi, `int()` songa aylantiradi, blok esa 4 boʻsh joy bilan ajratiladi.',
    retryHint: '`input()` turini `int()` bilan oʻzgartirish va Python chekinish qoidasini eslang.',
    projectFileName: 'xiva-sonni-top.py',
    projectMime: 'text/x-python;charset=utf-8',
    projectDesc: '3-bosqich: Python da "Sonni top" muloqotli dasturi',
  },
  shahrisabz: {
    question: 'Lugʻatda yoʻq kalitni xavfsiz oʻqish va kutilgan xatodan dasturni saqlash juftligi qaysi?',
    options: [
      '`d["kalit"]` va kodsiz qoldirish',
      '`d.get("kalit", standart)` va `try / except` + `assert`',
      'Barcha elementlarni `set()` ga aylantirish',
    ],
    correctIdx: 1,
    winNote: 'Zoʻr! `.get()` `KeyError` dan saqlaydi, `try / except` va `assert` esa ishonchlilik beradi.',
    retryHint: 'Xavfsiz lugʻat oʻqish metodi va xato tutish blokini tanlang.',
    projectFileName: 'shahrisabz-oquvchi-daftari.py',
    projectMime: 'text/x-python;charset=utf-8',
    projectDesc: '4-bosqich: Lugʻat, funksiya va avtotestli oʻquvchi daftari',
  },
  termiz: {
    question: '1024 ta tartiblangan sondan eng tez qidirish va eng kam qadamli graf yoʻlini topish algoritmlari qaysi?',
    options: [
      'Chiziqli qidirish (`O(N)`) va tasodifiy yurish',
      'Ikkilik qidirish (`O(log N)`) va BFS navbat algoritmi',
      'Pufakchali saralash (`O(N²)`)',
    ],
    correctIdx: 1,
    winNote: 'Barakalla! Ikkilik qidirish 10 qadamda topadi, BFS esa eng kam bekatli yoʻlni kafolatlaydi.',
    retryHint: 'Logarifmik qidiruv va qatlamlab yuruvchi eng qisqa yoʻl algoritmini tanlang.',
    projectFileName: 'termiz-bfs-marshrut.py',
    projectMime: 'text/x-python;charset=utf-8',
    projectDesc: '5-bosqich: Ikkilik qidirish, saralash va Ipak yoʻli BFS loyihasi',
  },
  andijon: {
    question: 'Hamma uchun qulay va mobil ekranda (`320px`) sinmaydigan veb-sahifa qoidasi qaysi?',
    options: [
      'Semantik teglar (`<main>`, `<button>`) + `flex-wrap: wrap` + 4.5:1 kontrast',
      'Faqat `<div>` lar va qatʼiy `width: 1200px`',
      'Oq fonda och kulrang matn',
    ],
    correctIdx: 0,
    winNote: 'Toʻgʻri! Semantika, moslashuvchan joylashuv va kontrast professional veb asosidir.',
    retryHint: 'Klaviatura qulayligi va moslashuvchan CSS qoidalarini tanlang.',
    projectFileName: 'andijon-shaxsiy-sahifa.html',
    projectMime: 'text/html;charset=utf-8',
    projectDesc: '6-bosqich: Mustaqil oflayn semantik HTML/CSS vizitka',
  },
  namangan: {
    question: 'Yangi funksiyani `main` shoxini buzmasdan ishlab chiqib birlashtirish zanjiri qaysi?',
    options: [
      '`git switch -c feat` → `git add .` → `git commit` → `git switch main` → `git merge feat`',
      'Kodlarni `rm -rf` bilan oʻchirib boshqatdan yozish',
      'Faylni `final_oxirgi_2.zip` deb saqlash',
    ],
    correctIdx: 0,
    winNote: 'Tabriklaymiz! Bu toza va xavfsiz Git shoxlash siklidir.',
    retryHint: 'Yangi shox ochish, commit qilish va `main` ga merge tartibini tanlang.',
    projectFileName: 'namangan-git-ish-oqimi.sh',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: '7-bosqich: Terminal va Git shoxlari amaliy qoʻllanmasi',
  },
  fargona: {
    question: 'SQL da jadvalni filtrlash hamda API javobidan qiymat oʻqishdan oldin nima tekshiriladi?',
    options: [
      '`WHERE` sharti (`SELECT -> FROM -> WHERE -> ORDER BY`) va HTTP `status == 200`',
      '`SELECT *` va darhol javobni oʻqish',
      'Oʻqish uchun jadvalni oʻchirish',
    ],
    correctIdx: 0,
    winNote: 'Aniq! SQL filtri ortiqcha yukni kamaytiradi, `status == 200` esa xatolardan himoyalaydi.',
    retryHint: 'SQL buyruq tartibi va HTTP muvaffaqiyat kodini eslang.',
    projectFileName: 'fargona-sql-va-api.sql',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: '8-bosqich: SQL tahlili va JSON API namunasi',
  },
  nukus: {
    question: 'Foydalanuvchi parolini saqlash va hisoblash funksiyalarini himoyalashning eng toʻgʻri yoʻli qaysi?',
    options: [
      'Parolni xeshlash + `<`/`>` belgilarni tozalash + chekka holatlar (`[]`, `0`) uchun `assert`',
      'Parolni ochiq saqlab faqat bitta ijobiy misolda tekshirish',
      'Maxfiy kalitni HTML ichiga yozish',
    ],
    correctIdx: 0,
    winNote: 'Barakalla! Xavfsizlik va chekka holat testlari mustahkam muhandislik belgisidir.',
    retryHint: 'Xeshlash, kiritish tozalash va chekka testlarni birlashtirgan variantni tanlang.',
    projectFileName: 'nukus-xavfsizlik-testlar.py',
    projectMime: 'text/x-python;charset=utf-8',
    projectDesc: '9-bosqich: Kirishni tozalash va birlik testlari moduli',
  },
  toshkent: {
    question: 'Oflayn ishlaydigan, tez va ballarsiz taʼlim platformasining tayanch yechimlari qaysi?',
    options: [
      'Keshlash + Service Worker (PWA) + `axe-core` qulaylik + yordamsiz koʻnikma tasdigʻi',
      'Tashqi CDN skriptlari va sekundomer taymeri',
      'Faqat onlayn video va ballar jadvali',
    ],
    correctIdx: 0,
    winNote: 'Tabriklaymiz! Siz «Oʻyna va oʻrgan» arxitekturasi va 10 bosqichini muvaffaqiyatli yakunladingiz!',
    retryHint: 'Oflayn Service Worker, kesh va koʻnikma tasdigʻiga tayanadigan variantni tanlang.',
    projectFileName: 'toshkent-yakuniy-portfel.html',
    projectMime: 'text/html;charset=utf-8',
    projectDesc: '10-bosqich: Samarqanddan Toshkentgacha yakuniy IT portfel sahifasi',
  },
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildStageProjectContent(
  trackId: string,
  learnerName: string,
  summaryStats?: { masteredSkills: number; completedLessons: number; solvedGames: number }
): string {
  const safeName = (learnerName || 'Oʻquvchi').trim();
  const safeHtmlName = escapeHtml(safeName);

  switch (trackId) {
    case 'xiva':
      return `# ${safeName} — Xiva (3-bosqich): Sonni top oʻyini\nsirli = 42\nurinish = 0\ntaxmin = 42\nwhile True:\n    urinish += 1\n    if taxmin == sirli:\n        print(f"Topdingiz! Urinishlar: {urinish}")\n        break\n`;
    case 'shahrisabz':
      return `# ${safeName} — Shahrisabz (4-bosqich): Xavfsiz oʻquvchi daftari\ndef xavfsiz_son(matn):\n    try:\n        return int(matn)\n    except:\n        return 0\n\nassert xavfsiz_son("15") == 15\nassert xavfsiz_son("xato") == 0\nprint("Daftar tayyor!")\n`;
    case 'termiz':
      return `# ${safeName} — Termiz (5-bosqich): Ipak yoʻli BFS marshruti\ngraf = {"Samarqand": ["Buxoro"], "Buxoro": ["Xiva"], "Xiva": ["Termiz"], "Termiz": []}\nnavbat = [("Samarqand", 0)]\nkorilgan = ["Samarqand"]\nwhile len(navbat) > 0:\n    shahar, qadam = navbat.pop(0)\n    if shahar == "Termiz":\n        print(f"Eng qisqa qadam: {qadam}")\n        break\n    for q in graf.get(shahar, []):\n        if q not in korilgan:\n            korilgan.append(q)\n            navbat.append((q, qadam + 1))\n`;
    case 'andijon':
      return `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHtmlName} — Andijon HTML/CSS loyihasi</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #faf8f3; color: #162235; padding: 32px 16px; }
    main { max-width: 720px; margin: 0 auto; background: #fff; border: 2px solid #162235; border-radius: 16px; padding: 28px; }
    h1 { margin-top: 0; color: #1b3a9e; }
    .tag { display: inline-block; padding: 4px 10px; background: #e8f8f5; border: 1px solid #0b6e4f; border-radius: 8px; font-weight: 700; color: #0b6e4f; font-size: 13px; }
  </style>
</head>
<body>
  <main>
    <span class="tag">Andijon · 6-bosqich veb loyihasi</span>
    <h1>Salom, men ${safeHtmlName}!</h1>
    <p>Bu mening «Oʻyna va oʻrgan» platformasida yaratgan semantik, kontrastli va oflayn ishlaydigan HTML/CSS sahifam.</p>
  </main>
</body>
</html>`;
    case 'fargona':
      return `-- ${safeName} — Fargʻona (8-bosqich): SQL tahlili\nSELECT nom, aholi\nFROM shaharlar\nWHERE tuman = 'Vodiy' AND aholi > 245\nORDER BY aholi DESC;\n`;
    case 'nukus':
      return `# ${safeName} — Nukus (9-bosqich): Xavfsiz matn va avtotest\ndef toza_matn(s):\n    return s.strip().replace("<", "&lt;").replace(">", "&gt;")\n\nassert "<" not in toza_matn("<script>x</script>")\nprint("Xavfsizlik testi muvaffaqiyatli oʻtdi")\n`;
    case 'toshkent':
      return `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHtmlName} — Yakuniy IT Portfel</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #0b3566; color: #eaf2ff; padding: 32px 16px; }
    main { max-width: 780px; margin: 0 auto; background: #fffdf8; color: #162235; border: 2px solid #0b6e4f; border-radius: 18px; padding: 32px; }
    h1 { color: #0b3566; margin-top: 0; }
    .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); margin: 20px 0; }
    .stat { background: #f2ede2; border-radius: 12px; padding: 14px; border: 1px solid #cfc4b0; }
    .val { font-size: 26px; font-weight: 800; color: #0b6e4f; }
  </style>
</head>
<body>
  <main>
    <p style="font-weight:800;color:#0b6e4f;margin-bottom:6px;">Samarqand → Toshkent · Yakuniy portfel</p>
    <h1>${safeHtmlName} — IT Ustaxonasi Portfeli</h1>
    <p>Ushbu oflayn portfel ballarsiz, haqiqiy koʻnikma tasdigʻi asosida bajarilgan 10 ta Ipak yoʻli bosqichi yutuqlarini jamlaydi.</p>
    <div class="grid">
      <div class="stat"><div>Tugatilgan darslar</div><div class="val">${summaryStats?.completedLessons ?? 0}</div></div>
      <div class="stat"><div>Oʻzlashtirilgan koʻnikmalar</div><div class="val">${summaryStats?.masteredSkills ?? 0}</div></div>
      <div class="stat"><div>Yechilgan oʻyin topshiriqlari</div><div class="val">${summaryStats?.solvedGames ?? 0}</div></div>
    </div>
  </main>
</body>
</html>`;
    default:
      return `${safeName} — ${trackId.toUpperCase()} bosqichi loyihasi\nHolat: Bajarildi\nVazifa: ${STAGE_CHECKPOINT_BY_TRACK[trackId]?.projectDesc ?? 'Amaliy loyiha'}\n`;
  }
}

export function triggerArtifactDownload(filename: string, content: string, mime: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
