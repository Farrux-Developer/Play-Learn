// A published game of World Workshop's boss as a link and back
// (docs/superpowers/specs/2026-12-11-world-workshop-design.md, section 3, "The boss"). The game
// travels in the address's hash, `/game/game-dev#play=<payload>`, which a browser never sends to a
// server: the payload is the game as compact JSON, in UTF-8, in base64url, at most SHARE_MAX_BYTES.
//
// Reading a link is strict, because anyone can write one: the payload's alphabet and length are
// checked before it is decoded, the JSON must be the version this module writes with known keys
// only, every setting must be one its slider offers, every piece a kind of the palette in a cell of
// the deck with no two in one cell, and the name at most NAME_MAX_LENGTH characters without control
// characters. Anything else opens nothing. The name is the learner's own text: the page renders it
// as text, never as markup.
//
// Pure, without imports but the schema: the page and Node run it alike.

import {
  DECK_COLUMNS,
  DECK_ROWS,
  KNOB_VALUES,
  type Knob,
  NAME_MAX_LENGTH,
  type Piece,
  SHARE_MAX_BYTES,
  type Settings,
  pieceKinds,
} from "@/content/workshop-schema";

// The settings a published game plays by: the Physics station's, game feel's and the camera's.
export const sharedKnobs = [
  "gravity",
  "jump",
  "grip",
  "speed",
  "coyote",
  "buffer",
  "fov",
  "height",
  "distance",
  "smoothing",
] as const satisfies readonly Knob[];

// A cell of the deck: a column from the left and a row from the bottom.
export type Cell = { column: number; row: number };

export type PublishedGame = {
  name: string;
  settings: Settings;
  pieces: readonly Piece[];
  // Where the hero starts and where the flag stands.
  start: Cell;
  flag: Cell;
};

// The format's version: a link of another version opens nothing.
const VERSION = 1;
// What precedes the payload in the address's hash.
export const HASH_PREFIX = "#play=";

// ---------------------------------------------------------------------------------------------
// base64url, without padding, over bytes.

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const PAYLOAD = /^[A-Za-z0-9_-]*$/;

function toBase64Url(bytes: Uint8Array): string {
  let text = "";
  for (let index = 0; index < bytes.length; index += 3) {
    const a = bytes[index] ?? 0;
    const b = bytes[index + 1] ?? 0;
    const c = bytes[index + 2] ?? 0;
    const chunk = (a << 16) | (b << 8) | c;
    const left = bytes.length - index;
    text += ALPHABET[(chunk >> 18) & 63] ?? "";
    text += ALPHABET[(chunk >> 12) & 63] ?? "";
    if (left > 1) text += ALPHABET[(chunk >> 6) & 63] ?? "";
    if (left > 2) text += ALPHABET[chunk & 63] ?? "";
  }

  return text;
}

// The bytes of a payload, or null when it is not base64url without padding.
function fromBase64Url(text: string): Uint8Array | null {
  if (!PAYLOAD.test(text) || text.length % 4 === 1) return null;
  const bytes = new Uint8Array(Math.floor((text.length * 3) / 4));
  let at = 0;
  for (let index = 0; index < text.length; index += 4) {
    const digits = [0, 1, 2, 3].map((offset) => {
      const at = index + offset;
      return at < text.length ? ALPHABET.indexOf(text.charAt(at)) : -1;
    });
    const [a = 0, b = 0, c = -1, d = -1] = digits;
    const chunk = (a << 18) | (b << 12) | (Math.max(0, c) << 6) | Math.max(0, d);
    bytes[at++] = (chunk >> 16) & 255;
    if (c >= 0) bytes[at++] = (chunk >> 8) & 255;
    if (d >= 0) bytes[at++] = chunk & 255;
    // Bits past the last byte must be zero, or two payloads would read as one game.
    if (c < 0 && (chunk & 0xffff) !== 0) return null;
    if (c >= 0 && d < 0 && (chunk & 0xff) !== 0) return null;
  }

  return bytes;
}

// ---------------------------------------------------------------------------------------------

// The name's characters: code points, so an emoji counts as one.
const lengthOf = (name: string) => Array.from(name).length;
// C0 and C1 controls, and the marks that reorder text, which a name has no use for.
const CONTROL = /[\u0000-\u001f\u007f-\u009f‎‏‪-‮⁦-⁩]/u;

const isCell = (column: unknown, row: unknown) =>
  Number.isInteger(column) &&
  Number.isInteger(row) &&
  (column as number) >= 0 &&
  (column as number) < DECK_COLUMNS &&
  (row as number) >= 0 &&
  (row as number) < DECK_ROWS;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasOnly = (value: Record<string, unknown>, keys: readonly string[]) =>
  Object.keys(value).every((key) => keys.includes(key)) &&
  keys.every((key) => Object.hasOwn(value, key));

