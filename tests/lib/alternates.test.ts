import { describe, expect, it } from "vitest";
import { languageAddresses, pageAlternates } from "@/lib/alternates";

describe("languageAddresses", () => {
  it("gives a page's address in each language, and Uzbek for a language the site lacks", () => {
    expect(languageAddresses("/tracks/web")).toEqual({
      uz: "/uz/tracks/web",
      ru: "/ru/tracks/web",
      en: "/en/tracks/web",
      "x-default": "/uz/tracks/web",
    });
  });

  it("gives the home page of each language", () => {
    expect(languageAddresses("/")).toEqual({
      uz: "/uz",
      ru: "/ru",
      en: "/en",
      "x-default": "/uz",
    });
  });
});

describe("pageAlternates", () => {
  it("names the page's own address in its own language", () => {
    expect(pageAlternates("ru", "/game")).toEqual({
      canonical: "/ru/game",
      languages: { uz: "/uz/game", ru: "/ru/game", en: "/en/game", "x-default": "/uz/game" },
    });
  });
});
