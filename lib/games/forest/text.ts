// How the Oracle Tree reads a phrase (forest-oracle, Neuro-Forest's boss): the phrase becomes a
// list of words, the words of the training phrases become its vocabulary, and a phrase becomes a
// bag of words, one number per word of the vocabulary (1 when the phrase holds it), which the
// network then reads. It works the same for Uzbek in Latin script, Russian and English. Pure, with
// no imports beyond the network's types.
//
// - Letters are lower-cased, and Russian yo (U+0451) reads as ye (U+0435), as Russians often write
//   it. (Cyrillic is named here by its code points: the application's source holds no Russian.)
// - Uzbek writes oʻ and gʻ with ʻ (U+02BB) and the glottal stop with ʼ (U+02BC), but people type
//   ', ‘, ’ or ` for both. Between two letters, any of them after o or g becomes ʻ, and after any
//   other letter ʼ: “o'rmon”, “o‘rmon” and “oʻrmon” are one word, as are “ma'no” and “maʼno”.
//   Both signs are letters (Unicode Lm), so they stay inside the word. Elsewhere an apostrophe is a
//   quotation mark, and goes.
// - Anything that is not a letter (spaces, digits, punctuation) separates words.
// - A word is cut to its first STEM_LENGTH letters, so that a word's forms meet: “kristall” and
//   “kristallar”, “crystal” and “crystals”, and the Russian crystal in any of its cases. It is the
//   crudest of stemmers, and it is the same for the three languages.

import type { Example } from "@/lib/games/forest/network";

export const STEM_LENGTH = 5;
// The most words the Oracle Tree keeps: its network has one input per word.
export const MAX_VOCABULARY = 60;

// ʻ and ʼ.
const TURNED_COMMA = String.fromCodePoint(0x02bb);
const APOSTROPHE = String.fromCodePoint(0x02bc);
// Every sign people type for ʻ or ʼ, the two right ones included: ', ‘, ’, `, ʻ and ʼ.
const APOSTROPHES = /['\u2018\u2019`\u02BB\u02BC]/u;
const YO = /\u0451/gu;
const YE = String.fromCodePoint(0x0435);
const LETTER = /\p{L}/u;

// The phrase with its letters lower-cased and its apostrophes made right.
export function normalise(text: string): string {
  const chars = Array.from(text.normalize("NFC").toLowerCase().replace(YO, YE));

  return chars
    .map((char, index) => {
      if (!APOSTROPHES.test(char)) return char;
      const before = chars[index - 1] ?? "";
      const after = chars[index + 1] ?? "";
      if (!LETTER.test(after) || !LETTER.test(before) || APOSTROPHES.test(before)) return " ";

      return before === "o" || before === "g" ? TURNED_COMMA : APOSTROPHE;
    })
    .join("");
}

// The phrase's words, each cut to its stem, in order.
export function tokenize(text: string): string[] {
  return normalise(text)
    .split(/[^\p{L}]+/u)
    .filter((word) => word.length > 0)
    .map((word) => Array.from(word).slice(0, STEM_LENGTH).join(""));
}

// The words of the training phrases, the most frequent first (ties in the order of their code
// points), at most `limit` of them: the same phrases always give the same vocabulary, in the same
// order, which is the order of the network's inputs.
export function vocabularyOf(phrases: readonly string[], limit: number = MAX_VOCABULARY): string[] {
  const counts = new Map<string, number>();
  for (const phrase of phrases) {
    // A word counts once per phrase: a phrase that repeats a word does not make it commoner.
    for (const word of new Set(tokenize(phrase))) counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts]
    .sort(([a, countA], [b, countB]) => countB - countA || (a < b ? -1 : a > b ? 1 : 0))
    .slice(0, limit)
    .map(([word]) => word);
}

// The phrase as the network sees it: 1 for each word of the vocabulary that it holds, 0 for the
// rest. Words the vocabulary lacks are not seen at all.
export function bagOfWords(text: string, vocabulary: readonly string[]): number[] {
  const words = new Set(tokenize(text));

  return vocabulary.map((word) => (words.has(word) ? 1 : 0));
}

// Phrases with their classes (an intent's index), as examples for the network.
export function phraseExamples(
  phrases: readonly { text: string; label: number }[],
  vocabulary: readonly string[],
): Example[] {
  return phrases.map(({ text, label }) => ({ input: bagOfWords(text, vocabulary), label }));
}
