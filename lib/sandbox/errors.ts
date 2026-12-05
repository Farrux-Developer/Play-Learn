// Turns an error from the learner's code into words a beginner can act on.

import { ExpectationError } from "@/lib/sandbox/expect";
import { formatValue } from "@/lib/sandbox/format";

type Rule = [pattern: RegExp, explain: (match: RegExpExecArray) => string];

const rules: Rule[] = [
  [
    /^(\S+) is not defined$/,
    ([, name]) =>
      `Не найдено имя «${name}». Проверьте, что вы объявили его и написали без опечаток.`,
  ],
  [
    /^Cannot access '(.+)' before initialization$/,
    ([, name]) => `«${name}» используется раньше строки, где объявлено через let или const.`,
  ],
  [
    /^Assignment to constant variable\.$/,
    () =>
      "Нельзя изменить константу (const). Объявите переменную через let, если значение " +
      "должно меняться.",
  ],
  [/^(.+) is not a function$/, ([, name]) => `«${name}» — не функция, поэтому вызвать это нельзя.`],
  [
    /^Cannot (read|set) properties of (undefined|null) \((?:reading|setting) '(.+)'\)$/,
    ([, action, value, property]) =>
      `Нельзя ${action === "set" ? "записать" : "прочитать"} свойство «${property}» ` +
      `у ${value}: слева от точки нет объекта.`,
  ],
  [/^(.+) is not iterable$/, ([, name]) => `«${name}» нельзя перебрать в цикле: это не список.`],
  [
    /call stack size exceeded|too much recursion/i,
    () =>
      "Переполнение стека: функция вызывает саму себя без остановки. Проверьте условие " +
      "выхода из рекурсии.",
  ],
];

export function describeError(error: unknown): string {
  if (error instanceof ExpectationError) return error.message;
  if (!(error instanceof Error)) return `Брошено значение: ${formatValue(error)}`;
  for (const [pattern, explain] of rules) {
    const match = pattern.exec(error.message);
    // The original message stays visible: it is what other tools and search engines show.
    if (match) return `${explain(match)}\n(${error.name}: ${error.message})`;
  }

  return error.name === "Error" ? error.message : `${error.name}: ${error.message}`;
}
