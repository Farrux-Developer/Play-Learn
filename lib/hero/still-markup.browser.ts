// What a browser gets in place of still-markup.ts (the import "#hero-still", package.json): the
// picture is in the page already, and neither it nor the code that draws it is sent again.
export function stillMarkup(): string {
  return "";
}
