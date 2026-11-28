import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface MessagePart {
  id: string;
  label: string;
  text: string;
  isRedFlag: boolean;
  reason: string;
}

export interface PhishingLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  channel: 'Email' | 'SMS' | 'Xabar';
  isPhishing: boolean;
  parts: MessagePart[];
  parMistakes: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export interface PhishingEvalResult {
  solved: boolean;
  error?: string;
  stars: 1 | 2 | 3;
}

export function evaluatePhishingInspection(
  level: PhishingLevel,
  flaggedIds: readonly string[],
  verdictIsPhishing: boolean,
  falsePositives: number
): PhishingEvalResult {
  const redIds = level.parts.filter((p) => p.isRedFlag).map((p) => p.id);
  const flaggedSet = new Set(flaggedIds);

  if (verdictIsPhishing !== level.isPhishing) {
    return {
      solved: false,
      error: level.isPhishing
        ? 'Bu xabarda shubhali belgilar bor — uni Xavfli deb belgilashingiz kerak.'
        : 'Bu xabar rasmiy va xavfsiz — soxta ogohlantirish bermang.',
      stars: 1,
    };
  }

  const missingFlags = redIds.filter((id) => !flaggedSet.has(id));
  if (missingFlags.length > 0) {
    return {
      solved: false,
      error: `Yana ${missingFlags.length} ta xavfli qism belgilanmagan.`,
      stars: 1,
    };
  }

  const stars: 1 | 2 | 3 = falsePositives === 0 ? 3 : falsePositives <= 1 ? 2 : 1;
  return { solved: true, stars };
}

const PROCEDURAL_CASES: Array<{ domain: string; sender: string; badUrl: boolean; urgent: boolean }> = [
  { domain: 'maktab-uz.info-login.org', sender: 'admin@maktab-uz.info-login.org', badUrl: true, urgent: true },
  { domain: 'kunlik.akademiya.uz', sender: 'xabar@akademiya.uz', badUrl: false, urgent: false },
  { domain: 'paymе.uz-bonus.top', sender: 'bonus@paymе.uz-bonus.top', badUrl: true, urgent: true },
];

export function generateSeededPhishingLevel(seed: string, order: number): PhishingLevel {
  const rng = createSeededRng(seed);
  const pick = PROCEDURAL_CASES[Math.floor(rng() * PROCEDURAL_CASES.length)]!;
  const isPhish = pick.badUrl;
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik xabar tekshiruvi' : `Tekshiruv #${order}`,
    tier: 'qiyin',
    channel: 'Email',
    isPhishing: isPhish,
    parts: [
      {
        id: 'sender',
        label: 'Yuboruvchi',
        text: pick.sender,
        isRedFlag: pick.badUrl,
        reason: pick.badUrl ? 'Asosiy domen soxta qoʻshimcha bilan oʻzgartirilgan.' : 'Rasmiy domen.',
      },
      {
        id: 'body',
        label: 'Matn',
        text: pick.urgent
          ? 'Hisobingiz 10 daqiqada yopiladi! Parolingizni zudlik bilan kiriting.'
          : 'Bugungi dars jadvali kutubxonada yangilandi. Kirib koʻrishingiz mumkin.',
        isRedFlag: pick.urgent,
        reason: pick.urgent ? 'Sunʼiy shoshilinch bosim va parol talabi — fishing belgisi.' : 'Oddiy maʼlumot xabari.',
      },
      {
        id: 'url',
        label: 'Havola',
        text: `https://${pick.domain}/kirish`,
        isRedFlag: pick.badUrl,
        reason: pick.badUrl ? 'Havola asl rasmiy saytga olib bormaydi.' : 'Ishonchli HTTPS manzil.',
      },
    ],
    parMistakes: 0,
    hints: [
      'Avval yuboruvchi manzili va havoladagi asosiy domenni oxirigacha oʻqing.',
      'Parol soʻrash va "10 daqiqada yopiladi" kabi bosimlar fishing belgisidir.',
      isPhish ? 'Bu xabar fishing: barcha xavfli qismlarni belgilang.' : 'Bu xabar xavfsiz — hech qanday qizil bayroq yoʻq.',
    ],
    isProcedural: true,
  };
}
