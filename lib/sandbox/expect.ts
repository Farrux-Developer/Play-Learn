// The assertions that task tests use. Messages are in Russian: the learner reads them.

import { formatValue } from "@/lib/sandbox/format";

export class ExpectationError extends Error {
  override name = "ExpectationError";
}

// Structural equality, like Jest's `toEqual`: properties holding `undefined` are ignored.
export function deepEqual(
  first: unknown,
  second: unknown,
  seen = new Map<object, Set<object>>(),
): boolean {
  if (Object.is(first, second)) return true;
  if (typeof first === "number" && typeof second === "number") return first === second;
  if (typeof first !== "object" || typeof second !== "object") return false;
  if (first === null || second === null) return false;
  const tag = Object.prototype.toString.call(first);
  if (tag !== Object.prototype.toString.call(second)) return false;

  // A pair that is already being compared further up counts as equal, so cycles end.
  const partners = seen.get(first) ?? new Set<object>();
  if (partners.has(second)) return true;
  seen.set(first, partners.add(second));

  const equal = (a: unknown, b: unknown) => deepEqual(a, b, seen);
  if (first instanceof Date && second instanceof Date) {
    return first.getTime() === second.getTime();
  }
  if (first instanceof RegExp && second instanceof RegExp) return String(first) === String(second);
  if (first instanceof Map && second instanceof Map) {
    return (
      first.size === second.size &&
      [...first].every(([key, value]) => second.has(key) && equal(value, second.get(key)))
    );
  }
  if (first instanceof Set && second instanceof Set) {
    const others = [...second];

    return (
      first.size === second.size &&
      [...first].every((item) => second.has(item) || others.some((other) => equal(item, other)))
    );
  }
  if (Array.isArray(first) || ArrayBuffer.isView(first)) {
    const a = first as ArrayLike<unknown>;
    const b = second as ArrayLike<unknown>;

    return (
      a.length === b.length &&
      Array.from({ length: a.length }, (_, i) => i).every((i) => equal(a[i], b[i]))
    );
  }
  const a = first as Record<string, unknown>;
  const b = second as Record<string, unknown>;
  const keys = (value: Record<string, unknown>) =>
    Object.keys(value).filter((key) => value[key] !== undefined);

  return (
    keys(a).length === keys(b).length &&
    keys(a).every((key) => Object.hasOwn(b, key) && equal(a[key], b[key]))
  );
}

export type Matchers = {
  not: Matchers;
  toBe: (expected: unknown) => void;
  toEqual: (expected: unknown) => void;
  toBeCloseTo: (expected: number, digits?: number) => void;
  toContain: (item: unknown) => void;
  toContainEqual: (item: unknown) => void;
  toHaveLength: (length: number) => void;
  toMatch: (pattern: RegExp) => void;
  toBeTruthy: () => void;
  toBeFalsy: () => void;
  toBeNull: () => void;
  toBeUndefined: () => void;
  toBeDefined: () => void;
  toBeTypeOf: (type: string) => void;
  toBeInstanceOf: (constructor: abstract new (...args: never[]) => unknown) => void;
  toBeGreaterThan: (limit: number) => void;
  toBeGreaterThanOrEqual: (limit: number) => void;
  toBeLessThan: (limit: number) => void;
  toBeLessThanOrEqual: (limit: number) => void;
  toThrow: (message?: string) => void;
};

