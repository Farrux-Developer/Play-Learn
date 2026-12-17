import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  auroraNamespaces,
  gameMessages,
  hallNamespaces,
  islandNamespaces,
  layoutNamespaces,
  lessonNamespaces,
  shellNamespaces,
  worldNamespaces,
} from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { gameIslands } from "@/lib/games/islands";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import uz from "@/messages/uz.json";

// Every file of the application itself. The words of the interface are in messages/, the course
// is in content/, and neither may be written here.
const files = ["app", "components", "hooks", "i18n", "lib", "store"]
  .flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => path.join(root, file)),
  )
  .concat("mdx-components.tsx", "proxy.ts", "next.config.ts")
  .map((file) => file.split(path.sep).join("/"))
  .filter((file) => /\.(tsx?|css)$/.test(file));

const sources = new Map(files.map((file) => [file, readFileSync(file, "utf8")]));

describe("the application's source", () => {
  it("is what the checks below read", () => {
    expect(files).toContain("app/[locale]/layout.tsx");
    expect(files).toContain("components/site-header.tsx");
    expect(files.length).toBeGreaterThan(100);
  });

  it("holds no text in Russian: every word of the interface is in messages/", () => {
    // Russian answers count ё and е as one letter (lib/checks/answers.ts),
    // and the leaderboard refuses rude nicknames in every alphabet of the site
    // (lib/leaders/board.ts).
    const expected = new Map([
      ["lib/checks/answers.ts", ["ё", "е"]],
      ["lib/leaders/board.ts", Array.from("абдезийклнпстухяё")],
    ]);
    const found = [...sources].flatMap(([file, source]) => {
      const letters = [...new Set(source.match(/[Ѐ-ӿ]/g))];
      const allowed = expected.get(file) ?? [];

      return letters.some((letter) => !allowed.includes(letter))
        ? [`${file}: ${letters.join("")}`]
        : [];
    });

    expect(found).toEqual([]);
  });
});

// A Client Component reads only the messages that a provider handed to the browser: the layout's
// on every page, the lesson's, the lobby's, an island game's and a level's on their own pages
// (i18n/messages.ts).
describe("the messages a browser gets", () => {
  const everywhere: readonly string[] = layoutNamespaces;
  // A level's challenges reuse the lesson's editor and checks, so its page brings the lesson's
  // namespaces too, and its components may read them.
  const homes = [
    { namespaces: auroraNamespaces as readonly string[], folders: ["components/aurora/"] },
    {
      namespaces: lessonNamespaces as readonly string[],
      folders: ["components/lesson/", "components/world/", "components/games/"],
    },
    {
      namespaces: hallNamespaces as readonly string[],
      folders: ["components/play/", "components/leaders/"],
    },
    {
      namespaces: worldNamespaces as readonly string[],
      folders: ["components/world/", "components/challenge/"],
    },
    {
      namespaces: islandNamespaces as readonly string[],
      folders: ["components/games/", "components/challenge/", "components/leaders/"],
    },
  ];
  const pages = [
    auroraNamespaces,
    lessonNamespaces,
    hallNamespaces,
    worldNamespaces,
    islandNamespaces,
  ] as readonly (readonly string[])[];
  const foldersOf = (namespace: string) =>
    homes
      .filter(({ namespaces }) => namespaces.includes(namespace))
      .flatMap(({ folders }) => folders);
  // useTranslations("Lesson.quiz") reads the namespace Lesson.
  const uses = [...sources].flatMap(([file, source]) =>
    [...source.matchAll(/useTranslations(?:<[^>]*>)?\(\s*"([A-Za-z]+)/g)].map(([, namespace]) => ({
      file,
      namespace,
      isClient: /^\s*"use client"/.test(source),
    })),
  );

  it("are named by every component that translates", () => {
    expect(uses.length).toBeGreaterThan(25);
    expect([...sources.values()].filter((source) => /useTranslations\(\s*\)/.test(source))).toEqual(
      [],
    );
  });

  it("include every namespace that a Client Component reads", () => {
    const provided = new Set([...everywhere, ...pages.flat()]);
    const missing = uses
      .filter(({ isClient, namespace }) => isClient && !provided.has(namespace))
      .map(({ file, namespace }) => `${file}: ${namespace}`);

    expect(missing).toEqual([]);
  });

  it("are read only under the page that brings them", () => {
    const astray = uses
      .filter(({ file, namespace }) => {
        const folders = foldersOf(namespace);

        return folders.length > 0 && !folders.some((folder) => file.startsWith(folder));
      })
      // Server Components read every message: the page itself, and the theory's elements.
      .filter(({ isClient }) => isClient)
      .map(({ file, namespace }) => `${file}: ${namespace}`);

    expect(astray).toEqual([]);
  });

  // The words of the four games are most of what a game's page would send.
  it("are, on a game's page, that game's own", () => {
    const folders = { web: "city", ai: "forest", backend: "warehouse", "game-dev": "workshop" };
    for (const island of gameIslands) {
      const part = folders[island];
      const read = [...sources]
        .filter(([file]) => file.startsWith(`components/games/${part}/`))
        .flatMap(([, source]) =>
          [...source.matchAll(/useTranslations\("Game\.(\w+)/g)].map(([, name]) => name),
        );

      expect(Object.keys(gameMessages(en, island).Game)).toEqual([part]);
      expect([...new Set(read)]).toEqual([part]);
    }
  });

  // The 3D games' shell has a provider of its own, with every language in it, and nothing of the
  // layout's reaches inside.
  it("include, for the 3D games' shell, all that its components read", () => {
    const provided = new Set<string>(shellNamespaces);
    const missing = uses
      .filter(
        ({ file, namespace }) => file.startsWith("components/play/") && !provided.has(namespace),
      )
      .map(({ file, namespace }) => `${file}: ${namespace}`);

    expect(missing).toEqual([]);
  });

  it("are each handed over once on a page", () => {
    for (const page of pages) {
      const all = [...layoutNamespaces, ...page];

      expect(new Set(all).size).toBe(all.length);
    }
  });
});

describe("the messages of the page that replaces a failed layout", () => {
  // app/global-error.tsx prints them as they are written: nothing there fills in a value.
  it("are plain text in every language", () => {
    const texts = [en, ru, uz].flatMap((messages) => Object.values(messages.GlobalError));

    expect(texts.length).toBeGreaterThan(0);
    expect(texts.filter((text) => /[{}<>]/.test(text))).toEqual([]);
  });
});

// Chrome has no data for Uzbek. Asked to write a number, a date or a plural in it, Intl there
// answers in the browser's own language, without a word of warning: 1250.5 comes out as
// "1,250.5" in an English Chrome and as "1 250,5" on the server, and a date as "2026 M12 5".
describe("the messages in Uzbek", () => {
  it("leave nothing to Intl: a number is put in as its digits", () => {
    const texts = Object.values(uz).flatMap(function all(value: unknown): string[] {
      return typeof value === "string" ? [value] : Object.values(value as object).flatMap(all);
    });

    expect(texts.length).toBeGreaterThan(200);
    expect(
      texts.filter((text) => /\{\w+,\s*(number|date|time|plural|selectordinal)\b/.test(text)),
    ).toEqual([]);
  });
});

describe("the languages of the site", () => {
  it("are Uzbek first, then Russian and English, each with its messages", () => {
    expect(routing.locales).toEqual(["uz", "ru", "en"]);
    expect(routing.defaultLocale).toBe("uz");
    expect(Object.keys({ uz, ru, en })).toEqual([...routing.locales]);
  });
});
