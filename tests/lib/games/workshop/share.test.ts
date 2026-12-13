// World Workshop's share links: a published game goes into the hash and comes back the same, and
// anything that is not exactly such a game opens nothing: junk, other versions, unknown keys,
// settings no slider offers, cells off the deck, a long or controlling name, and oversize input.

import { describe, expect, it } from "vitest";
import {
  DECK_COLUMNS,
  DECK_ROWS,
  NAME_MAX_LENGTH,
  type Piece,
  SHARE_MAX_BYTES,
} from "@/content/workshop-schema";
import {
  HASH_PREFIX,
  type PublishedGame,
  decodeGame,
  encodeGame,
  gameOfHash,
  hashOf,
  problemOf,
} from "@/lib/games/workshop/share";

const game: PublishedGame = {
  name: "Oʻrmon yoʻli — Лес 🌲",
  settings: { gravity: 9.8, jump: 7, grip: 0.3, speed: 6, coyote: 120, buffer: 120, fov: 30 },
  pieces: [
    { kind: "platform", column: 3, row: 2, turn: 0 },
    { kind: "platform", column: 8, row: 0, turn: 1 },
    { kind: "coin", column: 4, row: 3, turn: 0 },
    { kind: "spike", column: 12, row: 0, turn: 0 },
    { kind: "crate", column: 15, row: 0, turn: 2 },
    { kind: "lamp", column: 20, row: 5, turn: 3 },
    { kind: "camera", column: 31, row: 11, turn: 0 },
  ],
  start: { column: 0, row: 0 },
  flag: { column: 30, row: 4 },
};

// A payload of any JSON, as a link written by hand would carry it.
const payloadOf = (value: unknown) =>
  Buffer.from(typeof value === "string" ? value : JSON.stringify(value), "utf8").toString(
    "base64url",
  );
const wire = (payload: string): unknown =>
  JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));

