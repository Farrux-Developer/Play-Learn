import { getIsoDate } from '@/engine/store';
import { getDailySeed } from '../rng';
import { generateSeededConveyorLevel, type ConveyorLevel } from './engine';

export const HANDCRAFTED_CONVEYOR_LEVELS: ConveyorLevel[] = [
  {
    id: '1',
    order: 1,
    title: 'Barcha qutini A qatoriga',
    tier: 'oson',
    prompt: 'Sikl barcha 4 ta qutini toʻgʻri A qatoriga yuborsin.',
    parcels: [
      { id: '1', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '2', yuk: 5, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '3', yuk: 2, tur: 'meva', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 4, tur: 'kitob', butun: true, expectedBin: 'A' },
    ],
    presetTemplates: [
      { label: 'Hammasini A ga', code: 'yubor("A")' },
      { label: 'Hammasini B ga', code: 'yubor("B")' },
    ],
    parLines: 1,
    hints: ['Har bir quti uchun bitta buyruq yetarli.', 'yubor("A") funksiyasini chaqiring.', 'yubor("A")'],
    referenceCode: 'yubor("A")',
  },
  {
    id: '2',
    order: 2,
    title: 'Ogʻir va yengil',
    tier: 'oson',
    prompt: 'Ogʻirligi 5 kg va undan katta (yuk >= 5) qutilarni "A" ga, qolganini "B" ga yuboring.',
    parcels: [
      { id: '1', yuk: 2, tur: 'meva', butun: true, expectedBin: 'B' },
      { id: '2', yuk: 5, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '3', yuk: 8, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 4, tur: 'meva', butun: true, expectedBin: 'B' },
    ],
    presetTemplates: [
      {
        label: 'Shartli ajratish (yuk >= 5)',
        code: 'agar (yuk >= 5) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}',
      },
      {
        label: 'Xato chegara (yuk > 5)',
        code: 'agar (yuk > 5) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}',
      },
    ],
    parLines: 4,
    hints: [
      '5 kg ham "A" qatoriga kirishi uchun >= ishlating.',
      'agar (yuk >= 5) { yubor("A") } aks holda { yubor("B") }.',
      'agar (yuk >= 5) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}',
    ],
    referenceCode: 'agar (yuk >= 5) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}',
  },
  {
    id: '3',
    order: 3,
    title: 'Buzuq qutini ajratish',
    tier: 'oson',
    prompt: 'Butun qutilarni (butun) "A" ga, shikastlanganlarni "Rad" qatoriga yuboring.',
    parcels: [
      { id: '1', yuk: 4, tur: 'shisha', butun: true, expectedBin: 'A' },
      { id: '2', yuk: 3, tur: 'shisha', butun: false, expectedBin: 'Rad' },
      { id: '3', yuk: 6, tur: 'meva', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 2, tur: 'kitob', butun: false, expectedBin: 'Rad' },
    ],
    presetTemplates: [
      {
        label: 'Butunligini tekshirish',
        code: 'agar (butun) {\n  yubor("A")\n} aks holda {\n  yubor("Rad")\n}',
      },
    ],
    parLines: 4,
    hints: ['butun oʻzgaruvchisi rost yoki yolgʻon qiymat saqlaydi.', 'aks holda blokiga yubor("Rad") qoʻying.', 'agar (butun) { yubor("A") } aks holda { yubor("Rad") }'],
    referenceCode: 'agar (butun) {\n  yubor("A")\n} aks holda {\n  yubor("Rad")\n}',
  },
  {
    id: '4',
    order: 4,
    title: 'Mevalarni B ga',
    tier: 'oson',
    prompt: 'Turi "meva" boʻlgan qutilarni (tur == "meva") "B" ga, boshqalarini "A" ga yuboring.',
    parcels: [
      { id: '1', yuk: 3, tur: 'meva', butun: true, expectedBin: 'B' },
      { id: '2', yuk: 4, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '3', yuk: 2, tur: 'meva', butun: true, expectedBin: 'B' },
      { id: '4', yuk: 5, tur: 'shisha', butun: true, expectedBin: 'A' },
    ],
    presetTemplates: [
      {
        label: 'Tur boʻyicha filtr',
        code: 'agar (tur == "meva") {\n  yubor("B")\n} aks holda {\n  yubor("A")\n}',
      },
    ],
    parLines: 4,
    hints: ['Matnni solishtirish uchun == "meva" yozing.', 'Meva -> "B", aks holda -> "A".', 'agar (tur == "meva") { yubor("B") } aks holda { yubor("A") }'],
    referenceCode: 'agar (tur == "meva") {\n  yubor("B")\n} aks holda {\n  yubor("A")\n}',
  },
  {
    id: '5',
    order: 5,
    title: 'Shisha ehtiyotkorligi',
    tier: 'orta',
    prompt: 'Shisha quti buzuq boʻlsa "Rad", butun shisha "B", boshqa barcha quti "A" ga tushsin.',
    parcels: [
      { id: '1', yuk: 2, tur: 'shisha', butun: false, expectedBin: 'Rad' },
      { id: '2', yuk: 3, tur: 'shisha', butun: true, expectedBin: 'B' },
      { id: '3', yuk: 5, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 4, tur: 'meva', butun: true, expectedBin: 'A' },
    ],
    presetTemplates: [
      {
        label: 'Ikki bosqichli shart',
        code: 'agar (emas(butun)) {\n  yubor("Rad")\n} aks holda {\n  agar (tur == "shisha") {\n    yubor("B")\n  } aks holda {\n    yubor("A")\n  }\n}',
      },
    ],
    parLines: 7,
    hints: ['Avval butun emasligini tekshirib "Rad" ga yuboring.', 'Ichki shartda tur == "shisha" ni tekshiring.', 'Tashqi agar (emas(butun)) -> Rad, ichida tur == "shisha" -> B.'],
    referenceCode: 'agar (emas(butun)) {\n  yubor("Rad")\n} aks holda {\n  agar (tur == "shisha") {\n    yubor("B")\n  } aks holda {\n    yubor("A")\n  }\n}',
  },
  {
    id: '6',
    order: 6,
    title: 'Juft va toq partiya',
    tier: 'orta',
    prompt: 'Navbat raqami juft (indeks % 2 == 0) qutilarni "B" ga, toqlarni "A" ga ajrating.',
    parcels: [
      { id: '1', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '2', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'B' },
      { id: '3', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'B' },
    ],
    presetTemplates: [
      {
        label: 'Qoldiq amali (%)',
        code: 'agar (indeks % 2 == 0) {\n  yubor("B")\n} aks holda {\n  yubor("A")\n}',
      },
    ],
    parLines: 4,
    hints: ['2 ga boʻlganda qoldiq 0 boʻlsa son juftdir.', 'indeks % 2 == 0 shartini yozing.', 'agar (indeks % 2 == 0) { yubor("B") } aks holda { yubor("A") }'],
    referenceCode: 'agar (indeks % 2 == 0) {\n  yubor("B")\n} aks holda {\n  yubor("A")\n}',
  },
  {
    id: '7',
    order: 7,
    title: 'Ikki shart: VA operatori',
    tier: 'orta',
    prompt: 'Faqat butun VA ogʻirligi 6 kg dan katta yoki teng (yuk >= 6) qutilar "A" ga, qolgani "Rad" ga.',
    parcels: [
      { id: '1', yuk: 7, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '2', yuk: 7, tur: 'kitob', butun: false, expectedBin: 'Rad' },
      { id: '3', yuk: 4, tur: 'meva', butun: true, expectedBin: 'Rad' },
      { id: '4', yuk: 6, tur: 'shisha', butun: true, expectedBin: 'A' },
    ],
    presetTemplates: [
      {
        label: 'VA (butun va yuk >= 6)',
        code: 'agar (butun va yuk >= 6) {\n  yubor("A")\n} aks holda {\n  yubor("Rad")\n}',
      },
    ],
    parLines: 4,
    hints: ['Ikkala shartni va bilan bogʻlang.', 'butun va yuk >= 6.', 'agar (butun va yuk >= 6) { yubor("A") } aks holda { yubor("Rad") }'],
    referenceCode: 'agar (butun va yuk >= 6) {\n  yubor("A")\n} aks holda {\n  yubor("Rad")\n}',
  },
  {
    id: '8',
    order: 8,
    title: 'Oraliq nazorati',
    tier: 'orta',
    prompt: 'Ogʻirligi 3 dan 7 kg gacha (yuk >= 3 va yuk <= 7) qutilar "A" ga, qolgani "B" ga.',
    parcels: [
      { id: '1', yuk: 2, tur: 'meva', butun: true, expectedBin: 'B' },
      { id: '2', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '3', yuk: 7, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 9, tur: 'shisha', butun: true, expectedBin: 'B' },
    ],
    presetTemplates: [
      {
        label: 'Oraliq [3..7]',
        code: 'agar (yuk >= 3 va yuk <= 7) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}',
      },
    ],
    parLines: 4,
    hints: ['Minimal va maksimal chegarani va bilan qoʻshing.', 'yuk >= 3 va yuk <= 7.', 'agar (yuk >= 3 va yuk <= 7) { yubor("A") } aks holda { yubor("B") }'],
    referenceCode: 'agar (yuk >= 3 va yuk <= 7) {\n  yubor("A")\n} aks holda {\n  yubor("B")\n}',
  },
  {
    id: '9',
    order: 9,
    title: 'YOKI qoidasi',
    tier: 'orta',
    prompt: 'Turi "meva" YOKI ogʻirligi 2 kg dan kichik (yuk < 2) qutilar "B" ga, qolgani "A" ga.',
    parcels: [
      { id: '1', yuk: 5, tur: 'meva', butun: true, expectedBin: 'B' },
      { id: '2', yuk: 1, tur: 'kitob', butun: true, expectedBin: 'B' },
      { id: '3', yuk: 4, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 3, tur: 'shisha', butun: true, expectedBin: 'A' },
    ],
    presetTemplates: [
      {
        label: 'YOKI sharti',
        code: 'agar (tur == "meva" yoki yuk < 2) {\n  yubor("B")\n} aks holda {\n  yubor("A")\n}',
      },
    ],
    parLines: 4,
    hints: ['Ikki shartdan biri rost boʻlsa kifoya -> yoki.', 'tur == "meva" yoki yuk < 2.', 'agar (tur == "meva" yoki yuk < 2) { yubor("B") } aks holda { yubor("A") }'],
    referenceCode: 'agar (tur == "meva" yoki yuk < 2) {\n  yubor("B")\n} aks holda {\n  yubor("A")\n}',
  },
  {
    id: '10',
    order: 10,
    title: 'Haddan tashqari yuk',
    tier: 'qiyin',
    prompt: 'Buzuq YOKI yuk > 9 boʻlsa "Rad", qolganlardan kitoblar "A" ga, boshqasi "B" ga.',
    parcels: [
      { id: '1', yuk: 10, tur: 'kitob', butun: true, expectedBin: 'Rad' },
      { id: '2', yuk: 3, tur: 'meva', butun: false, expectedBin: 'Rad' },
      { id: '3', yuk: 5, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '4', yuk: 4, tur: 'meva', butun: true, expectedBin: 'B' },
    ],
    presetTemplates: [
      {
        label: 'Cheklov + kitob filtri',
        code: 'agar (emas(butun) yoki yuk > 9) {\n  yubor("Rad")\n} aks holda {\n  agar (tur == "kitob") {\n    yubor("A")\n  } aks holda {\n    yubor("B")\n  }\n}',
      },
    ],
    parLines: 7,
    hints: ['Avval xavfsizlik: emas(butun) yoki yuk > 9 -> "Rad".', 'Soʻng tur == "kitob" -> "A", aks holda "B".', 'Ichma-ich agar sharti bilan ajrating.'],
    referenceCode: 'agar (emas(butun) yoki yuk > 9) {\n  yubor("Rad")\n} aks holda {\n  agar (tur == "kitob") {\n    yubor("A")\n  } aks holda {\n    yubor("B")\n  }\n}',
  },
  {
    id: '11',
    order: 11,
    title: 'Ustunlik tartibi',
    tier: 'qiyin',
    prompt: 'Avval dastlabki 2 ta qutini (indeks <= 2) "A" ga, qolganlardan faqat butunlarini "B" ga, buzuqlarini "Rad" ga yuboring.',
    parcels: [
      { id: '1', yuk: 4, tur: 'meva', butun: false, expectedBin: 'A' },
      { id: '2', yuk: 3, tur: 'kitob', butun: true, expectedBin: 'A' },
      { id: '3', yuk: 5, tur: 'kitob', butun: false, expectedBin: 'Rad' },
      { id: '4', yuk: 2, tur: 'shisha', butun: true, expectedBin: 'B' },
    ],
    presetTemplates: [
      {
        label: 'Indeks ustunligi',
        code: 'agar (indeks <= 2) {\n  yubor("A")\n} aks holda {\n  agar (butun) {\n    yubor("B")\n  } aks holda {\n    yubor("Rad")\n  }\n}',
      },
    ],
    parLines: 7,
    hints: ['Birinchi shart indeks <= 2 boʻlishi kerak.', 'Aks holda ichida butun ni tekshiring.', 'indeks <= 2 -> A; aks holda butun -> B, yoʻqsa Rad.'],
    referenceCode: 'agar (indeks <= 2) {\n  yubor("A")\n} aks holda {\n  agar (butun) {\n    yubor("B")\n  } aks holda {\n    yubor("Rad")\n  }\n}',
  },
  {
    id: '12',
    order: 12,
    title: 'Ombor smenasi boshqaruvchisi',
    tier: 'qiyin',
    prompt: 'Buzuq -> "Rad"; aks holda (shisha VA yuk <= 4) -> "B"; qolgan hamma butun yuk -> "A".',
    parcels: [
      { id: '1', yuk: 2, tur: 'shisha', butun: true, expectedBin: 'B' },
      { id: '2', yuk: 6, tur: 'shisha', butun: true, expectedBin: 'A' },
      { id: '3', yuk: 3, tur: 'shisha', butun: false, expectedBin: 'Rad' },
      { id: '4', yuk: 3, tur: 'meva', butun: true, expectedBin: 'A' },
      { id: '5', yuk: 4, tur: 'shisha', butun: true, expectedBin: 'B' },
    ],
    presetTemplates: [
      {
        label: 'Toʻliq ombor qoidasi',
        code: 'agar (emas(butun)) {\n  yubor("Rad")\n} aks holda {\n  agar (tur == "shisha" va yuk <= 4) {\n    yubor("B")\n  } aks holda {\n    yubor("A")\n  }\n}',
      },
    ],
    parLines: 7,
    hints: ['Birinchi navbatda buzuqlarni ajrating.', 'Ichkarida tur == "shisha" va yuk <= 4 shartini tekshiring.', 'Qolgan barcha butun qutilarni "A" ga yuboring.'],
    referenceCode: 'agar (emas(butun)) {\n  yubor("Rad")\n} aks holda {\n  agar (tur == "shisha" va yuk <= 4) {\n    yubor("B")\n  } aks holda {\n    yubor("A")\n  }\n}',
  },
];

export function getConveyorLevels(todayIso = getIsoDate()): ConveyorLevel[] {
  const proc1 = generateSeededConveyorLevel('conveyor-seed-1', 13);
  const proc2 = generateSeededConveyorLevel('conveyor-seed-2', 14);
  const daily = generateSeededConveyorLevel(getDailySeed(todayIso), 15);
  daily.id = 'kunlik';
  daily.title = `Kunlik konveyer (${todayIso})`;
  return [...HANDCRAFTED_CONVEYOR_LEVELS, proc1, proc2, daily];
}
