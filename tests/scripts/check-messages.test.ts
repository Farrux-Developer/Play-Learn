import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";
import { compareMessages, placeholders } from "@/scripts/i18n/check-messages.mjs";

describe("placeholders", () => {
  it("names the values a message expects", () => {
    expect(placeholders("Lesson {number} of {total}")).toEqual(["number", "total"]);
  });

  it("finds none in plain words", () => {
    expect(placeholders("Start learning")).toEqual([]);
  });

  it("counts a plural once and skips the words of its branches", () => {
    expect(placeholders("{count, plural, one {# day} other {# days}} of {total}")).toEqual([
      "count",
      "total",
    ]);
  });

  it("does not take the first word of a branch for a value", () => {
    expect(placeholders("{state, select, won {You won} other {Try again}}")).toEqual(["state"]);
  });

  it("finds a value inside a branch", () => {
    expect(placeholders("{count, plural, one {# task in {track}} other {# tasks}}")).toEqual([
      "count",
      "track",
    ]);
  });

  it("reads a formatted number as its name", () => {
    expect(placeholders("{seconds, number} s")).toEqual(["seconds"]);
  });
});

describe("compareMessages", () => {
  const agree = {
    en: { Header: { game: "Game", level: "Level {level}" } },
    ru: { Header: { game: "Игра", level: "Уровень {level}" } },
    uz: { Header: { game: "Oʻyin", level: "{level}-daraja" } },
  };

  it("finds nothing in files that agree", () => {
    expect(compareMessages(agree)).toEqual([]);
  });

  it("names a key that one language lacks", () => {
    const files = { ...agree, uz: { Header: { game: "Oʻyin" } } };

    expect(compareMessages(files)).toEqual(["Header.level: in en, ru, missing in uz"]);
  });

  it("names a key that only one language has", () => {
    const files = { ...agree, ru: { Header: { ...agree.ru.Header, extra: "Ещё" } } };

    expect(compareMessages(files)).toEqual(["Header.extra: in ru, missing in en, uz"]);
  });

  it("does not take an empty text for a translation", () => {
    const files = { ...agree, uz: { Header: { game: " ", level: "{level}-daraja" } } };

    expect(compareMessages(files)).toEqual(["Header.game: uz has no text"]);
  });

  it("does not take a group for a message", () => {
    const files = { ...agree, uz: { Header: { game: { title: "Oʻyin" }, level: "{level}" } } };

    expect(compareMessages(files)).toEqual([
      "Header.game: in en, ru, missing in uz",
      "Header.game.title: in uz, missing in en, ru",
    ]);
  });

  it("names a message whose values differ between languages", () => {
    const files = { ...agree, uz: { Header: { game: "Oʻyin", level: "{daraja}-daraja" } } };

    expect(compareMessages(files)).toEqual(["Header.level: en takes {level}, uz takes {daraja}"]);
  });

  it("names a message left in the language it was translated from", () => {
    const files = { ...agree, uz: { Header: { game: "Игра", level: "{level}-daraja" } } };

    expect(compareMessages(files)).toEqual([
      "Header.game: uz has Cyrillic letters, so it is not translated",
      "Header.game: uz repeats ru word for word",
    ]);
  });

  it("allows a text that is the same in every language", () => {
    const same = { Sync: { emailExample: "you@example.com" } };

    expect(compareMessages({ en: same, ru: same, uz: same })).toEqual([]);
  });

  it("allows a text that differs only in how a number is written", () => {
    const files = {
      en: { Game: { clock: "{seconds, number} s" } },
      ru: { Game: { clock: "{seconds, number} s" } },
      uz: { Game: { clock: "{seconds} s" } },
    };

    expect(compareMessages(files)).toEqual([]);
  });

  it("lets each language keep its own name in its own letters", () => {
    const names = { LocaleSwitcher: { names: { ru: "Русский" } } };

    expect(compareMessages({ en: names, ru: names, uz: names })).toEqual([]);
  });

  it("names a typewriter apostrophe, which ICU reads as a quote", () => {
    const files = { ...agree, uz: { Header: { game: "O'yin", level: "{level}-daraja" } } };

    expect(compareMessages(files)).toEqual(["Header.game: uz has a ' (write ’ or ʼ)"]);
  });
});

describe("the site's messages", () => {
  it("agree in every language", () => {
    expect(compareMessages({ en, ru, uz })).toEqual([]);
  });
});
