// The theme as the page has it: the `dark` class on <html>, which next-themes sets before the first
// paint and changes when the visitor switches. Everything that needs to know the theme reads the
// class, so there is one source of truth and nothing to keep in step.
export type ThemeMode = "light" | "dark";

interface HasClasses {
  classList: { contains: (name: string) => boolean };
}

export function readMode(root: HasClasses = document.documentElement): ThemeMode {
  return root.classList.contains("dark") ? "dark" : "light";
}
