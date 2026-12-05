// The words of the sandbox and of the checks. The code that runs a learner's work has no
// translator of its own: most of it runs in Web Workers, apart from the page. So the page hands
// it these messages in its language, as plain text with the placeholders still in them
// ("Expected: {value}"), and `fill` puts the values in.

import type { Messages } from "next-intl";

export type SandboxMessages = Readonly<Record<keyof Messages["Sandbox"], string>>;

// fill("Expected: {value}", { value: "3" }) is "Expected: 3". A value is put in as it is, so
// braces inside it stay braces.
export function fill(message: string, values: Readonly<Record<string, string | number>>): string {
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  );
}
