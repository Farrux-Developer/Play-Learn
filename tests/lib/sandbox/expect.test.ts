import { describe, expect, it } from "vitest";
import { ExpectationError, createExpect } from "@/lib/sandbox/expect";
import { formatValue } from "@/lib/sandbox/format";
import { sandboxRu } from "@/tests/helpers/messages";

const check = createExpect(sandboxRu);
const show = (value: unknown) => formatValue(value, sandboxRu);

function messageOf(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    expect(error).toBeInstanceOf(ExpectationError);
    return (error as Error).message;
  }
  throw new Error("The expectation passed");
}

describe("formatValue", () => {
  it("shows values the way a learner would write them", () => {
    expect(show('a"b')).toBe('"a\\"b"');
    expect(show(1.5)).toBe("1.5");
    expect(show(null)).toBe("null");
    expect(show(undefined)).toBe("undefined");
    expect(show([1, "x", [true]])).toBe('[1, "x", [true]]');
    expect(show({ a: 1, "b c": {} })).toBe('{ a: 1, "b c": {} }');
    expect(show(new Map([["k", 1]]))).toBe('Map { "k" => 1 }');
    expect(show(new Set([1]))).toBe("Set { 1 }");
    const add = (a: number) => a;
    expect(show(add)).toBe("[функция add]");
  });

  it("survives cycles, depth and size", () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(show(loop)).toBe("{ self: [цикл] }");
    expect(show([[[[[[[1]]]]]]])).toContain("…");
    expect(show(Array.from({ length: 200 }, (_, i) => i))).toContain("ещё 100");
  });

  it("names class instances", () => {
    class Point {
      x = 1;
    }
    expect(show(new Point())).toBe("Point { x: 1 }");
  });
});

describe("expect", () => {
  it("compares primitives with toBe", () => {
    check(2).toBe(2);
    check(Number.NaN).toBe(Number.NaN);
    expect(
      messageOf(() => {
        check(3).toBe(4);
      }),
    ).toBe("Ожидалось: 4\nПолучено: 3");
  });

  it("compares structures with toEqual", () => {
    check({ a: [1, { b: 2 }], c: undefined }).toEqual({ a: [1, { b: 2 }] });
    check(new Set([1, 2])).toEqual(new Set([2, 1]));
    check(new Map([["a", [1]]])).toEqual(new Map([["a", [1]]]));
    expect(() => {
      check([1, 2]).toEqual([2, 1]);
    }).toThrow(ExpectationError);
    expect(() => {
      check({ a: 1 }).toEqual({ a: 1, b: 2 });
    }).toThrow(ExpectationError);
    expect(() => {
      check([]).toEqual({});
    }).toThrow(ExpectationError);
  });

  it("compares decimals with toBeCloseTo", () => {
    check(0.1 + 0.2).toBeCloseTo(0.3);
    check(3.1).toBeCloseTo(3, 0);
    expect(() => {
      check(3.01).toBeCloseTo(3, 3);
    }).toThrow(/примерно 3/);
    expect(() => {
      check("3").toBeCloseTo(3);
    }).toThrow(ExpectationError);
  });

  it("looks inside strings and lists", () => {
    check("hello").toContain("ell");
    check([1, 2]).toContain(2);
    check([{ id: 1 }]).toContainEqual({ id: 1 });
    check([1, 2, 3]).toHaveLength(3);
    check("abc").toMatch(/b/);
    expect(() => {
      check([1]).toContain(2);
    }).toThrow(ExpectationError);
    expect(() => {
      check(undefined).toHaveLength(0);
    }).toThrow(ExpectationError);
  });

  it("checks truth, absence and order", () => {
    check(1).toBeTruthy();
    check(0).toBeFalsy();
    check(null).toBeNull();
    check(undefined).toBeUndefined();
    check(0).toBeDefined();
    check(5).toBeGreaterThan(4);
    check(5).toBeGreaterThanOrEqual(5);
    check(4).toBeLessThan(5);
    check(5).toBeLessThanOrEqual(5);
    check([]).toBeInstanceOf(Array);
    check("x").toBeTypeOf("string");
    expect(() => {
      check("5").toBeGreaterThan(4);
    }).toThrow(ExpectationError);
  });

  it("expects errors from functions", () => {
    check(() => {
      throw new Error("Пустая строка");
    }).toThrow("Пустая");
    expect(() => {
      check(() => 1).toThrow();
    }).toThrow(/ошибка/);
    expect(() => {
      check(() => {
        throw new Error("a");
      }).toThrow("b");
    }).toThrow(ExpectationError);
  });

  it("can be negated", () => {
    check(1).not.toBe(2);
    check([1]).not.toContain(2);
    expect(() => {
      check(1).not.toBe(1);
    }).toThrow(/не должно/);
    check(() => 1).not.toThrow();
  });

  it("adds the author's hint to the message", () => {
    expect(
      messageOf(() => {
        check(1, "Проверьте формулу").toBe(2);
      }),
    ).toMatch(/^Проверьте формулу\nОжидалось: 2/);
  });
});
