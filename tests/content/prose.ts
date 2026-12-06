// The prose of the course material: what a learner reads as text rather than as code.

// Inline code, and fenced blocks in theory, are set in monospace.
export const withoutCode = (text: string) =>
  text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");

// The fields of the lesson data that hold code: the rest is shown to the learner as text.
const codeFields = new Set(["code", "starter", "solution", "setup", "check", "html", "css"]);
const codeFieldsOfChecks = new Set(["selector", "property", "value"]);

export function proseOf(value: unknown, key = ""): string[] {
  if (typeof value === "string") return codeFields.has(key) ? [] : [withoutCode(value)];
  if (Array.isArray(value)) return value.flatMap((item: unknown) => proseOf(item, key));
  if (typeof value !== "object" || value === null) return [];

  return Object.entries(value).flatMap(([field, item]) =>
    codeFields.has(field) || codeFieldsOfChecks.has(field) ? [] : proseOf(item, field),
  );
}
