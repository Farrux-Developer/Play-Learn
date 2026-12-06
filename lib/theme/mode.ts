// The theme as the page has it: the `dark` class on <html>, which next-themes sets before the first
// paint and changes when the visitor switches. Everything that needs to know the theme reads the
// class, so there is one source of truth and nothing to keep in step.
export type ThemeMode = "light" | "dark";

type HasClasses = { classList: { contains: (name: string) => boolean } };

export function readMode(root: HasClasses = document.documentElement): ThemeMode {
  return root.classList.contains("dark") ? "dark" : "light";
}

// Calls `onChange` whenever the root's classes change. Returns a function that stops.
export function subscribeMode(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return () => {
    observer.disconnect();
  };
}
