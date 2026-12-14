// Stops every CSS transition while the theme changes, so a page never shows half of one theme and
// half of the other, and resumes them once the new colours are computed.
//
// next-themes can do this itself (`disableTransitionOnChange`), but it does it whenever it applies
// the theme, on every page load as well, where the class is already right: adding and removing
// its stylesheet made the browser recompute the style of the whole page twice, about 110 ms on
// Lighthouse's phone for the home page. The theme changes only from the header's button, so the
// button calls this instead.
export function pauseTransitions(): void {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(style);
  // React applies the new class during the click, before the next frame: by then the style is
  // computed with the new colours and no transitions, and removing the sheet starts none.
  requestAnimationFrame(() => {
    window.getComputedStyle(document.body).getPropertyValue("color");
    style.remove();
  });
}
