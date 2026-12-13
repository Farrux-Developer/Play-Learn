// The script of the home page's preloader (components/preloader.tsx). It runs as the page is
// parsed, sets attributes and variables on <html> alone (React does not mind those there), and
// reports real milestones: the document parsed, the fonts ready, the page loaded. It stays long
// enough to be seen and never longer than a few seconds, whatever fails to arrive.

export const PRELOADER_KEY = "play-learn:welcomed";
// The welcome returns after this long away.
const PRELOADER_REST_MS = 6 * 60 * 60 * 1000;
const SHOWN_AT_LEAST_MS = 700;
const SHOWN_AT_MOST_MS = 3000;
const FADE_MS = 320;

export const preloaderScript = `(function () {
  try {
    var root = document.documentElement;
    if (!/^\\/(uz|ru|en)\\/?$/.test(location.pathname)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var seen = Number(localStorage.getItem("${PRELOADER_KEY}"));
    if (Date.now() - seen < ${String(PRELOADER_REST_MS)}) return;
    localStorage.setItem("${PRELOADER_KEY}", String(Date.now()));
    var since = Date.now();
    var done = false;
    var step = function (value) {
      root.style.setProperty("--preload", String(value));
    };
    var leave = function () {
      if (done) return;
      done = true;
      step(1);
      setTimeout(function () {
        root.setAttribute("data-preload", "leaving");
        setTimeout(function () {
          root.removeAttribute("data-preload");
          root.style.removeProperty("--preload");
        }, ${String(FADE_MS)});
      }, Math.max(0, ${String(SHOWN_AT_LEAST_MS)} - (Date.now() - since)));
    };
    root.setAttribute("data-preload", "shown");
    step(0.2);
    document.addEventListener("DOMContentLoaded", function () {
      step(0.55);
      if (document.fonts) document.fonts.ready.then(function () { if (!done) step(0.8); });
    });
    addEventListener("load", leave);
    setTimeout(leave, ${String(SHOWN_AT_MOST_MS)});
  } catch (error) {
    document.documentElement.removeAttribute("data-preload");
  }
})();`;
