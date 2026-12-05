// Shows a value as text, for the learner's console output and for failed checks.

import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

const MAX_DEPTH = 4;
const MAX_ITEMS = 100;
const MAX_MARKUP = 120;

const identifier = /^[\p{L}_$][\p{L}\p{N}_$]*$/u;

function list(items: string[], total: number, messages: SandboxMessages): string {
  const rest = total - items.length;

  return rest > 0
    ? [...items, fill(messages.more, { count: rest })].join(", ")
    : items.join(", ");
}

// A page element, from the sandbox's document.
function isElement(value: object): value is { outerHTML: string } {
  return "nodeType" in value && "outerHTML" in value && typeof value.outerHTML === "string";
}

function inspect(
  value: unknown,
  depth: number,
  parents: Set<object>,
  messages: SandboxMessages,
): string {
  switch (typeof value) {
    case "string":
      return JSON.stringify(value);
    case "number":
    case "boolean":
    case "undefined":
      return String(value);
    case "bigint":
      return `${value}n`;
    case "symbol":
      return value.toString();
    case "function":
      return value.name === ""
        ? messages.function
        : fill(messages.namedFunction, { name: value.name });
  }
  if (typeof value !== "object" || value === null) return String(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
  }
  if (value instanceof RegExp) return String(value);
  if (isElement(value)) {
    const markup = value.outerHTML;

    return markup.length > MAX_MARKUP ? `${markup.slice(0, MAX_MARKUP)}…` : markup;
  }
  if (parents.has(value)) return messages.circular;
  if (depth >= MAX_DEPTH) return "…";

  parents.add(value);
  const next = (item: unknown) => inspect(item, depth + 1, parents, messages);
  let text: string;
  if (Array.isArray(value) || (ArrayBuffer.isView(value) && "length" in value)) {
    const items = value as ArrayLike<unknown>;
    const shown = Array.from({ length: Math.min(items.length, MAX_ITEMS) }, (_, i) =>
      next(items[i]),
    );
    const name = Array.isArray(value) ? "" : `${value.constructor.name} `;
    text = `${name}[${list(shown, items.length, messages)}]`;
  } else if (value instanceof Map) {
    const shown = [...value]
      .slice(0, MAX_ITEMS)
      .map(([key, item]) => `${next(key)} => ${next(item)}`);
    text = value.size === 0 ? "Map {}" : `Map { ${list(shown, value.size, messages)} }`;
  } else if (value instanceof Set) {
    const shown = [...value].slice(0, MAX_ITEMS).map(next);
    text = value.size === 0 ? "Set {}" : `Set { ${list(shown, value.size, messages)} }`;
  } else {
    const entries = Object.entries(value);
    const shown = entries
      .slice(0, MAX_ITEMS)
      .map(([key, item]) => `${identifier.test(key) ? key : JSON.stringify(key)}: ${next(item)}`);
    const prototype = Object.getPrototypeOf(value) as { constructor?: { name?: string } } | null;
    const name = prototype?.constructor?.name;
    const prefix = name === undefined || name === "Object" || name === "" ? "" : `${name} `;
    text =
      entries.length === 0
        ? `${prefix}{}`
        : `${prefix}{ ${list(shown, entries.length, messages)} }`;
  }
  parents.delete(value);

  return text;
}

export function formatValue(value: unknown, messages: SandboxMessages): string {
  return inspect(value, 0, new Set(), messages);
}

// One line of console output: text prints as it is, everything else is shown as a value.
export function formatLog(args: readonly unknown[], messages: SandboxMessages): string {
  return args.map((arg) => (typeof arg === "string" ? arg : formatValue(arg, messages))).join(" ");
}