// Why a game cannot be published as it is, or null when it can.
export type ShareProblem = "name" | "settings" | "pieces" | "cells" | "tooLong";

export function problemOf(game: PublishedGame): ShareProblem | null {
  if (lengthOf(game.name) > NAME_MAX_LENGTH || CONTROL.test(game.name)) return "name";
  for (const [knob, value] of Object.entries(game.settings)) {
    const allowed: readonly number[] | undefined = (sharedKnobs as readonly string[]).includes(knob)
      ? KNOB_VALUES[knob as Knob]
      : undefined;
    if (!allowed?.includes(value)) return "settings";
  }
  const taken = new Set<string>();
  for (const piece of game.pieces) {
    if (!isCell(piece.column, piece.row) || !pieceKinds.includes(piece.kind)) return "pieces";
    if (![0, 1, 2, 3].includes(piece.turn)) return "pieces";
    const key = `${String(piece.column)}:${String(piece.row)}`;
    if (taken.has(key)) return "pieces";
    taken.add(key);
  }
  if (!isCell(game.start.column, game.start.row) || !isCell(game.flag.column, game.flag.row)) {
    return "cells";
  }

  return encode(game).length > SHARE_MAX_BYTES ? "tooLong" : null;
}

// The payload, whether or not it fits.
function encode(game: PublishedGame): string {
  const settings = Object.fromEntries(
    sharedKnobs.flatMap((knob) => {
      const value = game.settings[knob];
      return value === undefined ? [] : [[knob, value]];
    }),
  );
  const json = JSON.stringify({
    v: VERSION,
    n: game.name,
    s: settings,
    p: game.pieces.map((piece) => [
      pieceKinds.indexOf(piece.kind),
      piece.column,
      piece.row,
      piece.turn,
    ]),
    a: [game.start.column, game.start.row],
    f: [game.flag.column, game.flag.row],
  });

  return toBase64Url(new TextEncoder().encode(json));
}

// The game's payload, or null when it cannot be published (`problemOf` says why).
export function encodeGame(game: PublishedGame): string | null {
  return problemOf(game) === null ? encode(game) : null;
}

// The hash of the game's link, `#play=<payload>`, or null.
export function hashOf(game: PublishedGame): string | null {
  const payload = encodeGame(game);

  return payload === null ? null : HASH_PREFIX + payload;
}

const cellOf = (value: unknown): Cell | null =>
  Array.isArray(value) && value.length === 2 && isCell(value[0], value[1])
    ? { column: value[0] as number, row: value[1] as number }
    : null;

function pieceOf(value: unknown): Piece | null {
  if (!Array.isArray(value) || value.length !== 4) return null;
  const items: unknown[] = value;
  const [kind, column, row, turn] = items;
  const named = typeof kind === "number" && Number.isInteger(kind) ? pieceKinds[kind] : undefined;
  if (named === undefined || !isCell(column, row)) return null;
  if (turn !== 0 && turn !== 1 && turn !== 2 && turn !== 3) return null;

  return { kind: named, column: column as number, row: row as number, turn };
}

// The game a payload holds, or null for anything that is not exactly a game this module wrote.
export function decodeGame(payload: string): PublishedGame | null {
  if (payload.length > SHARE_MAX_BYTES) return null;
  const bytes = fromBase64Url(payload);
  if (bytes === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return null;
  }
  if (!isRecord(parsed) || !hasOnly(parsed, ["v", "n", "s", "p", "a", "f"])) return null;
  if (parsed.v !== VERSION || typeof parsed.n !== "string") return null;
  if (!isRecord(parsed.s) || !Array.isArray(parsed.p)) return null;
  const settings: Settings = {};
  for (const [knob, value] of Object.entries(parsed.s)) {
    // Checked before it is set: a key such as __proto__ would not even show in the settings.
    if (typeof value !== "number" || !(sharedKnobs as readonly string[]).includes(knob)) {
      return null;
    }
    settings[knob as Knob] = value;
  }
  const pieces: Piece[] = [];
  for (const value of parsed.p) {
    const piece = pieceOf(value);
    if (piece === null) return null;
    pieces.push(piece);
  }
  const start = cellOf(parsed.a);
  const flag = cellOf(parsed.f);
  if (start === null || flag === null) return null;
  const game: PublishedGame = { name: parsed.n, settings, pieces, start, flag };

  // The settings, the cells, the name and the length are judged as a game to publish is, and the
  // payload must be the one this module writes for that game: one game, one link.
  return problemOf(game) === null && encode(game) === payload ? game : null;
}

// The game in an address's hash (`location.hash`), or null.
export function gameOfHash(hash: string): PublishedGame | null {
  return hash.startsWith(HASH_PREFIX) ? decodeGame(hash.slice(HASH_PREFIX.length)) : null;
}
