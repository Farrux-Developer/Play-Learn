// Turns an error from the learner's code into words a beginner can act on.

import { ExpectationError } from "@/lib/sandbox/expect";
import { formatValue } from "@/lib/sandbox/format";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";

type Rule = [
  pattern: RegExp,
  explain: (match: RegExpExecArray, messages: SandboxMessages) => string,
];

const rules: Rule[] = [
  [/^(\S+) is not defined$/, ([, name], messages) => fill(messages.notDefined, { name })],
  [
    /^Cannot access '(.+)' before initialization$/,
    ([, name], messages) => fill(messages.beforeInit, { name }),
  ],
  [/^Assignment to constant variable\.$/, (_, messages) => messages.constAssign],
  [/^(.+) is not a function$/, ([, name], messages) => fill(messages.notFunction, { name })],
  [
    /^Cannot (read|set) properties of (undefined|null) \((?:reading|setting) '(.+)'\)$/,
    ([, action, value, property], messages) =>
      fill(action === "set" ? messages.cannotSet : messages.cannotRead, { property, value }),
  ],
  [/^(.+) is not iterable$/, ([, name], messages) => fill(messages.notIterable, { name })],
  [/call stack size exceeded|too much recursion/i, (_, messages) => messages.stackOverflow],
];

export function describeError(error: unknown, messages: SandboxMessages): string {
  if (error instanceof ExpectationError) return error.message;
  if (!(error instanceof Error)) {
    return fill(messages.thrown, { value: formatValue(error, messages) });
  }
  for (const [pattern, explain] of rules) {
    const match = pattern.exec(error.message);
    // The original message stays visible: it is what other tools and search engines show.
    if (match) return `${explain(match, messages)}\n(${error.name}: ${error.message})`;
  }

  return error.name === "Error" ? error.message : `${error.name}: ${error.message}`;
}
