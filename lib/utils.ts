// shadcn/ui's `cn`: joins class names, and a later Tailwind class wins over an earlier one for
// the same property. components.json names this file as where the app's own code imports it.
//
// The `cn` package knows Tailwind's own scales, not the ones `app/globals.css` adds. It reads
// `text-heading` as a colour, so `cn("text-heading text-foreground")` dropped the size, and it
// does not see that `rounded-tile` and `rounded-full` set the same corners, nor that `max-w-none`
// replaces `max-w-page`. Its `cn/config`
// could be taught them, but that ships some 57 KB of configuration to every page. Instead the
// few custom classes are set aside here: a later class of the same kind (custom or Tailwind's)
// replaces one, and one replaces any earlier Tailwind class of its kind.
import { clsx, cn as merge, type ClassValue } from "cn";

const CUSTOM: Readonly<Record<string, RegExp>> = {
  "font-size": /^text-(?:display|title|heading|label)$/,
  radius: /^rounded-tile$/,
  "max-width": /^max-w-(?:page|reading)$/,
};

// Tailwind's own classes of the same kinds, so that the custom ones can replace them.
const BUILT_IN: Readonly<Record<string, RegExp>> = {
  "font-size": /^text-(?:xs|sm|base|lg|[2-9]?xl)$/,
  radius: /^rounded(?:-(?:none|xs|sm|md|lg|[2-4]?xl|full))?$/,
  "max-width": /^max-w-(?:none|full|screen|xs|sm|md|lg|[2-7]?xl|prose)$/,
};

type Kind = { key: string; custom: boolean };

function kindOf(token: string): Kind | undefined {
  const colon = token.lastIndexOf(":");
  const variant = token.slice(0, colon + 1);
  const base = token.slice(colon + 1).replace(/^!|!$/g, "");
  for (const [group, pattern] of Object.entries(CUSTOM)) {
    if (pattern.test(base)) return { key: variant + group, custom: true };
  }
  for (const [group, pattern] of Object.entries(BUILT_IN)) {
    if (pattern.test(base)) return { key: variant + group, custom: false };
  }
  return undefined;
}

export function cn(...inputs: ClassValue[]): string {
  const tokens = clsx(...inputs)
    .split(/\s+/)
    .filter(Boolean);
  const kinds = tokens.map(kindOf);
  if (!kinds.some((kind) => kind?.custom)) return merge(tokens);

  const dropped = new Set<number>();
  const kept: string[] = [];
  kinds.forEach((kind, index) => {
    if (!kind?.custom) return;
    dropped.add(index);
    const replaced = kinds.some((later, j) => j > index && later?.key === kind.key);
    if (replaced) return;
    kept.push(tokens[index] ?? "");
    kinds.forEach((earlier, j) => {
      if (j < index && earlier?.key === kind.key) dropped.add(j);
    });
  });
  const rest = merge(tokens.filter((_, index) => !dropped.has(index)));
  return [rest, ...kept].filter(Boolean).join(" ");
}
