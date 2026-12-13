// Compares the message files of the site's languages, messages/<language>.json, and fails when
// they differ in anything but the words:
//
//   node scripts/i18n/check-messages.mjs
//
// `npm run build` runs it first, so a site with a missing translation cannot be built. Plain
// JavaScript with `node:` imports only: every Node.js that runs the build runs this file as it is.
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** @typedef {{ [key: string]: string | MessageTree }} MessageTree */

// The language whose words the others were translated from: a message that reads the same there
// and in another language was most likely copied, not translated.
const SOURCE = "ru";
const CYRILLIC = /[\u0400-\u04ff]/;
// A language's own name stays in its own letters in every file.
const LANGUAGE_NAMES = /^LocaleSwitcher\.names\./;

/**
 * Every message of a file by its path: { "Header.game": "Game" }.
 * @param {unknown} tree
 * @param {string} [prefix]
 * @returns {Map<string, unknown>}
 */
function flatten(tree, prefix = "") {
  /** @type {Map<string, unknown>} */
  const messages = new Map();
  if (typeof tree !== "object" || tree === null || Array.isArray(tree)) return messages;
  for (const [key, value] of Object.entries(tree)) {
    const where = prefix === "" ? key : `${prefix}.${key}`;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      for (const [inner, message] of flatten(value, where)) messages.set(inner, message);
    } else messages.set(where, value);
  }

  return messages;
}

/**
 * The names a message expects values for: "{count, plural, one {# day} other {# days}} of {total}"
 * expects count and total. The words inside the branches of a plural or a select are skipped.
 * @param {string} message
 * @returns {string[]}
 */
export function placeholders(message) {
  /** @type {Set<string>} */
  const names = new Set();
  // Whether each open brace is a placeholder ("{count, plural, …}") or a branch ("one {…}").
  /** @type {boolean[]} */
  const open = [];
  for (let index = 0; index < message.length; index += 1) {
    const char = message[index];
    if (char === "}") open.pop();
    if (char !== "{") continue;
    // A brace directly inside a placeholder opens one of its branches.
    const isBranch = open.at(-1) === true;
    open.push(!isBranch);
    if (isBranch) continue;
    const name = /^\s*([\w-]+)/.exec(message.slice(index + 1));
    if (name) names.add(name[1]);
  }

  return [...names].sort();
}

/**
 * A message without the values it takes, however each is to be written.
 * @param {string} message
 * @returns {string}
 */
function words(message) {
  return message.replace(/\{\w+(?:,\s*\w+)?\}/g, "{}");
}

/**
 * What is wrong with the files, one line each. Empty when they agree.
 * @param {Record<string, unknown>} files messages by language: { en: {…}, ru: {…}, uz: {…} }
 * @returns {string[]}
 */
export function compareMessages(files) {
  const locales = Object.keys(files).sort();
  const flat = new Map(locales.map((locale) => [locale, flatten(files[locale])]));
  const keys = [...new Set(locales.flatMap((locale) => [...(flat.get(locale)?.keys() ?? [])]))];
  /** @type {string[]} */
  const problems = [];

  for (const key of keys.sort()) {
    const present = locales.filter((locale) => flat.get(locale)?.has(key));
    if (present.length < locales.length) {
      const missing = locales.filter((locale) => !present.includes(locale));
      problems.push(`${key}: in ${present.join(", ")}, missing in ${missing.join(", ")}`);
      continue;
    }
    /** @type {Map<string, string>} */
    const texts = new Map();
    for (const locale of locales) {
      const text = flat.get(locale)?.get(key);
      if (typeof text !== "string" || text.trim() === "") {
        problems.push(`${key}: ${locale} has no text`);
      } else texts.set(locale, text);
    }
    if (texts.size < locales.length) continue;

    const expected = placeholders(texts.get(locales[0]) ?? "").join(", ");
    for (const locale of locales.slice(1)) {
      const found = placeholders(texts.get(locale) ?? "").join(", ");
      if (found !== expected) {
        problems.push(`${key}: ${locales[0]} takes {${expected}}, ${locale} takes {${found}}`);
      }
    }
    for (const [locale, text] of texts) {
      // ICU reads a typewriter apostrophe as the start of quoted text. Words use ’ or ʼ.
      if (text.includes("'")) problems.push(`${key}: ${locale} has a ' (write ’ or ʼ)`);
      if (locale !== SOURCE && CYRILLIC.test(text) && !LANGUAGE_NAMES.test(key)) {
        problems.push(`${key}: ${locale} has Cyrillic letters, so it is not translated`);
      }
    }
    const source = texts.get(SOURCE);
    // "{seconds, number} s" and "{seconds} s" have the same words: one text for every language.
    const isSameEverywhere = new Set([...texts.values()].map(words)).size === 1;
    if (source !== undefined && !isSameEverywhere) {
      for (const [locale, text] of texts) {
        if (locale !== SOURCE && words(text) === words(source)) {
          problems.push(`${key}: ${locale} repeats ${SOURCE} word for word`);
        }
      }
    }
  }

  return problems;
}

/**
 * @param {string} directory
 * @returns {Record<string, unknown>}
 */
function readMessages(directory) {
  return Object.fromEntries(
    readdirSync(directory)
      .filter((file) => file.endsWith(".json"))
      .map((file) => [
        file.slice(0, -".json".length),
        JSON.parse(readFileSync(path.join(directory, file), "utf8")),
      ]),
  );
}

function main() {
  const files = readMessages("messages");
  const locales = Object.keys(files);
  const problems = compareMessages(files);
  if (locales.length < 2) problems.push("There is nothing to compare: messages/ has one file.");
  for (const problem of problems) console.error(`::error title=Messages::${problem}`);
  if (problems.length > 0) {
    console.error(`messages/: ${String(problems.length)} problem(s).`);

    return 1;
  }
  const count = flatten(files[locales[0]]).size;
  console.log(`messages/: ${locales.sort().join(", ")} agree on ${String(count)} messages.`);

  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main();