describe("a published game", () => {
  it("comes back from its link exactly as it went", () => {
    const hash = hashOf(game);
    expect(hash?.startsWith(HASH_PREFIX)).toBe(true);
    expect(hash).toMatch(/^#play=[A-Za-z0-9_-]+$/);
    expect(gameOfHash(hash ?? "")).toEqual(game);
  });

  it("is compact JSON in base64url, which Node's own base64url reads", () => {
    const payload = encodeGame(game) ?? "";
    expect(wire(payload)).toEqual({
      v: 1,
      n: game.name,
      s: game.settings,
      p: [
        [0, 3, 2, 0],
        [0, 8, 0, 1],
        [2, 4, 3, 0],
        [3, 12, 0, 0],
        [1, 15, 0, 2],
        [4, 20, 5, 3],
        [5, 31, 11, 0],
      ],
      a: [0, 0],
      f: [30, 4],
    });
    expect(payload).toBe(Buffer.from(JSON.stringify(wire(payload))).toString("base64url"));
  });

  it("round-trips every length of payload, whatever its padding would have been", () => {
    for (let length = 0; length < 6; length++) {
      const named = { ...game, name: "x".repeat(length) };
      expect(decodeGame(encodeGame(named) ?? "")).toEqual(named);
    }
  });

  it("holds an empty deck and a full row of pieces", () => {
    const bare: PublishedGame = { ...game, name: "", settings: {}, pieces: [] };
    expect(gameOfHash(hashOf(bare) ?? "")).toEqual(bare);
    const row: Piece[] = Array.from({ length: DECK_COLUMNS }, (_, column) => ({
      kind: "platform",
      column,
      row: 0,
      turn: 0,
    }));
    expect(gameOfHash(hashOf({ ...game, pieces: row }) ?? "")?.pieces).toEqual(row);
  });
});

describe("what cannot be published", () => {
  it("names the problem and gives no link", () => {
    const cases: [PublishedGame, string][] = [
      [{ ...game, name: "x".repeat(NAME_MAX_LENGTH + 1) }, "name"],
      [{ ...game, name: "a\u0007b" }, "name"],
      [{ ...game, name: "abc‮def" }, "name"],
      [{ ...game, settings: { gravity: 9.81 } }, "settings"],
      [{ ...game, settings: { gap1: 1 } }, "settings"],
      [{ ...game, pieces: [{ kind: "coin", column: DECK_COLUMNS, row: 0, turn: 0 }] }, "pieces"],
      [{ ...game, pieces: [{ kind: "coin", column: 0, row: DECK_ROWS, turn: 0 }] }, "pieces"],
      [{ ...game, pieces: [{ kind: "coin", column: 1.5, row: 0, turn: 0 }] }, "pieces"],
      [
        {
          ...game,
          pieces: [
            { kind: "coin", column: 1, row: 1, turn: 0 },
            { kind: "spike", column: 1, row: 1, turn: 0 },
          ],
        },
        "pieces",
      ],
      [{ ...game, start: { column: -1, row: 0 } }, "cells"],
      [{ ...game, flag: { column: 0, row: 12 } }, "cells"],
    ];
    for (const [bad, problem] of cases) {
      expect(problemOf(bad)).toBe(problem);
      expect(hashOf(bad)).toBeNull();
    }
    expect(problemOf(game)).toBeNull();
  });

  it("refuses a game whose link would pass SHARE_MAX_BYTES", () => {
    const pieces: Piece[] = [];
    for (let row = 0; row < DECK_ROWS; row++) {
      for (let column = 0; column < DECK_COLUMNS; column++) {
        pieces.push({ kind: "spike", column, row, turn: 0 });
      }
    }
    const crowded = { ...game, pieces };
    expect(problemOf(crowded)).toBe("tooLong");
    expect(encodeGame(crowded)).toBeNull();
    // The longest that fits, by whole pieces.
    let fits = 0;
    while (encodeGame({ ...game, pieces: pieces.slice(0, fits + 1) }) !== null) fits += 1;
    expect(fits).toBeGreaterThan(100);
    expect(
      (encodeGame({ ...game, pieces: pieces.slice(0, fits) }) ?? "").length,
    ).toBeLessThanOrEqual(SHARE_MAX_BYTES);
  });
});

describe("a link that is not a game", () => {
  const good = wire(encodeGame(game) ?? "") as Record<string, unknown>;
  const opens = (value: unknown) => decodeGame(payloadOf(value));

  it("opens the good one, so the refusals below are about what they change", () => {
    expect(opens(good)).toEqual(game);
  });

  it("refuses junk before it decodes anything", () => {
    for (const junk of ["", "!!!!", "abc=", "a b", "%7B%7D", "a", "eyJ2Ijox", "€uro"]) {
      expect(decodeGame(junk)).toBeNull();
    }
    expect(decodeGame("A".repeat(SHARE_MAX_BYTES + 4))).toBeNull();
    expect(gameOfHash(`#game=${encodeGame(game) ?? ""}`)).toBeNull();
    expect(gameOfHash("")).toBeNull();
  });

  it("refuses bytes that are not UTF-8, JSON that is not an object, and stray bits", () => {
    expect(decodeGame(Buffer.from([0xff, 0xfe, 0x7b]).toString("base64url"))).toBeNull();
    for (const value of ["null", "[]", "1", '"game"', "{"]) expect(opens(value)).toBeNull();
    // The same bytes with the unused low bits of the last character set.
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const ragged = ["x", "xy", "xyz"]
      .map((name) => encodeGame({ ...game, name }) ?? "")
      .filter((payload) => payload.length % 4 !== 0);
    expect(ragged).toHaveLength(2);
    for (const payload of ragged) {
      const last = alphabet.indexOf(payload.at(-1) ?? "A");
      expect(decodeGame(payload.slice(0, -1) + (alphabet[last ^ 1] ?? ""))).toBeNull();
    }
  });

  it("refuses another version, a missing or unknown key, and a payload not written this way", () => {
    expect(opens({ ...good, v: 2 })).toBeNull();
    expect(opens({ ...good, v: "1" })).toBeNull();
    const withoutStart = { ...good };
    delete withoutStart.a;
    expect(opens(withoutStart)).toBeNull();
    expect(opens({ ...good, x: 1 })).toBeNull();
    expect(opens(JSON.stringify(good, null, 1))).toBeNull();
  });

  it("refuses settings no slider of the game offers, and keys that would touch a prototype", () => {
    const settings = good.s as Record<string, number>;
    expect(opens({ ...good, s: { ...settings, gravity: 10 } })).toBeNull();
    expect(opens({ ...good, s: { ...settings, gravity: "9.8" } })).toBeNull();
    expect(opens({ ...good, s: { ...settings, lives: 99 } })).toBeNull();
    expect(opens({ ...good, s: [] })).toBeNull();
    const poisoned = `{"v":1,"n":"x","s":{"__proto__":{"gravity":9.8}},"p":[],"a":[0,0],"f":[1,1]}`;
    expect(opens(poisoned)).toBeNull();
    expect(({} as Record<string, unknown>).gravity).toBeUndefined();
  });

  it("refuses pieces and cells that are not on the deck or not of the palette", () => {
    const pieces = good.p as unknown[];
    for (const piece of [
      [6, 1, 1, 0],
      [-1, 1, 1, 0],
      [0, 32, 1, 0],
      [0, 1, 12, 0],
      [0, 1, 1, 4],
      [0, 1, 1],
      [0, "1", 1, 0],
      { kind: "coin", column: 1, row: 1, turn: 0 },
    ]) {
      expect(opens({ ...good, p: [...pieces, piece] })).toBeNull();
    }
    expect(opens({ ...good, p: [...pieces, pieces[0]] })).toBeNull();
    expect(opens({ ...good, a: [0, -1] })).toBeNull();
    expect(opens({ ...good, f: [32, 0] })).toBeNull();
    expect(opens({ ...good, f: { column: 1, row: 1 } })).toBeNull();
  });

  it("refuses a name that is too long, not text, or that reorders or controls the text", () => {
    expect(opens({ ...good, n: "x".repeat(NAME_MAX_LENGTH) })?.name).toHaveLength(NAME_MAX_LENGTH);
    expect(opens({ ...good, n: "x".repeat(NAME_MAX_LENGTH + 1) })).toBeNull();
    expect(opens({ ...good, n: 42 })).toBeNull();
    for (const name of ["new\nline", "tab\t", "‮evil", "⁦x⁩", "\u0000"]) {
      expect(opens({ ...good, n: name })).toBeNull();
    }
    // Markup is only text: the page renders the name as text, so it opens as written.
    expect(opens({ ...good, n: "<b>hi</b>" })?.name).toBe("<b>hi</b>");
  });
});