function matchers(actual: unknown, hint: string | undefined, negated: boolean): Matchers {
  // Fails when the outcome is not the wanted one; `not` turns the wish around.
  const assert = (holds: boolean, expectation: string, negation: string) => {
    if (holds !== negated) return;
    const message = negated ? negation : `${expectation}\nПолучено: ${formatValue(actual)}`;
    throw new ExpectationError(hint === undefined ? message : `${hint}\n${message}`);
  };
  const equality = (holds: boolean, expected: unknown) => {
    assert(
      holds,
      `Ожидалось: ${formatValue(expected)}`,
      `Значение не должно быть равно ${formatValue(expected)}`,
    );
  };
  const contains = (holds: boolean, item: unknown) => {
    assert(
      holds,
      `Ожидалось, что внутри есть ${formatValue(item)}`,
      `Внутри не должно быть ${formatValue(item)}`,
    );
  };
  const property = (holds: boolean, description: string) => {
    assert(holds, `Ожидалось: ${description}`, `Значение не должно быть таким: ${description}`);
  };
  const compare = (holds: (value: number) => boolean, description: string) => {
    property(typeof actual === "number" && holds(actual), description);
  };
  const items = (): unknown[] =>
    Array.isArray(actual) || actual instanceof Set ? [...(actual as Iterable<unknown>)] : [];

  return {
    get not() {
      return matchers(actual, hint, !negated);
    },
    toBe: (expected) => {
      equality(Object.is(actual, expected), expected);
    },
    toEqual: (expected) => {
      equality(deepEqual(actual, expected), expected);
    },
    toBeCloseTo: (expected, digits = 2) => {
      const close = typeof actual === "number" && Math.abs(actual - expected) < 10 ** -digits / 2;
      assert(
        close,
        `Ожидалось примерно ${expected}`,
        `Значение не должно быть близко к ${expected}`,
      );
    },
    toContain: (item) => {
      contains(
        typeof actual === "string"
          ? typeof item === "string" && actual.includes(item)
          : items().includes(item),
        item,
      );
    },
    toContainEqual: (item) => {
      contains(
        items().some((candidate) => deepEqual(candidate, item)),
        item,
      );
    },
    toHaveLength: (length) => {
      const actualLength =
        typeof actual === "string" || (typeof actual === "object" && actual !== null)
          ? (actual as { length?: unknown }).length
          : undefined;
      property(actualLength === length, `длина ${length}`);
    },
    toMatch: (pattern) => {
      property(
        typeof actual === "string" && new RegExp(pattern).test(actual),
        `текст, подходящий под ${String(pattern)}`,
      );
    },
    toBeTruthy: () => {
      property(Boolean(actual), "истинное значение");
    },
    toBeFalsy: () => {
      property(!actual, "ложное значение");
    },
    toBeNull: () => {
      property(actual === null, "null");
    },
    toBeUndefined: () => {
      property(actual === undefined, "undefined");
    },
    toBeDefined: () => {
      property(actual !== undefined, "любое значение, кроме undefined");
    },
    toBeTypeOf: (type) => {
      property(typeof actual === type, `значение типа ${type}`);
    },
    toBeInstanceOf: (constructor) => {
      property(actual instanceof constructor, `экземпляр ${constructor.name}`);
    },
    toBeGreaterThan: (limit) => {
      compare((value) => value > limit, `число больше ${limit}`);
    },
    toBeGreaterThanOrEqual: (limit) => {
      compare((value) => value >= limit, `число не меньше ${limit}`);
    },
    toBeLessThan: (limit) => {
      compare((value) => value < limit, `число меньше ${limit}`);
    },
    toBeLessThanOrEqual: (limit) => {
      compare((value) => value <= limit, `число не больше ${limit}`);
    },
    toThrow: (message) => {
      if (typeof actual !== "function") {
        throw new ExpectationError("toThrow проверяет функцию, а получено другое значение");
      }
      let thrown: { error: unknown } | undefined;
      try {
        (actual as () => unknown)();
      } catch (error) {
        thrown = { error };
      }
      const text = thrown
        ? thrown.error instanceof Error
          ? thrown.error.message
          : formatValue(thrown.error)
        : undefined;
      const holds = text !== undefined && (message === undefined || text.includes(message));
      if (holds !== negated) return;
      let problem: string;
      if (negated) problem = `Не должно быть ошибки, а получена: ${text ?? ""}`;
      else if (text === undefined) {
        problem = "Ожидалась ошибка, а функция выполнилась без неё";
      } else problem = `Ожидалась ошибка с текстом «${message ?? ""}», а получена «${text}»`;
      throw new ExpectationError(hint === undefined ? problem : `${hint}\n${problem}`);
    },
  };
}

export function createExpect() {
  return (actual: unknown, hint?: string): Matchers => matchers(actual, hint, false);
}
