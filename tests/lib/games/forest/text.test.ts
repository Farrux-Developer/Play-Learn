// How the Oracle Tree reads: Uzbek apostrophes in every spelling people type, Cyrillic, stems,
// the vocabulary and the bag of words, and a tiny classifier trained on a few phrases in each
// language that answers phrases it never saw. The boss's own phrases are words of the game
// (content/<language>/games/forest.ts), tested with their solution in
// tests/content/forest-solutions.test.ts; these are the tokenizer's own examples.

import { describe, expect, it } from "vitest";
import { correctCount, train } from "@/lib/games/forest/network";
import {
  MAX_VOCABULARY,
  STEM_LENGTH,
  bagOfWords,
  normalise,
  phraseExamples,
  tokenize,
  vocabularyOf,
} from "@/lib/games/forest/text";

describe("normalise", () => {
  it("writes oʻ and gʻ with ʻ, however the apostrophe was typed", () => {
    for (const typed of ["O'rmon", "o‘rmon", "oʻrmon", "o`rmon", "o’rmon", "oʼrmon"]) {
      expect(normalise(typed), typed).toBe("oʻrmon");
    }
    expect(normalise("G'alaba")).toBe("gʻalaba");
    expect(normalise("BOG'DA")).toBe("bogʻda");
  });

  it("writes the glottal stop with ʼ after any other letter", () => {
    for (const typed of ["ma'no", "ma’no", "maʼno", "maʻno", "ma`no"]) {
      expect(normalise(typed), typed).toBe("maʼno");
    }
    expect(normalise("Don't")).toBe("donʼt");
  });

  it("drops apostrophes that are quotation marks", () => {
    expect(normalise("'salom'")).toBe(" salom ");
    expect(normalise("‘hello’ ")).toBe(" hello  ");
    expect(normalise("o''rmon")).toBe("o  rmon");
  });

  it("lower-cases Cyrillic and reads ё as е", () => {
    expect(normalise("ЕЩЁ Ёлка")).toBe("еще елка");
  });
});

describe("tokenize", () => {
  it("splits on anything that is not a letter, and keeps ʻ and ʼ inside words", () => {
    expect(tokenize("Salom, o'rmon! 3 ta kristall bormi?")).toEqual([
      "salom",
      "oʻrmo",
      "ta",
      "krist",
      "bormi",
    ]);
    expect(tokenize("Привет, ЛЕС! Где кристаллы?")).toEqual(["приве", "лес", "где", "крист"]);
    expect(tokenize("Hello -- forest...")).toEqual(["hello", "fores"]);
    expect(tokenize("")).toEqual([]);
    expect(tokenize(" ?! 42 ")).toEqual([]);
  });

  it("cuts words to their stem, so that a word's forms meet", () => {
    for (const [a, b] of [
      ["kristall", "kristallarni"],
      ["кристалл", "кристаллов"],
      ["crystal", "crystals"],
      ["opasno", "opasnost"],
      ["danger", "dangerous"],
    ]) {
      expect(tokenize(a)).toEqual(tokenize(b));
    }
    expect(tokenize("xayrli")).not.toEqual(tokenize("xayr"));
    for (const word of tokenize("Assalomu alaykum, ko'rishguncha, до свидания")) {
      expect(Array.from(word).length).toBeLessThanOrEqual(STEM_LENGTH);
    }
  });

  it("reads every spelling of an Uzbek word as one word", () => {
    expect(tokenize("Ko'rishguncha")).toEqual(tokenize("koʻrishguncha"));
    expect(tokenize("Ko‘rishguncha")).toEqual(tokenize("KOʻRISHGUNCHA"));
  });
});

describe("the vocabulary", () => {
  it("puts the commonest words first, ties in a fixed order, each counted once per phrase", () => {
    expect(vocabularyOf(["b a", "a c", "c c c", "d"])).toEqual(["a", "c", "b", "d"]);
    expect(vocabularyOf(["b a", "a c", "c c c", "d"], 2)).toEqual(["a", "c"]);
    expect(vocabularyOf([])).toEqual([]);
  });

  it("keeps at most MAX_VOCABULARY words", () => {
    const many = Array.from(
      { length: 100 },
      (_, i) => `w${"abcdefghij"[i % 10] ?? ""}x${"klmnopqrst"[Math.floor(i / 10)] ?? ""}`,
    );
    expect(vocabularyOf(many)).toHaveLength(MAX_VOCABULARY);
  });

  it("turns a phrase into one 0 or 1 per word, and ignores words it lacks", () => {
    const vocabulary = ["salom", "krist", "xavf"];
    expect(bagOfWords("Salom! Kristallar, kristall", vocabulary)).toEqual([1, 1, 0]);
    expect(bagOfWords("Nima gap?", vocabulary)).toEqual([0, 0, 0]);
    expect(phraseExamples([{ text: "xavf", label: 2 }], vocabulary)).toEqual([
      { input: [0, 0, 1], label: 2 },
    ]);
  });
});

