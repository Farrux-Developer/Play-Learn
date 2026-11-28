export interface StationBossSpec {
  question: string;
  options: [string, string, string];
  correctIdx: 0 | 1 | 2;
  winNote: string;
  retryHint: string;
  projectFileName: string;
  projectMime: string;
  projectDesc: string;
}

export const STATION_BOSS_BY_TRACK: Record<string, StationBossSpec> = {
  samarqand: {
    question: 'S2 DDR5 ona plataga qaysi xotira va minimal 400W talabiga mos quvvat bloki tushadi?',
    options: [
      '16 GB DDR4 + 300W PSU',
      '16 GB DDR5 + 500W PSU',
      '1000 GB HDD + 200W PSU',
    ],
    correctIdx: 1,
    winNote: 'Barakalla! DDR5 plataga DDR5 xotira va yetarli vatt zaxirasi tanlandi.',
    retryHint: 'Ona plata turi (DDR5) va talab qilingan quvvat zaxirasini qayta solishtiring.',
    projectFileName: 'kompyuter-konfiguratsiyasi.txt',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'Samarqand apparat muhandisi spetsifikatsiyasi',
  },
  buxoro: {
    question: '/uy/loyihalar/kod papkasidan /uy/rasmlar papkasiga eng toʻgʻri nisbiy yoʻl qaysi?',
    options: ['../rasmlar', '../../rasmlar', '/uy/rasmlar'],
    correctIdx: 1,
    winNote: 'Ajoyib! Avval /uy/loyihalar ga (..), keyin /uy ga (..) chiqiladi va rasmlar ga kiriladi.',
    retryHint: 'kod → loyihalar → uy uchun nechta ".." kerakligini sanang.',
    projectFileName: 'loyiha-papkalar-tuzilmasi.txt',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'Tartibli katalog daraxti andozasi',
  },
  xiva: {
    question: 'Brauzer manzilni ochganda sayt nomini IP-manzilga aylantiruvchi birinchi xizmat nima?',
    options: ['DNS serveri', 'HTML teglari', 'SSD disk'],
    correctIdx: 0,
    winNote: 'Toʻgʻri! Avval DNS IP ni topadi, soʻng paketlar marshrutizatorlardan oʻtadi.',
    retryHint: 'Tarmoqning "telefon kitobi" qaysi tizim edi?',
    projectFileName: 'tarmoq-xaritasi.txt',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'DNS → Marshrut → HTTPS aloqa sxemasi',
  },
  nukus: {
    question: 'Qaysi parol va himoya juftligi hisobingizni eng ishonchli saqlaydi?',
    options: [
      '"Admin123!" bir nechta saytda',
      'Noyob 4 soʻzli parol frazasi + 2FA ilovasi',
      'Tugʻilgan yil + ochiq Wi-Fi',
    ],
    correctIdx: 1,
    winNote: 'Toʻgʻri! Uzun noyob fraza va ikkinchi bosqichli tasdiq himoyani mustahkamlaydi.',
    retryHint: 'Uzunlik, noyoblik va 2FA birikmasini tanlang.',
    projectFileName: 'xavfsizlik-royxati.txt',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'Shaxsiy raqamli gigiyena tekshiruv roʻyxati',
  },
  navoiy: {
    question: '00010101 ikkilik soni oʻnlikda nechiga teng va 6 ta qora katak RLE da qanday yoziladi?',
    options: ['21 va 6B', '15 va B6', '101 va 6O'],
    correctIdx: 0,
    winNote: 'Aniq! 16 + 4 + 1 = 21 va 6 ta B pikseli = 6B.',
    retryHint: 'Bit qiymatlari: 16 + 4 + 1 yigʻindisini hisoblang.',
    projectFileName: 'piksel-gerb.svg',
    projectMime: 'image/svg+xml;charset=utf-8',
    projectDesc: 'Navoiy 8x8 geometrik SVG gerbi',
  },
  qarshi: {
    question: '1024 ta tartiblangan son ichidan ikkilik qidirish eng koʻpi bilan nechta tekshiruv qiladi?',
    options: ['512 ta', '10 ta', '100 ta'],
    correctIdx: 1,
    winNote: 'Barakalla! Har qadamda oraliq yarmiga qisqaradi (2¹⁰ = 1024).',
    retryHint: '2 ni nechanchi darajaga koʻtarsak 1024 chiqadi?',
    projectFileName: 'narxlar-saralovchi.algo',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'Bozor narxlarini taqqoslash Algo dasturi',
  },
  termiz: {
    question: 'Takrorlanuvchi 12 qadamli harakatni qisqa va toza yozish uchun qaysi tuzilma kerak?',
    options: ['12 marta bir xil satr yozish', 'takrorla(12) { ... } sikli', 'Monitorni oʻchirish'],
    correctIdx: 1,
    winNote: 'Zoʻr! Sikl kodni ixcham va oʻqishga qulay qiladi.',
    retryHint: 'Takrorlanishni qisqartiruvchi blok nomini toping.',
    projectFileName: 'ombor-roboti.algo',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'Termiz ombor roboti uchun avtomatik Algo dastur',
  },
  jizzax: {
    question: '5 ta elementli massivning oxirgi elementi indeksi necha va qaysi test turi muhim?',
    options: [
      'Indeks 5; faqat bitta test yetadi',
      'Indeks 4; oddiy + chegara holatlar testlari',
      'Indeks 1; testsiz ham boʻladi',
    ],
    correctIdx: 1,
    winNote: 'Toʻgʻri! 0-indekslashda oxirgi element uzunlik-1 boʻladi va chegara testlari xatoni tutadi.',
    retryHint: 'Indeks 0 dan boshlanadi: 0, 1, 2, 3, ...',
    projectFileName: 'mini-viktorina.algo',
    projectMime: 'text/plain;charset=utf-8',
    projectDesc: 'Jizzax funksiyalar va testlar namunasi',
  },
  guliston: {
    question: 'Foydalanuvchi yozgan HTML ni asosiy saytdan xavfsiz ajratib koʻrsatish qoidasi qaysi?',
    options: [
      'Boʻsh <iframe sandbox=""> atributi va <script> ni tozalash',
      'eval() bilan ishga tushirish',
      'Parollarni HTML ga yozish',
    ],
    correctIdx: 0,
    winNote: 'Toʻgʻri! Sandbox izolyatsiyasi xavfsiz veb-muhitning asosiy talabidir.',
    retryHint: 'Skriptlarni bloklovchi maxsus iframe atributini tanlang.',
    projectFileName: 'shaxsiy-sahifa.html',
    projectMime: 'text/html;charset=utf-8',
    projectDesc: 'Mustaqil oflayn ishlaydigan shaxsiy .html sahifa',
  },
  andijon: {
    question: '98 va 100 sonlari orasidagi farqni halol koʻrsatish uchun ustunli diagramma oʻqi nechidan boshlanadi?',
    options: ['95 dan', '0 dan', '50 dan'],
    correctIdx: 1,
    winNote: 'Toʻgʻri! 0 dan boshlangan oʻq nisbatni aldamaydi.',
    retryHint: 'Nol nuqtasi buzilmagan shkala asosidir.',
    projectFileName: 'hisobot-andijon.csv',
    projectMime: 'text/csv;charset=utf-8',
    projectDesc: 'Andijon savdo va bekatlar maʼlumotlar jadvali',
  },
  fargona: {
    question: 'k-NN modeli bir tomonlama xato (bias) qilmasligi uchun oʻquv toʻplamida nima zarur?',
    options: [
      'Har bir sinfdan muvozanatli namunalar va alohida Test toʻplami',
      'Faqat bitta sinfdan 50 ta nuqta',
      'Tekshirmasdan eʼlon qilish',
    ],
    correctIdx: 0,
    winNote: 'Barakalla! Muvozanatli namuna va mustaqil test adolatli model yaratadi.',
    retryHint: 'Ikkala sinfning teng ishtiroki haqida oʻylang.',
    projectFileName: 'ai-namunalar.json',
    projectMime: 'application/json;charset=utf-8',
    projectDesc: 'Muvozanatli 2-sinfli k-NN oʻquv toʻplami',
  },
  toshkent: {
    question: 'Yangi funksiyani main shoxini buzmasdan ishlab chiqib qoʻshish ketma-ketligi qaysi?',
    options: [
      'git checkout -b feat → commit → test → checkout main → git merge feat',
      'Hamma kodni rm bilan oʻchirish',
      'Faqat fayl nomini "final2" qilish',
    ],
    correctIdx: 0,
    winNote: 'Tabriklaymiz! Bu haqiqiy dasturchilarning toza Git reliz siklidir.',
    retryHint: 'Shox ochish, saqlash, asosiy shoxga qaytish va birlashtirish tartibini tanlang.',
    projectFileName: 'yakuniy-loyiha.html',
    projectMime: 'text/html;charset=utf-8',
    projectDesc: 'Oʻyna va oʻrgan — Toshkent bitiruvchi yakuniy portfel sahifasi',
  },
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildStationProjectContent(
  trackId: string,
  learnerName: string,
  summaryStats?: { xp: number; badgesCount: number; starsCount: number; completedLessons: number }
): string {
  const safeName = (learnerName || 'Oʻquvchi').trim();
  const safeHtmlName = escapeHtml(safeName);

  switch (trackId) {
    case 'guliston':
      return `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHtmlName} — Shaxsiy sahifa</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #faf8f3; color: #162235; padding: 32px 16px; }
    main { max-width: 720px; margin: 0 auto; background: #fff; border: 2px solid #162235; border-radius: 16px; padding: 28px; box-shadow: 0 4px 0 #d5cbb8; }
    h1 { margin-top: 0; color: #0b3566; }
    .tag { display: inline-block; padding: 4px 10px; background: #e8f8f5; border: 1px solid #0b6e4f; border-radius: 8px; font-weight: 700; color: #0b6e4f; font-size: 13px; }
    ul { line-height: 1.7; }
  </style>
</head>
<body>
  <main>
    <span class="tag">Guliston · 9-bekat loyihasi</span>
    <h1>Salom, men ${safeHtmlName}!</h1>
    <p>Bu mening «Oʻyna va oʻrgan» akademiyasining Guliston bekatida yaratgan birinchi mustaqil oflayn HTML/CSS sahifam.</p>
    <h2>Mening maqsadlarim</h2>
    <ul>
      <li>Semantik HTML teglar va toza CSS yozish</li>
      <li>Algoritm, SQL va Git boʻyicha amaliy loyihalar yaratish</li>
      <li>Raqamli xavfsizlik qoidalariga amal qilish</li>
    </ul>
  </main>
</body>
</html>`;

    case 'toshkent':
      return `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHtmlName} — Oʻyna va oʻrgan yakuniy loyihasi</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; background: #0b3566; color: #eaf2ff; padding: 32px 16px; }
    main { max-width: 780px; margin: 0 auto; background: #fffdf8; color: #162235; border: 2px solid #e06a2b; border-radius: 18px; padding: 32px; }
    h1 { color: #0b3566; margin-top: 0; }
    .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); margin: 20px 0; }
    .stat { background: #f2ede2; border-radius: 12px; padding: 14px; border: 1px solid #cfc4b0; }
    .val { font-size: 26px; font-weight: 800; color: #0b6e4f; }
  </style>
</head>
<body>
  <main>
    <p style="font-weight:800;color:#e06a2b;margin-bottom:6px;">Samarqand → Toshkent · Yakuniy reliz</p>
    <h1>${safeHtmlName} — IT Akademiya Portfeli</h1>
    <p>Ushbu yakuniy portfel 12 ta Ipak yoʻli bekati (apparat, fayllar, tarmoq, xavfsizlik, ikkilik sanoq, algoritmlar, dasturlash, veb, SQL, AI, Terminal va Git) boʻyicha toʻplangan amaliy yutuqlarni jamlaydi.</p>
    <div class="grid">
      <div class="stat"><div>Jami XP</div><div class="val">${summaryStats?.xp ?? 0}</div></div>
      <div class="stat"><div>Tugatilgan darslar</div><div class="val">${summaryStats?.completedLessons ?? 0}</div></div>
      <div class="stat"><div>Oʻyin yulduzlari</div><div class="val">${summaryStats?.starsCount ?? 0}</div></div>
      <div class="stat"><div>Nishonlar</div><div class="val">${summaryStats?.badgesCount ?? 0}</div></div>
    </div>
  </main>
</body>
</html>`;

    case 'navoiy':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="240" height="240">
  <rect width="80" height="80" fill="#0B3566"/>
  <rect x="30" y="10" width="20" height="10" fill="#19B7A6"/>
  <rect x="20" y="20" width="10" height="10" fill="#F5A800"/>
  <rect x="50" y="20" width="10" height="10" fill="#F5A800"/>
  <rect x="10" y="30" width="10" height="20" fill="#19B7A6"/>
  <rect x="60" y="30" width="10" height="20" fill="#19B7A6"/>
  <rect x="30" y="30" width="20" height="20" fill="#E06A2B"/>
  <rect x="20" y="50" width="10" height="10" fill="#F5A800"/>
  <rect x="50" y="50" width="10" height="10" fill="#F5A800"/>
  <rect x="30" y="60" width="20" height="10" fill="#19B7A6"/>
</svg>`;

    case 'andijon':
      return `Shahar,BekatTartibi,OyinlarSoni,Mavzu\nSamarqand,1,1,Apparat\nBuxoro,2,1,Fayllar\nXiva,3,1,Internet\nNukus,4,2,Xavfsizlik\nNavoiy,5,3,Ikkilik\nQarshi,6,3,Algoritm\nTermiz,7,3,Dasturlash I\nJizzax,8,2,Dasturlash II\nGuliston,9,1,Veb-sahifa\nAndijon,10,1,SQL va Malumot\nFargona,11,2,Suniy intellekt\nToshkent,12,3,Terminal va Git\n`;

    case 'fargona':
      return JSON.stringify(
        {
          muallif: safeName,
          model: 'k-NN (k=3)',
          xususiyatlar: ['ogirlik', 'shirinlik'],
          namunalar: [
            { x: 20, y: 25, sinf: 'A' },
            { x: 30, y: 35, sinf: 'A' },
            { x: 25, y: 20, sinf: 'A' },
            { x: 75, y: 78, sinf: 'B' },
            { x: 82, y: 70, sinf: 'B' },
            { x: 70, y: 85, sinf: 'B' },
          ],
        },
        null,
        2
      );

    case 'qarshi':
    case 'termiz':
    case 'jizzax':
      return `# ${safeName} — ${trackId.toUpperCase()} Algo loyihasi\nnarxlar = [18, 9, 25, 12]\njami = 0\nuchun i = 0 dan 3 gacha {\n  jami = jami + narxlar[i]\n}\nchopEt(jami)\n`;

    default:
      return `${safeName} — ${trackId.toUpperCase()} bekati loyihasi\nHolat: Bajarildi\nVazifa: ${STATION_BOSS_BY_TRACK[trackId]?.projectDesc ?? 'Bekat loyihasi'}\n`;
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
