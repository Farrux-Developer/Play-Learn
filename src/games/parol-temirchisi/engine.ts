import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface PasswordLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  minLength: number;
  requireUpper?: boolean;
  requireDigit?: boolean;
  requireSymbol?: boolean;
  forbiddenWords: string[];
  minEntropyBits: number;
  hints: [string, string, string];
  referencePassword: string;
  isProcedural?: boolean;
}

export interface PasswordAnalysis {
  length: number;
  charsetSize: number;
  entropyBits: number;
  crackTimeLabel: string;
  checks: Array<{ label: string; ok: boolean }>;
  allPassed: boolean;
}

const COMMON_WEAK = ['123456', 'password', 'parol', 'qwerty', 'admin', 'uzbek', 'salom'];

export function analyzePassword(level: PasswordLevel, pwd: string): PasswordAnalysis {
  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasDigit = /[0-9]/.test(pwd);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(pwd);
  const hasSpaceOrDash = /[\s-]/.test(pwd);

  let charsetSize = 0;
  if (hasLower) charsetSize += 26;
  if (hasUpper) charsetSize += 26;
  if (hasDigit) charsetSize += 10;
  if (hasSymbol || hasSpaceOrDash) charsetSize += 32;
  if (charsetSize === 0) charsetSize = 1;

  // Honest approximate entropy estimate (penalizing repeated identical chars)
  const uniqueChars = new Set(pwd.split('')).size;
  const diversityFactor = pwd.length > 0 ? Math.min(1, uniqueChars / Math.min(pwd.length, 10)) : 0;
  const rawBits = pwd.length * Math.log2(charsetSize) * (0.45 + 0.55 * diversityFactor);
  const entropyBits = Math.round(rawBits);

  let crackTimeLabel = '1 soniyadan kam';
  if (entropyBits >= 80) crackTimeLabel = 'Asrlar (taxminan minglab yil)';
  else if (entropyBits >= 62) crackTimeLabel = 'Bir necha yil';
  else if (entropyBits >= 48) crackTimeLabel = 'Bir necha oy';
  else if (entropyBits >= 35) crackTimeLabel = 'Bir necha soat';
  else if (entropyBits >= 24) crackTimeLabel = 'Bir necha daqiqa';

  const lowerPwd = pwd.toLowerCase();
  const forbiddenHit = [...COMMON_WEAK, ...level.forbiddenWords.map((w) => w.toLowerCase())].find((w) =>
    lowerPwd.includes(w)
  );

  const checks: Array<{ label: string; ok: boolean }> = [
    { label: `Uzunligi kamida ${level.minLength} belgi (${pwd.length}/${level.minLength})`, ok: pwd.length >= level.minLength },
    { label: 'Taqiqlangan oddiy/shaxsiy soʻzlar yoʻq', ok: !forbiddenHit },
    { label: `Taxminiy entropiya >= ${level.minEntropyBits} bit (${entropyBits} bit)`, ok: entropyBits >= level.minEntropyBits },
  ];

  if (level.requireUpper) {
    checks.push({ label: 'Kamida 1 ta katta harf (A-Z)', ok: hasUpper });
  }
  if (level.requireDigit) {
    checks.push({ label: 'Kamida 1 ta raqam (0-9)', ok: hasDigit });
  }
  if (level.requireSymbol) {
    checks.push({ label: 'Kamida 1 ta maxsus belgi (-, !, @, #)', ok: hasSymbol || hasSpaceOrDash });
  }

  return {
    length: pwd.length,
    charsetSize,
    entropyBits,
    crackTimeLabel,
    checks,
    allPassed: checks.every((c) => c.ok),
  };
}

export const WORD_DICE_TOKENS = [
  'togʻ', 'anor', 'bulut', 'qush', 'daraxt', 'qalam', 'yulduz', 'shamol', 'chiroq', 'kumush',
];

export function generateSeededPasswordLevel(seed: string, order: number): PasswordLevel {
  const rng = createSeededRng(seed);
  const minLength = 14 + Math.floor(rng() * 3);
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik mustahkam parol' : `Parol ustaxonasi #${order}`,
    tier: 'qiyin',
    minLength,
    requireDigit: true,
    requireSymbol: true,
    forbiddenWords: ['samarqand', '2026', 'jasur'],
    minEntropyBits: 64,
    hints: [
      'Qisqa va murakkab belgilardan koʻra, 3–4 ta bogʻlanmagan soʻzdan iborat uzun ibora ancha kuchli.',
      'Soʻzlar orasiga tire (-) va raqam qoʻshing.',
      'Masalan: "bulut-anor-shamol-47"',
    ],
    referencePassword: 'bulut-anor-shamol-47',
    isProcedural: true,
  };
}