// Greeting, crystals, danger, goodbye: the Oracle Tree's four intents, in their order.
type Phrases = readonly (readonly [text: string, intent: number])[];

const languages: Record<string, { phrases: Phrases; questions: Phrases }> = {
  uz: {
    phrases: [
      ["Salom!", 0],
      ["Assalomu alaykum", 0],
      ["Salom, daraxt", 0],
      ["Xayrli tong", 0],
      ["Kristallar qayerda?", 1],
      ["Kristall topay", 1],
      ["Kristallarni qayerdan topaman?", 1],
      ["Yaltiroq tosh qayerda?", 1],
      ["Bu yer xavflimi?", 2],
      ["Zaharli rezavor bormi?", 2],
      ["Chuqurdan qanday qochaman?", 2],
      ["Xavfli joy bormi?", 2],
      ["Xayr!", 3],
      ["Koʻrishguncha", 3],
      ["Xayr, daraxt", 3],
      ["Men ketdim", 3],
    ],
    questions: [
      ["Salom, oʻrmon!", 0],
      ["Kristallarni koʻrsat", 1],
      ["Zaharli narsa bormi?", 2],
      ["Xayr, do'stim", 3],
      ["Ko'rishguncha!", 3],
    ],
  },
  ru: {
    phrases: [
      ["Привет!", 0],
      ["Здравствуй, дерево", 0],
      ["Добрый вечер", 0],
      ["Привет, лес", 0],
      ["Где кристаллы?", 1],
      ["Как найти кристалл?", 1],
      ["Покажи кристаллы", 1],
      ["Где блестящие камни?", 1],
      ["Здесь опасно?", 2],
      ["Есть ядовитые ягоды?", 2],
      ["Как обойти яму?", 2],
      ["Тут есть опасность?", 2],
      ["Пока!", 3],
      ["До свидания", 3],
      ["Пока, дерево", 3],
      ["Я ухожу", 3],
    ],
    questions: [
      ["Привет, дерево!", 0],
      ["Где найти кристаллы?", 1],
      ["Это опасно?", 2],
      ["До свидания, лес", 3],
    ],
  },
  en: {
    phrases: [
      ["Hello!", 0],
      ["Hi, tree", 0],
      ["Good evening", 0],
      ["Hello, forest", 0],
      ["Where are the crystals?", 1],
      ["How do I find a crystal?", 1],
      ["Show me the crystals", 1],
      ["Where are shiny stones?", 1],
      ["Is it dangerous here?", 2],
      ["Are there poisonous berries?", 2],
      ["How do I avoid the pit?", 2],
      ["Any danger here?", 2],
      ["Goodbye!", 3],
      ["Bye, tree", 3],
      ["See you later", 3],
      ["I am leaving", 3],
    ],
    questions: [
      ["Hello, tree!", 0],
      ["Where can I find crystals?", 1],
      ["Is this place dangerous?", 2],
      ["Bye bye!", 3],
    ],
  },
};

describe.each(Object.entries(languages))("a tiny Oracle in %s", (_, { phrases, questions }) => {
  const examples = (list: Phrases, vocabulary: readonly string[]) =>
    phraseExamples(
      list.map(([text, label]) => ({ text, label })),
      vocabulary,
    );

  it("learns its phrases and answers questions it never saw", () => {
    const vocabulary = vocabularyOf(phrases.map(([text]) => text));
    expect(vocabulary.length).toBeGreaterThan(0);
    expect(vocabulary.length).toBeLessThanOrEqual(MAX_VOCABULARY);
    const { weights } = train({ hidden: 0, rate: 1, epochs: 300 }, examples(phrases, vocabulary), {
      classes: 4,
    });
    expect(correctCount(weights, examples(phrases, vocabulary))).toBe(phrases.length);
    expect(correctCount(weights, examples(questions, vocabulary))).toBe(questions.length);
  });
});
