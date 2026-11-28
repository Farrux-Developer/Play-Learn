import { getDailySeed } from '../rng';
import { generateSeededBugLevel, type BugLevel } from './engine';

export const HANDCRAFTED_BUG_LEVELS: BugLevel[] = [
  {
    id: '1', order: 1, title: 'Notoʻgʻri amal (+ oʻrniga -)', tier: 'oson',
    buggyCode: 'jami = a - b\nchopEt(jami)',
    patchOptions: [
      { id: 'p1', label: 'jami = a + b', patchedCode: 'jami = a + b\nchopEt(jami)' },
      { id: 'p2', label: 'jami = a * b', patchedCode: 'jami = a * b\nchopEt(jami)' },
      { id: 'p3', label: 'chopEt(a)', patchedCode: 'jami = a - b\nchopEt(a)' },
    ],
    tests: [
      { label: 'a=4, b=6 -> 10', inputs: { a: 4, b: 6 }, expectedOutput: ['10'] },
      { label: 'a=10, b=3 -> 13', inputs: { a: 10, b: 3 }, expectedOutput: ['13'] },
    ],
    parAttempts: 1,
    hints: ['Testlar ikki son yigʻindisini kutmoqda.', 'Minus oʻrniga plyus qoʻying.', 'jami = a + b.'],
    referencePatchId: 'p1',
  },
  {
    id: '2', order: 2, title: 'Birga kam xato (Off-by-one)', tier: 'oson',
    buggyCode: 'agar (yosh > 12) {\n  chopEt("Ha")\n} aks holda {\n  chopEt("Yoʻq")\n}',
    patchOptions: [
      { id: 'p1', label: 'agar (yosh >= 12)', patchedCode: 'agar (yosh >= 12) {\n  chopEt("Ha")\n} aks holda {\n  chopEt("Yoʻq")\n}' },
      { id: 'p2', label: 'agar (yosh < 12)', patchedCode: 'agar (yosh < 12) {\n  chopEt("Ha")\n} aks holda {\n  chopEt("Yoʻq")\n}' },
    ],
    tests: [
      { label: 'yosh=12 -> Ha', inputs: { yosh: 12 }, expectedOutput: ['Ha'] },
      { label: 'yosh=10 -> Yoʻq', inputs: { yosh: 10 }, expectedOutput: ['Yoʻq'] },
    ],
    parAttempts: 1,
    hints: ['12 yosh ham kiritilishi kerak.', '> oʻrniga >= ishlatiladi.', 'agar (yosh >= 12).'],
    referencePatchId: 'p1',
  },
  {
    id: '3', order: 3, title: 'Boshlangʻich qiymat xatosi', tier: 'oson',
    buggyCode: 'kopaytma = 0\ntakrorla(3) {\n  kopaytma = kopaytma * 2\n}\nchopEt(kopaytma)',
    patchOptions: [
      { id: 'p1', label: 'kopaytma = 1', patchedCode: 'kopaytma = 1\ntakrorla(3) {\n  kopaytma = kopaytma * 2\n}\nchopEt(kopaytma)' },
      { id: 'p2', label: 'takrorla(4)', patchedCode: 'kopaytma = 0\ntakrorla(4) {\n  kopaytma = kopaytma * 2\n}\nchopEt(kopaytma)' },
    ],
    tests: [{ label: '2^3 -> 8', inputs: {}, expectedOutput: ['8'] }],
    parAttempts: 1,
    hints: ['0 ga har qanday sonni koʻpaytirsak 0 chiqaveradi.', 'Koʻpaytma 1 dan boshlanishi lozim.', 'kopaytma = 1.'],
    referencePatchId: 'p1',
  },
  {
    id: '4', order: 4, title: 'Teskari shart', tier: 'oson',
    buggyCode: 'agar (harorat < 0) {\n  chopEt("Issiq")\n} aks holda {\n  chopEt("Muz")\n}',
    patchOptions: [
      { id: 'p1', label: 'agar (harorat > 0)', patchedCode: 'agar (harorat > 0) {\n  chopEt("Issiq")\n} aks holda {\n  chopEt("Muz")\n}' },
      { id: 'p2', label: 'harorat == 0', patchedCode: 'agar (harorat == 0) {\n  chopEt("Issiq")\n} aks holda {\n  chopEt("Muz")\n}' },
    ],
    tests: [
      { label: 'harorat=25 -> Issiq', inputs: { harorat: 25 }, expectedOutput: ['Issiq'] },
      { label: 'harorat=-5 -> Muz', inputs: { harorat: -5 }, expectedOutput: ['Muz'] },
    ],
    parAttempts: 1,
    hints: ['Musbat haroratda "Issiq" chiqishi kerak.', '< belgisi teskari yozilgan.', 'agar (harorat > 0).'],
    referencePatchId: 'p1',
  },
  {
    id: '5', order: 5, title: 'Sikl soni yetmayapti', tier: 'orta',
    buggyCode: 's = 0\ntakrorla(3) {\n  s = s + 5\n}\nchopEt(s)',
    patchOptions: [
      { id: 'p1', label: 'takrorla(4)', patchedCode: 's = 0\ntakrorla(4) {\n  s = s + 5\n}\nchopEt(s)' },
      { id: 'p2', label: 's = 5', patchedCode: 's = 5\ntakrorla(3) {\n  s = s + 5\n}\nchopEt(s)' },
    ],
    tests: [{ label: '4 * 5 -> 20', inputs: {}, expectedOutput: ['20'] }],
    parAttempts: 1,
    hints: ['20 olish uchun 5 ni 4 marta qoʻshish kerak.', 'takrorla(3) oʻrniga takrorla(4).', 'takrorla(4).'],
    referencePatchId: 'p1',
  },
  {
    id: '6', order: 6, title: 'Qavs ustuvorligi', tier: 'orta',
    buggyCode: 'ortacha = a + b / 2\nchopEt(ortacha)',
    patchOptions: [
      { id: 'p1', label: 'ortacha = (a + b) / 2', patchedCode: 'ortacha = (a + b) / 2\nchopEt(ortacha)' },
      { id: 'p2', label: 'ortacha = a + b * 2', patchedCode: 'ortacha = a + b * 2\nchopEt(ortacha)' },
    ],
    tests: [
      { label: 'a=10, b=20 -> 15', inputs: { a: 10, b: 20 }, expectedOutput: ['15'] },
      { label: 'a=4, b=8 -> 6', inputs: { a: 4, b: 8 }, expectedOutput: ['6'] },
    ],
    parAttempts: 1,
    hints: ['Boʻlish qoʻshishdan oldin bajariladi!', 'Avval yigʻindini olish uchun qavs qoʻying.', 'ortacha = (a + b) / 2.'],
    referencePatchId: 'p1',
  },
  {
    id: '7', order: 7, title: 'VA oʻrniga YOKI', tier: 'orta',
    buggyCode: 'agar (chipta == 1 yoki yosh >= 10) {\n  chopEt("Kir")\n} aks holda {\n  chopEt("Kut")\n}',
    patchOptions: [
      { id: 'p1', label: 'agar (chipta == 1 va yosh >= 10)', patchedCode: 'agar (chipta == 1 va yosh >= 10) {\n  chopEt("Kir")\n} aks holda {\n  chopEt("Kut")\n}' },
      { id: 'p2', label: 'agar (chipta == 0)', patchedCode: 'agar (chipta == 0) {\n  chopEt("Kir")\n} aks holda {\n  chopEt("Kut")\n}' },
    ],
    tests: [
      { label: 'chipta=0, yosh=15 -> Kut', inputs: { chipta: 0, yosh: 15 }, expectedOutput: ['Kut'] },
      { label: 'chipta=1, yosh=12 -> Kir', inputs: { chipta: 1, yosh: 12 }, expectedOutput: ['Kir'] },
    ],
    parAttempts: 1,
    hints: ['Ikkala shart ham bir vaqtda rost boʻlishi kerak.', 'yoki oʻrniga va operatorini qoʻying.', 'va operatori.'],
    referencePatchId: 'p1',
  },
  {
    id: '8', order: 8, title: 'Cheksiz sikl tuzogʻi', tier: 'orta',
    buggyCode: 'n = 3\ntoki (n > 0) {\n  chopEt(n)\n  n = n + 1\n}',
    patchOptions: [
      { id: 'p1', label: 'n = n - 1', patchedCode: 'n = 3\ntoki (n > 0) {\n  chopEt(n)\n  n = n - 1\n}' },
      { id: 'p2', label: 'n = 0', patchedCode: 'n = 3\ntoki (n > 0) {\n  chopEt(n)\n  n = 0\n}' },
    ],
    tests: [{ label: '3, 2, 1', inputs: {}, expectedOutput: ['3', '2', '1'] }],
    parAttempts: 1,
    hints: ['n oshib borsa n > 0 hech qachon tugamaydi.', 'Har qadamda n ni 1 ga kamaytiring.', 'n = n - 1.'],
    referencePatchId: 'p1',
  },
  {
    id: '9', order: 9, title: 'Roʻyxat chegarasi', tier: 'qiyin',
    buggyCode: 'sonlar = [10, 20, 30]\nchopEt(sonlar[3])',
    patchOptions: [
      { id: 'p1', label: 'chopEt(sonlar[2])', patchedCode: 'sonlar = [10, 20, 30]\nchopEt(sonlar[2])' },
      { id: 'p2', label: 'chopEt(sonlar[1])', patchedCode: 'sonlar = [10, 20, 30]\nchopEt(sonlar[1])' },
    ],
    tests: [{ label: 'oxirgi element -> 30', inputs: {}, expectedOutput: ['30'] }],
    parAttempts: 1,
    hints: ['Indeks 0 dan boshlanadi: 0, 1, 2.', '30 ning indeksi — 2.', 'chopEt(sonlar[2]).'],
    referencePatchId: 'p1',
  },
  {
    id: '10', order: 10, title: 'Chegirma yoʻqolgan qator', tier: 'qiyin',
    buggyCode: 'agar (summa >= 100) {\n  summa = summa + 10\n}\nchopEt(summa)',
    patchOptions: [
      { id: 'p1', label: 'summa = summa - 10', patchedCode: 'agar (summa >= 100) {\n  summa = summa - 10\n}\nchopEt(summa)' },
      { id: 'p2', label: 'summa = summa * 10', patchedCode: 'agar (summa >= 100) {\n  summa = summa * 10\n}\nchopEt(summa)' },
    ],
    tests: [
      { label: 'summa=120 -> 110', inputs: { summa: 120 }, expectedOutput: ['110'] },
      { label: 'summa=50 -> 50', inputs: { summa: 50 }, expectedOutput: ['50'] },
    ],
    parAttempts: 1,
    hints: ['Chegirma narxni kamaytirishi kerak, oshirishi emas.', 'summa - 10 yozing.', 'summa = summa - 10.'],
    referencePatchId: 'p1',
  },
  {
    id: '11', order: 11, title: 'Kvadrat hisoblash', tier: 'qiyin',
    buggyCode: 'kv = x + x\nchopEt(kv)',
    patchOptions: [
      { id: 'p1', label: 'kv = x * x', patchedCode: 'kv = x * x\nchopEt(kv)' },
      { id: 'p2', label: 'kv = x * 2', patchedCode: 'kv = x * 2\nchopEt(kv)' },
    ],
    tests: [
      { label: 'x=6 -> 36', inputs: { x: 6 }, expectedOutput: ['36'] },
      { label: 'x=5 -> 25', inputs: { x: 5 }, expectedOutput: ['25'] },
    ],
    parAttempts: 1,
    hints: ['Kvadrat — sonni oʻziga koʻpaytirish.', 'x + x oʻrniga x * x.', 'kv = x * x.'],
    referencePatchId: 'p1',
  },
  {
    id: '12', order: 12, title: 'Juft son tekshiruvi', tier: 'qiyin',
    buggyCode: 'agar (n % 2 == 1) {\n  chopEt("Juft")\n} aks holda {\n  chopEt("Toq")\n}',
    patchOptions: [
      { id: 'p1', label: 'agar (n % 2 == 0)', patchedCode: 'agar (n % 2 == 0) {\n  chopEt("Juft")\n} aks holda {\n  chopEt("Toq")\n}' },
      { id: 'p2', label: 'agar (n / 2 == 0)', patchedCode: 'agar (n / 2 == 0) {\n  chopEt("Juft")\n} aks holda {\n  chopEt("Toq")\n}' },
    ],
    tests: [
      { label: 'n=8 -> Juft', inputs: { n: 8 }, expectedOutput: ['Juft'] },
      { label: 'n=7 -> Toq', inputs: { n: 7 }, expectedOutput: ['Toq'] },
    ],
    parAttempts: 1,
    hints: ['Juft son 2 ga boʻlinganda qoldiq 0 boʻladi.', 'n % 2 == 0 shartini tanlang.', 'agar (n % 2 == 0).'],
    referencePatchId: 'p1',
  },
];

export function getBugLevels(isoDate: string): BugLevel[] {
  return [
    ...HANDCRAFTED_BUG_LEVELS,
    generateSeededBugLevel('bug-proc-13', 13),
    generateSeededBugLevel('bug-proc-14', 14),
    generateSeededBugLevel(`${getDailySeed(isoDate)}-bug`, 15),
  ];
}
