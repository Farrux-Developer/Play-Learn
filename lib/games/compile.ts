// The learner's code of a game that runs it (Neuro-Forest, Warehouse-Server, World Workshop), turned into the
// functions it declares. Runs inside the game's worker, after the sandbox's lock-down; Node runs it
// in the tests.

type FunctionConstructor = new (...args: string[]) => () => unknown;

// The constructor of plain functions: the learner's code becomes a function of its own, run once to
// hand back the functions it declares.
const plainPrototype = Object.getPrototypeOf(function () {
  // Only the prototype of this function is needed.
}) as { constructor: FunctionConstructor };
const FunctionOf = plainPrototype.constructor;

// A function the stage asks for that the code does not declare.
class Missing extends Error {
  constructor(readonly fn: string) {
    super(fn);
  }
}

export type Functions<Name extends string> = Partial<Record<Name, (...args: unknown[]) => unknown>>;

// The functions that the learner's code declares, of those the stage asks for, in strict mode.
// Each run compiles the code again, so state the code keeps between calls starts afresh.
export function compile<Name extends string>(
  source: string,
  names: readonly Name[],
): Functions<Name> {
  const picks = names.map((name) => `${name}: typeof ${name} === "function" ? ${name} : undefined`);
  const make = new FunctionOf(`"use strict";\n${source}\n;return { ${picks.join(", ")} };`);
  const functions = make() as Functions<Name>;
  for (const name of names) {
    if (typeof functions[name] !== "function") throw new Missing(name);
  }

  return functions;
}

// Calls one of them.
export function call<Name extends string>(
  functions: Functions<Name>,
  name: Name,
  ...args: unknown[]
): unknown {
  const fn = functions[name];
  if (!fn) throw new Missing(name);

  return fn(...args);
}

// What the code did wrong, for the verdict: a function it does not declare, or an error it threw.
export type CodeError =
  { kind: "missing"; name: string } | { kind: "thrown"; name: string; message: string };

export function codeErrorOf(error: unknown): CodeError {
  if (error instanceof Missing) return { kind: "missing", name: error.fn };
  if (error instanceof Error) return { kind: "thrown", name: error.name, message: error.message };

  return { kind: "thrown", name: "Error", message: String(error) };
}
