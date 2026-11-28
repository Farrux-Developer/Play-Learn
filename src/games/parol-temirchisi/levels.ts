import { getDailySeed } from '../rng';
import { generateSeededPasswordLevel, type PasswordLevel } from './engine';

export const HANDCRAFTED_PASSWORD_LEVELS: PasswordLevel[] = [
  {
    id: '1', order: 1, title: 'Uzunlik kuchi (10+ belgi)', tier: 'oson',
    minLength: 10, forbiddenWords: ['parol', '123'], minEntropyBits: 40,
    hints: ['Kamida 10 ta belgili soʻz birikmasi yozing.', 'Ikki oddiy soʻzni ulang.', 'Masalan: "qalam-yulduz"'],
    referencePassword: 'qalam-yulduz',
  },
  {
    id: '2', order: 2, title: 'Shaxsiy maʼlumotni chiqarib tashla', tier: 'oson',
    minLength: 10, forbiddenWords: ['sardor', '2012'], minEntropyBits: 42,
    hints: ['Ismingiz (Sardor) va tugʻilgan yilingizni (2012) ishlatmang.', 'Tasodifiy narsalar nomini yozing.', 'Masalan: "anor-daraxt"'],
    referencePassword: 'anor-daraxt',
  },
  {
    id: '3', order: 3, title: 'Raqam qoʻshilgan ibora', tier: 'oson',
    minLength: 12, requireDigit: true, forbiddenWords: ['maktab'], minEntropyBits: 48,
    hints: ['12 belgidan uzun va kamida bitta raqam qatnashsin.', 'Ikki soʻz + oxiriga tasodifiy 2 xonali son.', 'Masalan: "bulut-qush-74"'],
    referencePassword: 'bulut-qush-74',
  },
  {
    id: '4', order: 4, title: 'Katta va kichik harf', tier: 'oson',
    minLength: 12, requireUpper: true, requireDigit: true, forbiddenWords: ['toshkent'], minEntropyBits: 52,
    hints: ['Soʻzlardan birini bosh harf bilan yozing.', 'Uzunlik 12 dan kam boʻlmasin.', 'Masalan: "Shamol-Kumush9"'],
    referencePassword: 'Shamol-Kumush9',
  },
  {
    id: '5', order: 5, title: 'Uch soʻzli kalit (Passphrase)', tier: 'orta',
    minLength: 14, requireSymbol: true, forbiddenWords: ['oyna'], minEntropyBits: 58,
    hints: ['Uchta bogʻlanmagan soʻzni "-" bilan ulang.', 'Bunday iborani eslab qolish oson, buzish esa juda qiyin.', 'Masalan: "chiroq-anor-qush"'],
    referencePassword: 'chiroq-anor-qush',
  },
  {
    id: '6', order: 6, title: 'Qisqa murakkabdan kuchliroq', tier: 'orta',
    minLength: 15, forbiddenWords: ['P@rol1'], minEntropyBits: 60,
    hints: ['"P@rol1" kabi 6 belgili murakkab parol tez buziladi; 15 belgili ibora yasang.', 'Soʻzlar zanjiri tugmalarini bosing.', 'Masalan: "daraxt-bulut-73"'],
    referencePassword: 'daraxt-bulut-73',
  },
  {
    id: '7', order: 7, title: 'Bank hisobi darajasi', tier: 'orta',
    minLength: 14, requireUpper: true, requireDigit: true, requireSymbol: true, forbiddenWords: ['karta', 'bank'], minEntropyBits: 66,
    hints: ['Katta harf, raqam, tire va 14+ uzunlik.', '"karta" va "bank" soʻzlaridan qoching.', 'Masalan: "Kumush-Anor-82"'],
    referencePassword: 'Kumush-Anor-82',
  },
  {
    id: '8', order: 8, title: 'Eski parolni takrorlama', tier: 'orta',
    minLength: 14, requireDigit: true, requireSymbol: true, forbiddenWords: ['bulut-anor', '2025', '2026'], minEntropyBits: 64,
    hints: ['Saytlar uchun bir xil parol ishlatmang.', 'Yangi soʻzlar va raqamlar tanlang.', 'Masalan: "yulduz-chiroq-59"'],
    referencePassword: 'yulduz-chiroq-59',
  },
  {
    id: '9', order: 9, title: '64-bit chegarasi', tier: 'qiyin',
    minLength: 16, requireUpper: true, requireDigit: true, requireSymbol: true, forbiddenWords: ['admin', 'user'], minEntropyBits: 72,
    hints: ['16 belgiga yetish uchun 3 ta soʻz va son ishlating.', 'Bosh harf va tire qoʻshing.', 'Masalan: "Qush-Daraxt-Shamol5"'],
    referencePassword: 'Qush-Daraxt-Shamol5',
  },
  {
    id: '10', order: 10, title: 'Asrlar davomida buzilmas', tier: 'qiyin',
    minLength: 18, requireUpper: true, requireDigit: true, requireSymbol: true, forbiddenWords: ['parol', 'kalit'], minEntropyBits: 80,
    hints: ['80 bit entropiya uchun 18+ belgili boy ibora kerak.', '3 ta soʻz + katta harflar + raqamlar.', 'Masalan: "Shamol-Kumush-Anor-84"'],
    referencePassword: 'Shamol-Kumush-Anor-84',
  },
];

export function getPasswordLevels(isoDate: string): PasswordLevel[] {
  return [
    ...HANDCRAFTED_PASSWORD_LEVELS,
    generateSeededPasswordLevel('pwd-proc-11', 11),
    generateSeededPasswordLevel(`${getDailySeed(isoDate)}-pwd`, 12),
  ];
}
